import pytest
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from fastapi.testclient import TestClient

from main import app
from app.core.database import Base, get_session

# Test database setup
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest.fixture(scope="function")
async def test_db():
    engine = create_async_engine(TEST_DATABASE_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async_session_local = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async def override_get_session():
        async with async_session_local() as session:
            yield session
    
    app.dependency_overrides[get_session] = override_get_session
    
    yield async_session_local
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    
    await engine.dispose()

@pytest.fixture
def client(test_db):
    return TestClient(app)

@pytest.mark.asyncio
async def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

@pytest.mark.asyncio
async def test_register(client, test_db):
    response = client.post("/api/v1/auth/register", json={
        "phone": "+1234567890",
        "username": "testuser",
        "password": "securepassword123"
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data

@pytest.mark.asyncio
async def test_register_duplicate(client, test_db):
    client.post("/api/v1/auth/register", json={
        "phone": "+1234567890",
        "username": "testuser",
        "password": "securepassword123"
    })
    
    response = client.post("/api/v1/auth/register", json={
        "phone": "+1234567890",
        "username": "testuser2",
        "password": "securepassword123"
    })
    assert response.status_code == 409

@pytest.mark.asyncio
async def test_login(client, test_db):
    client.post("/api/v1/auth/register", json={
        "phone": "+1234567890",
        "username": "testuser",
        "password": "securepassword123"
    })
    
    response = client.post("/api/v1/auth/login", json={
        "phone": "+1234567890",
        "password": "securepassword123"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data

@pytest.mark.asyncio
async def test_login_invalid(client, test_db):
    response = client.post("/api/v1/auth/login", json={
        "phone": "+9999999999",
        "password": "wrongpassword"
    })
    assert response.status_code == 401
