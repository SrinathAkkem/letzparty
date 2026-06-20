from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.core.database import get_session
from app.schemas import CallCreateRequest, CallResponse, JoinCallResponse, CallHistoryResponse
from app.services import CallService
from app.utils.security import get_current_user

router = APIRouter()

@router.post("/create", response_model=CallResponse, status_code=201)
async def create_call(request: CallCreateRequest, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Create a new video call"""
    call = await CallService.create_call(
        creator_id=UUID(current_user.get("sub")),
        title=request.title,
        description=request.description,
        scheduled_for=request.scheduled_for,
        max_participants=request.max_participants,
        db=db,
    )
    return call

@router.get("/{call_id}", response_model=CallResponse)
async def get_call(call_id: UUID, db: AsyncSession = Depends(get_session)):
    """Get call details"""
    call = await CallService.get_call(call_id, db)
    return call

@router.post("/{call_id}/join", response_model=JoinCallResponse)
async def join_call(call_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Join a video call"""
    user_id = UUID(current_user.get("sub"))
    result = await CallService.join_call(call_id, user_id, db)
    return result

@router.post("/{call_id}/leave", status_code=204)
async def leave_call(call_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Leave a video call"""
    user_id = UUID(current_user.get("sub"))
    await CallService.leave_call(call_id, user_id, db)

@router.post("/{call_id}/end", response_model=CallResponse)
async def end_call(call_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """End a video call"""
    call = await CallService.get_call(call_id, db)
    
    if str(call.creator_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only call creator can end call")
    
    call = await CallService.end_call(call_id, db)
    return call

@router.get("/", response_model=list[CallHistoryResponse])
async def get_call_history(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Get user's call history"""
    user_id = UUID(current_user.get("sub"))
    calls = await CallService.get_call_history(user_id, db)
    return calls

@router.post("/{call_id}/record")
async def start_recording(call_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Start recording a call"""
    call = await CallService.get_call(call_id, db)
    
    if str(call.creator_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only call creator can start recording")
    
    call = await CallService.start_recording(call_id, db)
    return {"recording_started": True}

@router.post("/{call_id}/stop-record")
async def stop_recording(call_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Stop recording a call"""
    call = await CallService.get_call(call_id, db)
    
    if str(call.creator_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only call creator can stop recording")
    
    call = await CallService.stop_recording(call_id, db)
    return {"recording_stopped": True}
