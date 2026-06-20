from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.core.database import get_session
from app.schemas import InviteCreateRequest, InviteResponse
from app.services import InviteService
from app.utils.security import get_current_user

router = APIRouter()

@router.post("/create", response_model=InviteResponse, status_code=201)
async def create_invite(request: InviteCreateRequest, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Send an invite to another user"""
    creator_id = UUID(current_user.get("sub"))
    invite = await InviteService.create_invite(creator_id, request.recipient_id, db)
    return invite

@router.post("/{invite_id}/accept", response_model=InviteResponse)
async def accept_invite(invite_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Accept an invite"""
    invite = await InviteService.accept_invite(invite_id, db)
    
    if str(invite.recipient_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You cannot accept this invite")
    
    return invite

@router.post("/{invite_id}/decline", response_model=InviteResponse)
async def decline_invite(invite_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Decline an invite"""
    invite = await InviteService.decline_invite(invite_id, db)
    
    if str(invite.recipient_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You cannot decline this invite")
    
    return invite

@router.get("/pending", response_model=list[InviteResponse])
async def get_pending_invites(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Get pending invites for current user"""
    user_id = UUID(current_user.get("sub"))
    invites = await InviteService.get_pending_invites(user_id, db)
    return invites
