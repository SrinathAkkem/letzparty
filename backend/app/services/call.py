from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID
from datetime import datetime, timedelta
import uuid

from app.models import Call, CallParticipant, Memory
from app.utils.validators import generate_agora_token, generate_channel_name
from fastapi import HTTPException, status

class CallService:
    @staticmethod
    async def create_call(creator_id: UUID, title: str, description: str, scheduled_for: datetime, max_participants: int, db: AsyncSession) -> Call:
        channel_name = generate_channel_name()
        
        call = Call(
            id=uuid.uuid4(),
            creator_id=creator_id,
            title=title,
            description=description,
            channel_name=channel_name,
            scheduled_for=scheduled_for,
            max_participants=max_participants,
            status="scheduled",
        )
        db.add(call)
        await db.commit()
        await db.refresh(call)
        
        return call
    
    @staticmethod
    async def get_call(call_id: UUID, db: AsyncSession) -> Call:
        result = await db.execute(select(Call).where(Call.id == call_id))
        call = result.scalar_one_or_none()
        
        if not call:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Call not found")
        
        return call
    
    @staticmethod
    async def join_call(call_id: UUID, user_id: UUID, db: AsyncSession) -> dict:
        call = await CallService.get_call(call_id, db)
        
        if call.status == "completed" or call.status == "cancelled":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Call is not active")
        
        # Mark call as ongoing
        if call.status == "scheduled":
            call.status = "ongoing"
            call.started_at = datetime.utcnow()
        
        # Create participant record
        result = await db.execute(
            select(CallParticipant).where(
                (CallParticipant.call_id == call_id) & (CallParticipant.user_id == user_id)
            )
        )
        participant = result.scalar_one_or_none()
        
        if not participant:
            participant = CallParticipant(
                id=uuid.uuid4(),
                call_id=call_id,
                user_id=user_id,
            )
            db.add(participant)
            call.participant_count = (call.participant_count or 0) + 1
        
        await db.commit()
        
        # Generate Agora token
        agora_token = generate_agora_token(call.channel_name, uid=hash(str(user_id)) % 100000)
        
        return {
            "call_id": str(call_id),
            "agora_token": agora_token,
            "channel_name": call.channel_name,
        }
    
    @staticmethod
    async def leave_call(call_id: UUID, user_id: UUID, db: AsyncSession) -> None:
        call = await CallService.get_call(call_id, db)
        
        result = await db.execute(
            select(CallParticipant).where(
                (CallParticipant.call_id == call_id) & (CallParticipant.user_id == user_id)
            )
        )
        participant = result.scalar_one_or_none()
        
        if participant:
            participant.left_at = datetime.utcnow()
            await db.commit()
    
    @staticmethod
    async def end_call(call_id: UUID, db: AsyncSession) -> Call:
        call = await CallService.get_call(call_id, db)
        
        call.status = "completed"
        call.ended_at = datetime.utcnow()
        
        if call.started_at:
            duration = (call.ended_at - call.started_at).total_seconds() / 60
            call.duration_minutes = int(duration)
        
        await db.commit()
        await db.refresh(call)
        
        return call
    
    @staticmethod
    async def get_call_history(user_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Call).where(Call.creator_id == user_id).order_by(Call.created_at.desc())
        )
        return result.scalars().all()
    
    @staticmethod
    async def start_recording(call_id: UUID, db: AsyncSession) -> Call:
        call = await CallService.get_call(call_id, db)
        call.allow_recording = True
        await db.commit()
        await db.refresh(call)
        return call
    
    @staticmethod
    async def stop_recording(call_id: UUID, db: AsyncSession) -> Call:
        call = await CallService.get_call(call_id, db)
        call.allow_recording = False
        await db.commit()
        await db.refresh(call)
        return call
