from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID
from datetime import datetime, timedelta
import uuid

from app.models import Memory
from fastapi import HTTPException, status

class MemoryService:
    @staticmethod
    async def upload_memory(creator_id: UUID, media_url: str, media_type: str, title: str, duration: float, call_id: UUID = None, db: AsyncSession = None) -> Memory:
        memory = Memory(
            id=uuid.uuid4(),
            creator_id=creator_id,
            media_url=media_url,
            media_type=media_type,
            title=title,
            duration=duration,
            call_id=call_id,
            expires_at=datetime.utcnow() + timedelta(days=7),
        )
        db.add(memory)
        await db.commit()
        await db.refresh(memory)
        
        return memory
    
    @staticmethod
    async def get_memories(creator_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Memory).where(
                (Memory.creator_id == creator_id) & (Memory.is_deleted == False)
            ).order_by(Memory.created_at.desc())
        )
        return result.scalars().all()
    
    @staticmethod
    async def get_memory(memory_id: UUID, db: AsyncSession) -> Memory:
        result = await db.execute(select(Memory).where(Memory.id == memory_id))
        memory = result.scalar_one_or_none()
        
        if not memory:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")
        
        if memory.is_deleted:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")
        
        if memory.expires_at < datetime.utcnow():
            raise HTTPException(status_code=status.HTTP_410_GONE, detail="Memory has expired")
        
        return memory
    
    @staticmethod
    async def delete_memory(memory_id: UUID, db: AsyncSession) -> None:
        memory = await MemoryService.get_memory(memory_id, db)
        memory.is_deleted = True
        await db.commit()
