from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID
from datetime import datetime, timedelta
import uuid
import random
import string

from app.models import Invite, User
from fastapi import HTTPException, status

class InviteService:
    @staticmethod
    async def create_invite(creator_id: UUID, recipient_id: UUID, db: AsyncSession) -> Invite:
        # Check if recipient exists
        result = await db.execute(select(User).where(User.id == recipient_id))
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipient not found")
        
        # Check if already invited
        result = await db.execute(
            select(Invite).where(
                (Invite.creator_id == creator_id) & 
                (Invite.recipient_id == recipient_id) &
                (Invite.status == "pending")
            )
        )
        if result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Invite already sent")
        
        invite_code = "".join(random.choices(string.ascii_uppercase + string.digits, k=10))
        
        invite = Invite(
            id=uuid.uuid4(),
            creator_id=creator_id,
            recipient_id=recipient_id,
            invite_code=invite_code,
            expires_at=datetime.utcnow() + timedelta(days=7),
        )
        db.add(invite)
        await db.commit()
        await db.refresh(invite)
        
        return invite
    
    @staticmethod
    async def accept_invite(invite_id: UUID, db: AsyncSession) -> Invite:
        result = await db.execute(select(Invite).where(Invite.id == invite_id))
        invite = result.scalar_one_or_none()
        
        if not invite:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invite not found")
        
        if invite.status != "pending":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invite already processed")
        
        if invite.expires_at and invite.expires_at < datetime.utcnow():
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invite expired")
        
        invite.status = "accepted"
        await db.commit()
        await db.refresh(invite)
        
        return invite
    
    @staticmethod
    async def decline_invite(invite_id: UUID, db: AsyncSession) -> Invite:
        result = await db.execute(select(Invite).where(Invite.id == invite_id))
        invite = result.scalar_one_or_none()
        
        if not invite:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invite not found")
        
        if invite.status != "pending":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invite already processed")
        
        invite.status = "declined"
        await db.commit()
        await db.refresh(invite)
        
        return invite
    
    @staticmethod
    async def get_pending_invites(user_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Invite).where(
                (Invite.recipient_id == user_id) & (Invite.status == "pending")
            ).order_by(Invite.created_at.desc())
        )
        return result.scalars().all()
