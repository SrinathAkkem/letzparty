from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from uuid import UUID

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class RegisterRequest(BaseModel):
    phone: str
    username: str
    password: str
    
    class Config:
        json_schema_extra = {
            "example": {
                "phone": "+1234567890",
                "username": "john_doe",
                "password": "securepassword123"
            }
        }

class LoginRequest(BaseModel):
    phone: str
    password: str

class VerifyPhoneRequest(BaseModel):
    phone: str
    otp: str

class RefreshTokenRequest(BaseModel):
    refresh_token: str

class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    bio: Optional[str] = None
    profile_image_url: Optional[str] = None
    notification_enabled: Optional[bool] = None

class UserResponse(BaseModel):
    id: UUID
    phone: str
    username: str
    display_name: Optional[str]
    bio: Optional[str]
    profile_image_url: Optional[str]
    is_verified: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserSearchResponse(BaseModel):
    id: UUID
    username: str
    display_name: Optional[str]
    profile_image_url: Optional[str]
    
    class Config:
        from_attributes = True

class ContactResponse(BaseModel):
    id: UUID
    contact_user_id: UUID
    is_favorite: bool
    blocked: bool
    
    class Config:
        from_attributes = True

class AddContactRequest(BaseModel):
    contact_user_id: UUID

class MessageResponse(BaseModel):
    id: UUID
    sender_id: UUID
    sender_username: str
    sender_display_name: Optional[str]
    sender_profile_image_url: Optional[str]
    content: str
    media_url: Optional[str]
    created_at: datetime
    reactions: Optional[list[dict]] = []
    
    class Config:
        from_attributes = True

class SendMessageRequest(BaseModel):
    content: str
    media_url: Optional[str] = None

class AddReactionRequest(BaseModel):
    emoji: str = Field(..., min_length=1, max_length=10)

class WishResponse(BaseModel):
    id: UUID
    sender_id: UUID
    sender_username: str
    sender_display_name: Optional[str]
    sender_profile_image_url: Optional[str]
    message: str
    emoji: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class SendWishRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)
    emoji: Optional[str] = None

class CallCreateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    scheduled_for: Optional[datetime] = None
    max_participants: int = 100

# Party-specific schemas
class PartyCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    party_type: str = Field(..., pattern="^(birthday|anniversary|graduation|wedding|celebration|casual|private)$")
    occasion: Optional[str] = None
    host_name: Optional[str] = None
    cover_image_url: Optional[str] = None
    scheduled_for: datetime
    scheduled_time: str  # e.g., "8:00 PM"
    min_guests: int = Field(default=2, ge=1)
    max_guests: int = Field(default=25, ge=2)
    
    class Config:
        json_schema_extra = {
            "example": {
                "title": "Priya's Birthday Bash",
                "description": "Join us for a fun birthday celebration",
                "party_type": "birthday",
                "occasion": "Birthday",
                "host_name": "Me",
                "scheduled_for": "2026-03-20T20:00:00",
                "scheduled_time": "8:00 PM",
                "min_guests": 2,
                "max_guests": 25
            }
        }

class PartyUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    party_type: Optional[str] = None
    occasion: Optional[str] = None
    host_name: Optional[str] = None
    cover_image_url: Optional[str] = None
    scheduled_for: Optional[datetime] = None
    scheduled_time: Optional[str] = None
    min_guests: Optional[int] = None
    max_guests: Optional[int] = None

class ParticipantResponse(BaseModel):
    id: UUID
    user_id: UUID
    username: str
    display_name: Optional[str]
    profile_image_url: Optional[str]
    status: str  # invited, joined, left, pending
    is_host: bool
    video_enabled: bool
    audio_enabled: bool
    mic_enabled: bool
    joined_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class PartyResponse(BaseModel):
    id: UUID
    creator_id: UUID
    host_name: Optional[str]
    title: str
    description: Optional[str]
    party_type: str
    occasion: Optional[str]
    cover_image_url: Optional[str]
    status: str
    invite_code: str
    invite_link: str
    is_paid: bool
    payment_amount: Optional[float]
    min_guests: int
    max_guests: int
    scheduled_for: Optional[datetime]
    scheduled_time: Optional[str]
    started_at: Optional[datetime]
    ended_at: Optional[datetime]
    participant_count: int
    participants: Optional[list[ParticipantResponse]] = []
    created_at: datetime
    
    class Config:
        from_attributes = True

class PartyListResponse(BaseModel):
    id: UUID
    title: str
    party_type: str
    occasion: Optional[str]
    cover_image_url: Optional[str]
    status: str
    scheduled_for: Optional[datetime]
    scheduled_time: Optional[str]
    participant_count: int
    max_guests: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class JoinPartyRequest(BaseModel):
    invite_code: Optional[str] = None
    invite_link: Optional[str] = None
    display_name: str = Field(..., min_length=1, max_length=255)

class JoinPartyResponse(BaseModel):
    party_id: UUID
    agora_token: str
    channel_name: str
    party: PartyResponse

class CallResponse(BaseModel):
    id: UUID
    creator_id: UUID
    title: Optional[str]
    status: str
    channel_name: str
    started_at: Optional[datetime]
    ended_at: Optional[datetime]
    participant_count: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class JoinCallResponse(BaseModel):
    call_id: UUID
    agora_token: str
    channel_name: str

class CallHistoryResponse(BaseModel):
    id: UUID
    title: Optional[str]
    status: str
    duration_minutes: Optional[int]
    participant_count: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class InviteCreateRequest(BaseModel):
    recipient_id: UUID

class InviteResponse(BaseModel):
    id: UUID
    creator_id: UUID
    recipient_id: UUID
    status: str
    expires_at: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True

class MemoryUploadRequest(BaseModel):
    media_url: str
    media_type: str = Field(..., pattern="^(video|photo)$")
    title: Optional[str] = None
    duration: Optional[float] = None
    call_id: Optional[UUID] = None

class MemoryResponse(BaseModel):
    id: UUID
    media_url: str
    media_type: str
    title: Optional[str]
    expires_at: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

class CreatePaymentIntentRequest(BaseModel):
    amount: float
    description: Optional[str] = None

class PaymentResponse(BaseModel):
    id: UUID
    amount: float
    currency: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class NotificationMessage(BaseModel):
    event_type: str
    user_id: UUID
    data: dict

class NotificationResponse(BaseModel):
    id: UUID
    recipient_id: UUID
    sender_id: Optional[UUID]
    sender_username: Optional[str] = None
    sender_display_name: Optional[str] = None
    sender_profile_image_url: Optional[str] = None
    type: str
    title: str
    description: Optional[str]
    call_id: Optional[UUID]
    data: Optional[dict]
    is_read: bool
    is_priority: bool
    created_at: datetime
    read_at: Optional[datetime]
    
    class Config:
        from_attributes = True

class CreateNotificationRequest(BaseModel):
    recipient_id: UUID
    type: str = Field(..., pattern="^(party_invite|party_live|party_starting|new_follower|party_link_viewed|party_joined|wish_received|message_received)$")
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    call_id: Optional[UUID] = None
    data: Optional[dict] = None
    is_priority: bool = False

class MarkNotificationReadRequest(BaseModel):
    notification_ids: list[UUID]
