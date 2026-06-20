from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.core.database import get_session
from app.schemas import UserResponse, UserSearchResponse, UserUpdate, ContactResponse, AddContactRequest
from app.services import UserService
from app.utils.security import get_current_user
from app.utils.s3 import s3_manager
from app.models import User

router = APIRouter()

@router.post("/upload-profile-image", status_code=200)
async def upload_profile_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Upload user profile image"""
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )
    
    url = await s3_manager.upload_file(file, folder="profile-images")
    return {"url": url}

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: UUID, db: AsyncSession = Depends(get_session)):
    """Get user profile"""
    user = await UserService.get_user(user_id, db)
    return user

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(user_id: UUID, request: UserUpdate, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Update user profile"""
    if str(current_user.get("sub")) != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot update other users")
    
    updates = request.dict(exclude_unset=True)
    user = await UserService.update_user(user_id, updates, db)
    return user

@router.get("/search/users", response_model=list[UserSearchResponse])
async def search_users(q: str = Query(..., min_length=1), limit: int = Query(10, ge=1, le=50), db: AsyncSession = Depends(get_session)):
    """Search for users by username or display name"""
    users = await UserService.search_users(q, limit, db)
    return users

@router.get("/{user_id}/contacts", response_model=list[ContactResponse])
async def get_contacts(user_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Get user's contacts"""
    if str(current_user.get("sub")) != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot view other users' contacts")
    
    contacts = await UserService.get_contacts(user_id, db)
    return contacts

@router.post("/{user_id}/contacts", response_model=ContactResponse, status_code=201)
async def add_contact(user_id: UUID, request: AddContactRequest, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Add a contact"""
    if str(current_user.get("sub")) != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot add contacts for other users")
    
    contact = await UserService.add_contact(user_id, request.contact_user_id, db)
    return contact

@router.delete("/{user_id}/contacts/{contact_id}", status_code=204)
async def remove_contact(user_id: UUID, contact_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Remove a contact"""
    if str(current_user.get("sub")) != str(user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot remove contacts for other users")
    
    await UserService.remove_contact(user_id, contact_id, db)
