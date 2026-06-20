from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID
from datetime import datetime
import uuid

from app.models import Message
from fastapi import HTTPException, status

class ChatService:
    @staticmethod
    async def send_message(sender_id: UUID, content: str, media_url: str, call_id: UUID = None, recipient_id: UUID = None, db: AsyncSession = None) -> Message:
        message = Message(
            id=uuid.uuid4(),
            sender_id=sender_id,
            content=content,
            media_url=media_url,
            call_id=call_id,
            recipient_id=recipient_id,
        )
        db.add(message)
        await db.commit()
        await db.refresh(message)
        
        return message
    
    @staticmethod
    async def get_call_messages(call_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Message).where(Message.call_id == call_id).order_by(Message.created_at)
        )
        return result.scalars().all()
    
    @staticmethod
    async def get_1on1_messages(user_id: UUID, other_user_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Message).where(
                ((Message.sender_id == user_id) & (Message.recipient_id == other_user_id)) |
                ((Message.sender_id == other_user_id) & (Message.recipient_id == user_id))
            ).order_by(Message.created_at)
        )
        return result.scalars().all()
