from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from uuid import UUID
from datetime import datetime, timedelta
from typing import Optional

from app.core.database import get_session
from app.models import Memory, Call, User
from app.schemas import MemoryUploadRequest, MemoryResponse
from app.utils.security import get_current_user

router = APIRouter()

@router.post("/upload", response_model=MemoryResponse, status_code=201)
async def upload_memory(
    request: MemoryUploadRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Upload a memory (video or photo with 7-day expiry)"""
    creator_id = UUID(current_user.get("sub"))
    
    # Calculate expiry date (7 days from now)
    expires_at = datetime.utcnow() + timedelta(days=7)
    
    memory = Memory(
        creator_id=creator_id,
        call_id=request.call_id,
        media_url=request.media_url,
        media_type=request.media_type,
        title=request.title,
        duration=request.duration,
        expires_at=expires_at
    )
    
    db.add(memory)
    await db.commit()
    await db.refresh(memory)
    
    return memory

@router.get("/", response_model=list[dict])
async def get_memories(
    media_type: Optional[str] = Query(None, description="Filter by type: photo or video"),
    expiring_soon: bool = Query(False, description="Only show memories expiring in 2 days"),
    call_id: Optional[UUID] = Query(None, description="Filter by party/call"),
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Get user's memories with optional filters"""
    creator_id = UUID(current_user.get("sub"))
    
    # Base query - get memories that haven't expired and aren't deleted
    query = select(Memory).where(
        and_(
            Memory.creator_id == creator_id,
            Memory.is_deleted == False,
            Memory.expires_at > datetime.utcnow()
        )
    )
    
    # Apply filters
    if media_type:
        query = query.where(Memory.media_type == media_type)
    
    if expiring_soon:
        # Memories expiring in the next 2 days
        two_days_from_now = datetime.utcnow() + timedelta(days=2)
        query = query.where(Memory.expires_at <= two_days_from_now)
    
    if call_id:
        query = query.where(Memory.call_id == call_id)
    
    query = query.order_by(Memory.created_at.desc())
    
    result = await db.execute(query)
    memories = result.scalars().all()
    
    # Enrich with call/party information
    memories_with_info = []
    for memory in memories:
        memory_dict = {
            "id": memory.id,
            "creator_id": memory.creator_id,
            "call_id": memory.call_id,
            "media_url": memory.media_url,
            "media_type": memory.media_type,
            "title": memory.title,
            "duration": memory.duration,
            "expires_at": memory.expires_at,
            "created_at": memory.created_at,
            "call_title": None,
            "call_date": None,
        }
        
        # Get party/call info if available
        if memory.call_id:
            call_query = select(Call).where(Call.id == memory.call_id)
            call_result = await db.execute(call_query)
            call = call_result.scalar_one_or_none()
            if call:
                memory_dict["call_title"] = call.title
                memory_dict["call_date"] = call.scheduled_for
        
        memories_with_info.append(memory_dict)
    
    return memories_with_info

@router.get("/by-party", response_model=list[dict])
async def get_memories_grouped_by_party(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Get user's memories grouped by party"""
    creator_id = UUID(current_user.get("sub"))
    
    # Get all non-expired, non-deleted memories
    query = select(Memory).where(
        and_(
            Memory.creator_id == creator_id,
            Memory.is_deleted == False,
            Memory.expires_at > datetime.utcnow()
        )
    ).order_by(Memory.created_at.desc())
    
    result = await db.execute(query)
    memories = result.scalars().all()
    
    # Group by party
    parties_dict = {}
    for memory in memories:
        if memory.call_id:
            if memory.call_id not in parties_dict:
                # Get party info
                call_query = select(Call).where(Call.id == memory.call_id)
                call_result = await db.execute(call_query)
                call = call_result.scalar_one_or_none()
                if call:
                    parties_dict[memory.call_id] = {
                        "party_id": call.id,
                        "party_title": call.title,
                        "party_date": call.scheduled_for,
                        "party_duration": call.duration_minutes,
                        "memories": []
                    }
            
            if memory.call_id in parties_dict:
                memory_dict = {
                    "id": memory.id,
                    "media_url": memory.media_url,
                    "media_type": memory.media_type,
                    "title": memory.title,
                    "duration": memory.duration,
                    "expires_at": memory.expires_at,
                    "created_at": memory.created_at,
                }
                parties_dict[memory.call_id]["memories"].append(memory_dict)
    
    # Convert to list and add memory count
    parties_list = []
    for party_data in parties_dict.values():
        party_data["memory_count"] = len(party_data["memories"])
        parties_list.append(party_data)
    
    return parties_list

@router.get("/stats", response_model=dict)
async def get_memory_stats(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Get memory statistics for the user"""
    creator_id = UUID(current_user.get("sub"))
    
    # Get all non-expired, non-deleted memories
    query = select(Memory).where(
        and_(
            Memory.creator_id == creator_id,
            Memory.is_deleted == False,
            Memory.expires_at > datetime.utcnow()
        )
    )
    
    result = await db.execute(query)
    memories = result.scalars().all()
    
    total_count = len(memories)
    photo_count = len([m for m in memories if m.media_type == "photo"])
    video_count = len([m for m in memories if m.media_type == "video"])
    
    # Count expiring soon (within 2 days)
    two_days_from_now = datetime.utcnow() + timedelta(days=2)
    expiring_count = len([m for m in memories if m.expires_at <= two_days_from_now])
    
    return {
        "total": total_count,
        "photos": photo_count,
        "videos": video_count,
        "expiring": expiring_count
    }

@router.get("/{memory_id}", response_model=MemoryResponse)
async def get_memory(
    memory_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Get a single memory"""
    query = select(Memory).where(Memory.id == memory_id)
    result = await db.execute(query)
    memory = result.scalar_one_or_none()
    
    if not memory:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")
    
    if str(memory.creator_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot access other users' memories")
    
    return memory

@router.delete("/{memory_id}", status_code=204)
async def delete_memory(
    memory_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Delete a memory"""
    query = select(Memory).where(Memory.id == memory_id)
    result = await db.execute(query)
    memory = result.scalar_one_or_none()
    
    if not memory:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Memory not found")
    
    if str(memory.creator_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot delete other users' memories")
    
    # Soft delete
    memory.is_deleted = True
    await db.commit()

