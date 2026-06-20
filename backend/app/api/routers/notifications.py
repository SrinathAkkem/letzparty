from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, update
from typing import List, Optional
from datetime import datetime
from uuid import UUID

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models import Notification, User
from app.schemas import (
    NotificationResponse,
    CreateNotificationRequest,
    MarkNotificationReadRequest
)

router = APIRouter(tags=["notifications"])

@router.get("", response_model=List[NotificationResponse])
async def get_notifications(
    unread_only: bool = Query(False, description="Filter only unread notifications"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all notifications for the current user"""
    
    query = select(Notification).where(
        Notification.recipient_id == current_user.id
    )
    
    if unread_only:
        query = query.where(Notification.is_read == False)
    
    query = query.order_by(
        Notification.is_priority.desc(),
        Notification.created_at.desc()
    ).limit(limit).offset(offset)
    
    result = await db.execute(query)
    notifications = result.scalars().all()
    
    # Fetch sender information for each notification
    notifications_with_sender = []
    for notification in notifications:
        notif_dict = {
            "id": notification.id,
            "recipient_id": notification.recipient_id,
            "sender_id": notification.sender_id,
            "type": notification.type.value,
            "title": notification.title,
            "description": notification.description,
            "call_id": notification.call_id,
            "data": notification.data,
            "is_read": notification.is_read,
            "is_priority": notification.is_priority,
            "created_at": notification.created_at,
            "read_at": notification.read_at,
            "sender_username": None,
            "sender_display_name": None,
            "sender_profile_image_url": None,
        }
        
        if notification.sender_id:
            sender_query = select(User).where(User.id == notification.sender_id)
            sender_result = await db.execute(sender_query)
            sender = sender_result.scalar_one_or_none()
            if sender:
                notif_dict["sender_username"] = sender.username
                notif_dict["sender_display_name"] = sender.display_name
                notif_dict["sender_profile_image_url"] = sender.profile_image_url
        
        notifications_with_sender.append(notif_dict)
    
    return notifications_with_sender

@router.post("/mark-read", status_code=status.HTTP_200_OK)
async def mark_notifications_read(
    request: MarkNotificationReadRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark specific notifications as read"""
    
    await db.execute(
        update(Notification)
        .where(
            and_(
                Notification.id.in_(request.notification_ids),
                Notification.recipient_id == current_user.id
            )
        )
        .values(is_read=True, read_at=datetime.utcnow())
    )
    await db.commit()
    
    return {"message": "Notifications marked as read"}

@router.post("/mark-all-read", status_code=status.HTTP_200_OK)
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark all notifications as read for the current user"""
    
    await db.execute(
        update(Notification)
        .where(
            and_(
                Notification.recipient_id == current_user.id,
                Notification.is_read == False
            )
        )
        .values(is_read=True, read_at=datetime.utcnow())
    )
    await db.commit()
    
    return {"message": "All notifications marked as read"}

@router.delete("/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_notification(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a specific notification"""
    
    query = select(Notification).where(
        and_(
            Notification.id == notification_id,
            Notification.recipient_id == current_user.id
        )
    )
    result = await db.execute(query)
    notification = result.scalar_one_or_none()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    await db.delete(notification)
    await db.commit()
    
    return None

@router.get("/unread-count", response_model=dict)
async def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get count of unread notifications"""
    
    query = select(Notification).where(
        and_(
            Notification.recipient_id == current_user.id,
            Notification.is_read == False
        )
    )
    result = await db.execute(query)
    notifications = result.scalars().all()
    
    return {"count": len(notifications)}

# Admin/Internal endpoint to create notifications
@router.post("", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def create_notification(
    request: CreateNotificationRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new notification (for testing or internal use)"""
    
    notification = Notification(
        recipient_id=request.recipient_id,
        sender_id=current_user.id,
        type=request.type,
        title=request.title,
        description=request.description,
        call_id=request.call_id,
        data=request.data,
        is_priority=request.is_priority
    )
    
    db.add(notification)
    await db.commit()
    await db.refresh(notification)
    
    # Fetch sender information
    sender_query = select(User).where(User.id == current_user.id)
    sender_result = await db.execute(sender_query)
    sender = sender_result.scalar_one_or_none()
    
    return {
        "id": notification.id,
        "recipient_id": notification.recipient_id,
        "sender_id": notification.sender_id,
        "sender_username": sender.username if sender else None,
        "sender_display_name": sender.display_name if sender else None,
        "sender_profile_image_url": sender.profile_image_url if sender else None,
        "type": notification.type.value,
        "title": notification.title,
        "description": notification.description,
        "call_id": notification.call_id,
        "data": notification.data,
        "is_read": notification.is_read,
        "is_priority": notification.is_priority,
        "created_at": notification.created_at,
        "read_at": notification.read_at,
    }
