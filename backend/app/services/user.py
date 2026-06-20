from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_
from uuid import UUID
from datetime import datetime
import uuid

from app.models import User, Contact
from fastapi import HTTPException, status

class UserService:
    @staticmethod
    async def get_user(user_id: UUID, db: AsyncSession) -> User:
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
        return user
    
    @staticmethod
    async def update_user(user_id: UUID, updates: dict, db: AsyncSession) -> User:
        user = await UserService.get_user(user_id, db)
        
        for key, value in updates.items():
            if value is not None:
                setattr(user, key, value)
        
        user.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(user)
        
        return user
    
    @staticmethod
    async def search_users(query: str, limit: int, db: AsyncSession) -> list:
        result = await db.execute(
            select(User).where(
                or_(
                    User.username.ilike(f"%{query}%"),
                    User.display_name.ilike(f"%{query}%")
                )
            ).limit(limit)
        )
        return result.scalars().all()
    
    @staticmethod
    async def get_contacts(user_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Contact).where(
                (Contact.user_id == user_id) & (Contact.blocked == False)
            )
        )
        return result.scalars().all()
    
    @staticmethod
    async def add_contact(user_id: UUID, contact_user_id: UUID, db: AsyncSession) -> Contact:
        # Check if contact user exists
        await UserService.get_user(contact_user_id, db)
        
        # Check if already a contact
        result = await db.execute(
            select(Contact).where(
                (Contact.user_id == user_id) & (Contact.contact_user_id == contact_user_id)
            )
        )
        if result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already a contact")
        
        contact = Contact(
            id=uuid.uuid4(),
            user_id=user_id,
            contact_user_id=contact_user_id,
        )
        db.add(contact)
        await db.commit()
        
        return contact
    
    @staticmethod
    async def remove_contact(user_id: UUID, contact_id: UUID, db: AsyncSession) -> None:
        result = await db.execute(
            select(Contact).where(
                (Contact.id == contact_id) & (Contact.user_id == user_id)
            )
        )
        contact = result.scalar_one_or_none()
        
        if not contact:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")
        
        await db.delete(contact)
        await db.commit()
