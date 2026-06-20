from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_, or_
from uuid import UUID
from datetime import datetime
import uuid

from app.models import User, Call, CallParticipant, Message
from app.utils.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.utils.validators import generate_otp, generate_agora_token, generate_channel_name
from fastapi import HTTPException, status

class AuthService:
    @staticmethod
    async def register(phone: str, username: str, password: str, db: AsyncSession) -> dict:
        result = await db.execute(select(User).where(or_(User.phone == phone, User.username == username)))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Phone or username already exists")
        
        user = User(
            id=uuid.uuid4(),
            phone=phone,
            username=username,
            password_hash=hash_password(password),
        )
        db.add(user)
        await db.commit()
        
        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})
        
        return {
            "user_id": str(user.id),
            "access_token": access_token,
            "refresh_token": refresh_token,
        }
    
    @staticmethod
    async def login(phone: str, password: str, db: AsyncSession) -> dict:
        result = await db.execute(select(User).where(User.phone == phone))
        user = result.scalar_one_or_none()
        
        if not user or not verify_password(password, user.password_hash):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        
        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})
        
        return {
            "user_id": str(user.id),
            "access_token": access_token,
            "refresh_token": refresh_token,
        }
    
    @staticmethod
    async def verify_phone(phone: str, otp: str, db: AsyncSession) -> dict:
        result = await db.execute(select(User).where(User.phone == phone))
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
        user.is_verified = True
        await db.commit()
        
        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})
        
        return {
            "user_id": str(user.id),
            "access_token": access_token,
            "refresh_token": refresh_token,
        }
