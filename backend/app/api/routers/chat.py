from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.core.database import get_session
from app.schemas import SendMessageRequest, MessageResponse
from app.services import ChatService
from app.utils.security import get_current_user

router = APIRouter()

@router.post("/send", response_model=MessageResponse, status_code=201)
async def send_message(call_id: UUID, request: SendMessageRequest, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Send message in a call"""
    sender_id = UUID(current_user.get("sub"))
    message = await ChatService.send_message(
        sender_id=sender_id,
        content=request.content,
        media_url=request.media_url,
        call_id=call_id,
        db=db,
    )
    return message

@router.get("/{call_id}/messages", response_model=list[MessageResponse])
async def get_call_messages(call_id: UUID, db: AsyncSession = Depends(get_session)):
    """Get messages for a call"""
    messages = await ChatService.get_call_messages(call_id, db)
    return messages

@router.post("/1on1/send", response_model=MessageResponse, status_code=201)
async def send_1on1_message(recipient_id: UUID, request: SendMessageRequest, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Send 1-on-1 message"""
    sender_id = UUID(current_user.get("sub"))
    message = await ChatService.send_message(
        sender_id=sender_id,
        content=request.content,
        media_url=request.media_url,
        recipient_id=recipient_id,
        db=db,
    )
    return message

@router.get("/1on1/{user_id}/messages", response_model=list[MessageResponse])
async def get_1on1_messages(user_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Get 1-on-1 chat history"""
    current_user_id = UUID(current_user.get("sub"))
    messages = await ChatService.get_1on1_messages(current_user_id, user_id, db)
    return messages
