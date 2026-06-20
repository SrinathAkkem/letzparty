from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from uuid import UUID
from datetime import datetime, timedelta
from typing import Optional
import secrets
import string

from app.core.database import get_session
from app.models import Call, CallParticipant, User, CallStatus, PartyType
from app.schemas import (
    PartyCreateRequest, PartyUpdateRequest, PartyResponse, PartyListResponse,
    JoinPartyRequest, JoinPartyResponse, ParticipantResponse, SendWishRequest
)
from app.utils.security import get_current_user
from app.utils.s3 import s3_manager

router = APIRouter()

def generate_invite_code(length: int = 6) -> str:
    """Generate a random invite code"""
    chars = string.ascii_uppercase + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))

def generate_invite_link(party_id: str) -> str:
    """Generate invite link for party"""
    return f"letzparty.app/p/{party_id}"

@router.post("/upload-cover", status_code=200)
async def upload_party_cover(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Upload party cover image"""
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )
    
    url = await s3_manager.upload_file(file, folder="party-covers")
    return {"url": url}

@router.post("/create", response_model=PartyResponse, status_code=201)
async def create_party(
    request: PartyCreateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Create a new party"""
    user_id = UUID(current_user.get("sub"))
    
    # Generate unique invite code and link
    invite_code = generate_invite_code()
    
    # Create party
    party = Call(
        creator_id=user_id,
        title=request.title,
        description=request.description,
        party_type=PartyType(request.party_type),
        occasion=request.occasion,
        host_name=request.host_name or "Me",
        cover_image_url=request.cover_image_url,
        scheduled_for=request.scheduled_for,
        scheduled_time=request.scheduled_time,
        min_guests=request.min_guests,
        max_guests=request.max_guests,
        invite_code=invite_code,
        invite_link=generate_invite_link(str(UUID)),
        channel_name=f"party_{secrets.token_hex(8)}",
        status=CallStatus.SCHEDULED
    )
    
    db.add(party)
    await db.commit()
    await db.refresh(party)
    
    # Add creator as host participant
    participant = CallParticipant(
        call_id=party.id,
        user_id=user_id,
        is_host=True,
        status="joined"
    )
    db.add(participant)
    await db.commit()
    
    return party

@router.get("/{party_id}", response_model=PartyResponse)
async def get_party(
    party_id: UUID,
    db: AsyncSession = Depends(get_session)
):
    """Get party details with participants"""
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    # Get participants with user info
    result = await db.execute(
        select(CallParticipant, User)
        .join(User, CallParticipant.user_id == User.id)
        .where(CallParticipant.call_id == party_id)
    )
    participants_data = result.all()
    
    participants = [
        ParticipantResponse(
            id=participant.id,
            user_id=participant.user_id,
            username=user.username,
            display_name=user.display_name,
            profile_image_url=user.profile_image_url,
            status=participant.status,
            is_host=participant.is_host,
            video_enabled=participant.video_enabled,
            audio_enabled=participant.audio_enabled,
            mic_enabled=participant.mic_enabled,
            joined_at=participant.joined_at
        )
        for participant, user in participants_data
    ]
    
    party_dict = {
        **party.__dict__,
        "participants": participants
    }
    
    return PartyResponse(**party_dict)

@router.get("/code/{invite_code}", response_model=PartyResponse)
async def get_party_by_code(
    invite_code: str,
    db: AsyncSession = Depends(get_session)
):
    """Get party by invite code"""
    result = await db.execute(
        select(Call).where(Call.invite_code == invite_code.upper())
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    # Get participants
    result = await db.execute(
        select(CallParticipant, User)
        .join(User, CallParticipant.user_id == User.id)
        .where(CallParticipant.call_id == party.id)
    )
    participants_data = result.all()
    
    participants = [
        ParticipantResponse(
            id=participant.id,
            user_id=participant.user_id,
            username=user.username,
            display_name=user.display_name,
            profile_image_url=user.profile_image_url,
            status=participant.status,
            is_host=participant.is_host,
            video_enabled=participant.video_enabled,
            audio_enabled=participant.audio_enabled,
            mic_enabled=participant.mic_enabled,
            joined_at=participant.joined_at
        )
        for participant, user in participants_data
    ]
    
    party_dict = {
        **party.__dict__,
        "participants": participants
    }
    
    return PartyResponse(**party_dict)

@router.get("/", response_model=list[PartyListResponse])
async def list_parties(
    status_filter: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """List user's parties"""
    user_id = UUID(current_user.get("sub"))
    
    query = select(Call).where(
        or_(
            Call.creator_id == user_id,
            Call.id.in_(
                select(CallParticipant.call_id).where(CallParticipant.user_id == user_id)
            )
        )
    )
    
    if status_filter:
        query = query.where(Call.status == status_filter)
    
    query = query.order_by(Call.scheduled_for.desc())
    
    result = await db.execute(query)
    parties = result.scalars().all()
    
    return parties

@router.get("/history", response_model=list[PartyResponse])
async def get_party_history(
    limit: int = 50,
    offset: int = 0,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Get party history (completed parties) for the current user"""
    user_id = UUID(current_user.get("sub"))
    
    # Get completed parties where user was creator or participant
    query = select(Call).where(
        and_(
            Call.status == CallStatus.COMPLETED,
            or_(
                Call.creator_id == user_id,
                Call.id.in_(
                    select(CallParticipant.call_id).where(CallParticipant.user_id == user_id)
                )
            )
        )
    ).order_by(Call.ended_at.desc()).limit(limit).offset(offset)
    
    result = await db.execute(query)
    parties = result.scalars().all()
    
    # Fetch participants for each party
    parties_with_data = []
    for party in parties:
        # Get participants
        participants_query = select(CallParticipant).where(
            and_(
                CallParticipant.call_id == party.id,
                CallParticipant.status == "joined"
            )
        )
        participants_result = await db.execute(participants_query)
        participants_db = participants_result.scalars().all()
        
        # Fetch user data for each participant
        participants = []
        for participant in participants_db:
            user_query = select(User).where(User.id == participant.user_id)
            user_result = await db.execute(user_query)
            user = user_result.scalar_one_or_none()
            if user:
                participants.append({
                    "id": participant.id,
                    "user_id": participant.user_id,
                    "username": user.username,
                    "display_name": user.display_name,
                    "profile_image_url": user.profile_image_url,
                    "status": participant.status,
                    "is_host": participant.is_host,
                    "video_enabled": participant.video_enabled,
                    "audio_enabled": participant.audio_enabled,
                    "mic_enabled": participant.mic_enabled,
                    "joined_at": participant.joined_at,
                })
        
        # Calculate duration if both started_at and ended_at are available
        duration_minutes = None
        if party.started_at and party.ended_at:
            duration_seconds = (party.ended_at - party.started_at).total_seconds()
            duration_minutes = int(duration_seconds / 60)
        
        party_dict = {
            "id": party.id,
            "creator_id": party.creator_id,
            "host_name": party.host_name,
            "title": party.title,
            "description": party.description,
            "party_type": party.party_type.value,
            "occasion": party.occasion,
            "cover_image_url": party.cover_image_url,
            "status": party.status.value,
            "invite_code": party.invite_code,
            "invite_link": party.invite_link,
            "is_paid": party.is_paid,
            "payment_amount": party.payment_amount,
            "min_guests": party.min_guests,
            "max_guests": party.max_guests,
            "scheduled_for": party.scheduled_for,
            "scheduled_time": party.scheduled_time,
            "started_at": party.started_at,
            "ended_at": party.ended_at,
            "participant_count": len(participants),
            "participants": participants,
            "created_at": party.created_at,
            "duration_minutes": duration_minutes,
        }
        parties_with_data.append(party_dict)
    
    return parties_with_data

@router.get("/invites/received", response_model=list[PartyListResponse])
async def get_party_invites(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Get parties user is invited to"""
    user_id = UUID(current_user.get("sub"))
    
    result = await db.execute(
        select(Call)
        .join(CallParticipant, Call.id == CallParticipant.call_id)
        .where(
            and_(
                CallParticipant.user_id == user_id,
                CallParticipant.status == "invited",
                Call.status.in_([CallStatus.SCHEDULED, CallStatus.ONGOING])
            )
        )
        .order_by(Call.scheduled_for.asc())
    )
    parties = result.scalars().all()
    
    return parties

@router.post("/{party_id}/join", response_model=JoinPartyResponse)
async def join_party(
    party_id: UUID,
    request: JoinPartyRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Join a party"""
    user_id = UUID(current_user.get("sub"))
    
    # Get party
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    # Check if user already joined
    result = await db.execute(
        select(CallParticipant).where(
            and_(
                CallParticipant.call_id == party_id,
                CallParticipant.user_id == user_id
            )
        )
    )
    existing_participant = result.scalar_one_or_none()
    
    if existing_participant:
        if existing_participant.status == "joined":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Already joined this party"
            )
        # Update status if previously left
        existing_participant.status = "pending"
        existing_participant.joined_at = datetime.utcnow()
    else:
        # Create new participant
        participant = CallParticipant(
            call_id=party_id,
            user_id=user_id,
            status="pending",
            is_host=False
        )
        db.add(participant)
    
    # Update user display name if provided
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()
    if user and request.display_name:
        user.display_name = request.display_name
    
    # Update party participant count
    party.participant_count = party.participant_count + 1
    
    # Generate Agora token (placeholder - implement actual Agora token generation)
    agora_token = f"agora_token_{secrets.token_hex(16)}"
    
    await db.commit()
    await db.refresh(party)
    
    # Get full party details with participants
    full_party = await get_party(party_id, db)
    
    return JoinPartyResponse(
        party_id=party_id,
        agora_token=agora_token,
        channel_name=party.channel_name,
        party=full_party
    )

@router.post("/{party_id}/activate", response_model=PartyResponse)
async def activate_party(
    party_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Activate party after payment"""
    user_id = UUID(current_user.get("sub"))
    
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    if party.creator_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only party creator can activate"
        )
    
    party.is_paid = True
    party.status = CallStatus.SCHEDULED
    
    await db.commit()
    await db.refresh(party)
    
    return party

@router.patch("/{party_id}", response_model=PartyResponse)
async def update_party(
    party_id: UUID,
    request: PartyUpdateRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Update party details"""
    user_id = UUID(current_user.get("sub"))
    
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    if party.creator_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only party creator can update"
        )
    
    # Update fields
    update_data = request.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(party, field, value)
    
    await db.commit()
    await db.refresh(party)
    
    return party

@router.delete("/{party_id}", status_code=204)
async def delete_party(
    party_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Delete/cancel party"""
    user_id = UUID(current_user.get("sub"))
    
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    if party.creator_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only party creator can delete"
        )
    
    party.status = CallStatus.CANCELLED
    await db.commit()

@router.post("/{party_id}/start", response_model=PartyResponse)
async def start_party(
    party_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Start party (set status to ongoing)"""
    user_id = UUID(current_user.get("sub"))
    
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    if party.creator_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only party creator can start"
        )
    
    party.status = CallStatus.ONGOING
    party.started_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(party)
    
    return party

@router.post("/{party_id}/end", response_model=PartyResponse)
async def end_party(
    party_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """End party"""
    user_id = UUID(current_user.get("sub"))
    
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    if party.creator_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only party creator can end"
        )
    
    party.status = CallStatus.COMPLETED
    party.ended_at = datetime.utcnow()
    
    if party.started_at:
        duration = (datetime.utcnow() - party.started_at).total_seconds() / 60
        party.duration_minutes = int(duration)
    
    await db.commit()
    await db.refresh(party)
    
    return party

# Message endpoints
@router.get("/{party_id}/messages")
async def get_party_messages(
    party_id: UUID,
    limit: int = 100,
    offset: int = 0,
    db: AsyncSession = Depends(get_session)
):
    """Get all messages for a party"""
    from app.models import Message, MessageReaction
    from collections import defaultdict
    
    result = await db.execute(
        select(Message, User)
        .join(User, Message.sender_id == User.id)
        .where(Message.call_id == party_id)
        .order_by(Message.created_at.asc())
        .limit(limit)
        .offset(offset)
    )
    rows = result.all()
    
    messages = []
    for msg, sender in rows:
        # Get reactions for this message
        reaction_result = await db.execute(
            select(MessageReaction)
            .where(MessageReaction.message_id == msg.id)
        )
        reactions_list = reaction_result.scalars().all()
        
        # Group reactions by emoji
        reaction_counts = defaultdict(int)
        for reaction in reactions_list:
            reaction_counts[reaction.emoji] += 1
        
        reactions = [
            {"emoji": emoji, "count": count}
            for emoji, count in reaction_counts.items()
        ]
        
        messages.append({
            "id": str(msg.id),
            "user_id": str(sender.id),
            "user_name": sender.display_name or sender.username,
            "username": sender.username,
            "avatar_color": f"#{abs(hash(str(sender.id))) % 0xFFFFFF:06x}",
            "profile_image_url": sender.profile_image_url,
            "message": msg.content,
            "timestamp": msg.created_at.strftime("%I:%M %p"),
            "created_at": msg.created_at.isoformat(),
            "reactions": reactions,
            "is_own": False  # Frontend will determine this
        })
    
    return messages

@router.post("/{party_id}/messages", status_code=201)
async def send_message(
    party_id: UUID,
    request: SendMessageRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Send a message in party chat"""
    from app.models import Message
    from app.schemas import SendMessageRequest
    
    user_id = UUID(current_user.get("sub"))
    
    # Verify party exists
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    # Get sender info
    user_result = await db.execute(
        select(User).where(User.id == user_id)
    )
    sender = user_result.scalar_one_or_none()
    
    # Create message
    message = Message(
        call_id=party_id,
        sender_id=user_id,
        content=request.content,
        media_url=request.media_url
    )
    
    db.add(message)
    await db.commit()
    await db.refresh(message)
    
    return {
        "id": str(message.id),
        "user_id": str(sender.id),
        "user_name": sender.display_name or sender.username,
        "username": sender.username,
        "avatar_color": f"#{abs(hash(str(sender.id))) % 0xFFFFFF:06x}",
        "profile_image_url": sender.profile_image_url,
        "message": message.content,
        "timestamp": message.created_at.strftime("%I:%M %p"),
        "created_at": message.created_at.isoformat(),
        "reactions": [],
        "is_own": True
    }

@router.post("/{party_id}/messages/{message_id}/react", status_code=201)
async def add_reaction(
    party_id: UUID,
    message_id: UUID,
    emoji: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Add reaction to a message"""
    from app.models import MessageReaction, Message
    
    user_id = UUID(current_user.get("sub"))
    
    # Verify message exists
    result = await db.execute(
        select(Message).where(and_(Message.id == message_id, Message.call_id == party_id))
    )
    message = result.scalar_one_or_none()
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    # Check if user already reacted with this emoji
    existing = await db.execute(
        select(MessageReaction).where(
            and_(
                MessageReaction.message_id == message_id,
                MessageReaction.user_id == user_id,
                MessageReaction.emoji == emoji
            )
        )
    )
    if existing.scalar_one_or_none():
        return {"message": "Reaction already exists"}
    
    # Add reaction
    reaction = MessageReaction(
        message_id=message_id,
        user_id=user_id,
        emoji=emoji
    )
    
    db.add(reaction)
    await db.commit()
    
    return {"message": "Reaction added"}

# Wish endpoints
@router.get("/{party_id}/wishes")
async def get_party_wishes(
    party_id: UUID,
    limit: int = 100,
    db: AsyncSession = Depends(get_session)
):
    """Get all wishes for a party"""
    from app.models import Wish
    
    result = await db.execute(
        select(Wish, User)
        .join(User, Wish.sender_id == User.id)
        .where(Wish.call_id == party_id)
        .order_by(Wish.created_at.desc())
        .limit(limit)
    )
    rows = result.all()
    
    wishes = []
    for wish, sender in rows:
        wishes.append({
            "id": str(wish.id),
            "sender_id": str(sender.id),
            "sender_username": sender.username,
            "sender_display_name": sender.display_name,
            "sender_profile_image_url": sender.profile_image_url,
            "message": wish.message,
            "emoji": wish.emoji,
            "created_at": wish.created_at.isoformat()
        })
    
    return wishes

@router.post("/{party_id}/wishes", status_code=201)
async def send_wish(
    party_id: UUID,
    wish_data: SendWishRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
):
    """Send a wish/celebration message"""
    from app.models import Wish
    
    user_id = UUID(current_user.get("sub"))
    
    # Verify party exists
    result = await db.execute(
        select(Call).where(Call.id == party_id)
    )
    party = result.scalar_one_or_none()
    if not party:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Party not found"
        )
    
    # Get sender info
    user_result = await db.execute(
        select(User).where(User.id == user_id)
    )
    sender = user_result.scalar_one_or_none()
    
    # Create wish
    wish = Wish(
        call_id=party_id,
        sender_id=user_id,
        message=wish_data.message,
        emoji=wish_data.emoji
    )
    
    db.add(wish)
    await db.commit()
    await db.refresh(wish)
    
    return {
        "id": str(wish.id),
        "sender_id": str(sender.id),
        "sender_username": sender.username,
        "sender_display_name": sender.display_name,
        "sender_profile_image_url": sender.profile_image_url,
        "message": wish.message,
        "emoji": wish.emoji,
        "created_at": wish.created_at.isoformat()
    }
