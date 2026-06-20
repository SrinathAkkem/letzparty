#!/usr/bin/env python3
"""
LetzParty Backend - FastAPI Application
Production-grade video conferencing + social app backend
"""

import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import init_db, get_session
from app.api.routers import auth, users, calls, chat, invites, memories, payments, notifications, parties, websocket
from app.middleware import error_handler, request_logger

# Database initialization
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    pass

app = FastAPI(
    title="LetzParty API",
    description="Video conferencing + social networking backend",
    version="1.0.0",
    lifespan=lifespan,
)

# Security & CORS
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.ALLOWED_HOSTS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom middleware
app.add_middleware(error_handler)
app.add_middleware(request_logger)

# Health check
@app.get("/health")
async def health():
    return {"status": "healthy", "version": "1.0.0"}

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(users.router, prefix="/api/v1/users", tags=["users"])
app.include_router(calls.router, prefix="/api/v1/calls", tags=["calls"])
app.include_router(parties.router, prefix="/api/v1/parties", tags=["parties"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["chat"])
app.include_router(invites.router, prefix="/api/v1/invites", tags=["invites"])
app.include_router(memories.router, prefix="/api/v1/memories", tags=["memories"])
app.include_router(payments.router, prefix="/api/v1/payments", tags=["payments"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["notifications"])
app.include_router(websocket.router, prefix="/ws", tags=["websocket"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        workers=1 if settings.DEBUG else 4,
    )
