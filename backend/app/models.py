from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
import enum

from app.core.database import Base

class UserRole(str, enum.Enum):
    USER = "user"
    PREMIUM = "premium"
    ADMIN = "admin"

class CallStatus(str, enum.Enum):
    SCHEDULED = "scheduled"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class PartyType(str, enum.Enum):
    BIRTHDAY = "birthday"
    ANNIVERSARY = "anniversary"
    GRADUATION = "graduation"
    WEDDING = "wedding"
    CELEBRATION = "celebration"
    CASUAL = "casual"
    PRIVATE = "private"

class NotificationType(str, enum.Enum):
    PARTY_INVITE = "party_invite"
    PARTY_LIVE = "party_live"
    PARTY_STARTING = "party_starting"
    NEW_FOLLOWER = "new_follower"
    PARTY_LINK_VIEWED = "party_link_viewed"
    PARTY_JOINED = "party_joined"
    WISH_RECEIVED = "wish_received"
    MESSAGE_RECEIVED = "message_received"

class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    phone = Column(String(20), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=True, index=True)
    username = Column(String(255), unique=True, nullable=False, index=True)
    display_name = Column(String(255), nullable=True)
    password_hash = Column(String(255), nullable=False)
    
    # Profile
    bio = Column(Text, nullable=True)
    profile_image_url = Column(String(500), nullable=True)
    is_verified = Column(Boolean, default=False)
    role = Column(Enum(UserRole), default=UserRole.USER)
    
    # Preferences
    notification_enabled = Column(Boolean, default=True)
    two_factor_enabled = Column(Boolean, default=False)
    
    # Metadata
    last_seen = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    calls = relationship("Call", back_populates="creator", foreign_keys="Call.creator_id")
    participants = relationship("CallParticipant", back_populates="user")
    messages = relationship("Message", back_populates="sender")
    invites_sent = relationship("Invite", back_populates="creator", foreign_keys="Invite.creator_id")
    invites_received = relationship("Invite", back_populates="recipient")
    memories = relationship("Memory", back_populates="creator")
    contacts = relationship("Contact", back_populates="user")
    wishes = relationship("Wish", back_populates="sender")
    notifications_sent = relationship("Notification", back_populates="sender", foreign_keys="Notification.sender_id")
    notifications_received = relationship("Notification", back_populates="recipient", foreign_keys="Notification.recipient_id")

class Call(Base):
    __tablename__ = "calls"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    creator_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    host_name = Column(String(255), nullable=True)  # Custom host name
    title = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    status = Column(Enum(CallStatus), default=CallStatus.SCHEDULED)
    
    # Party specific
    party_type = Column(Enum(PartyType), default=PartyType.CASUAL)
    occasion = Column(String(255), nullable=True)
    cover_image_url = Column(String(500), nullable=True)
    invite_code = Column(String(20), unique=True, nullable=False, index=True)
    invite_link = Column(String(500), unique=True, nullable=False)
    is_paid = Column(Boolean, default=False)
    payment_amount = Column(Float, nullable=True)
    
    # Guest settings
    min_guests = Column(Integer, default=2)
    max_guests = Column(Integer, default=25)
    
    # Video settings
    channel_name = Column(String(255), nullable=False, unique=True)
    agora_token = Column(String(500), nullable=True)
    max_participants = Column(Integer, default=100)
    allow_recording = Column(Boolean, default=True)
    
    # Timing
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)
    scheduled_for = Column(DateTime, nullable=True)
    scheduled_time = Column(String(20), nullable=True)  # e.g., "8:00 PM"
    
    # Metadata
    duration_minutes = Column(Integer, nullable=True)
    participant_count = Column(Integer, default=0)
    recording_url = Column(String(500), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    creator = relationship("User", back_populates="calls", foreign_keys=[creator_id])
    participants = relationship("CallParticipant", back_populates="call", cascade="all, delete-orphan")
    chat_messages = relationship("Message", back_populates="call")
    memories = relationship("Memory", back_populates="call")
    wishes = relationship("Wish", back_populates="call", cascade="all, delete-orphan")

class CallParticipant(Base):
    __tablename__ = "call_participants"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    call_id = Column(UUID(as_uuid=True), ForeignKey("calls.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    # Join status
    status = Column(String(50), default="invited")  # invited, joined, left, pending
    is_host = Column(Boolean, default=False)
    
    # Camera/Audio status
    video_enabled = Column(Boolean, default=True)
    audio_enabled = Column(Boolean, default=True)
    mic_enabled = Column(Boolean, default=True)
    
    joined_at = Column(DateTime, default=datetime.utcnow)
    left_at = Column(DateTime, nullable=True)
    duration_seconds = Column(Integer, default=0)
    
    # Relationships
    call = relationship("Call", back_populates="participants")
    user = relationship("User", back_populates="participants")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    call_id = Column(UUID(as_uuid=True), ForeignKey("calls.id"), nullable=True)
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    recipient_id = Column(UUID(as_uuid=True), nullable=True)  # For 1-on-1
    
    content = Column(Text, nullable=False)
    media_url = Column(String(500), nullable=True)
    is_encrypted = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    sender = relationship("User", back_populates="messages")
    call = relationship("Call", back_populates="chat_messages")
    reactions = relationship("MessageReaction", back_populates="message", cascade="all, delete-orphan")

class MessageReaction(Base):
    __tablename__ = "message_reactions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    message_id = Column(UUID(as_uuid=True), ForeignKey("messages.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    emoji = Column(String(10), nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    message = relationship("Message", back_populates="reactions")

class Wish(Base):
    __tablename__ = "wishes"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    call_id = Column(UUID(as_uuid=True), ForeignKey("calls.id"), nullable=False)
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    message = Column(Text, nullable=False)
    emoji = Column(String(10), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    call = relationship("Call", back_populates="wishes")
    sender = relationship("User", back_populates="wishes")

class Invite(Base):
    __tablename__ = "invites"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    creator_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    recipient_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    invite_code = Column(String(50), unique=True, nullable=False)
    status = Column(String(50), default="pending")  # pending, accepted, declined
    expires_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    creator = relationship("User", back_populates="invites_sent", foreign_keys=[creator_id])
    recipient = relationship("User", back_populates="invites_received")

class Memory(Base):
    __tablename__ = "memories"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    call_id = Column(UUID(as_uuid=True), ForeignKey("calls.id"), nullable=True)
    creator_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    title = Column(String(255), nullable=True)
    media_url = Column(String(500), nullable=False)
    media_type = Column(String(50), nullable=False)  # video, photo
    duration = Column(Float, nullable=True)  # seconds
    
    expires_at = Column(DateTime, nullable=False)  # 7 days from creation
    is_deleted = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    creator = relationship("User", back_populates="memories")
    call = relationship("Call", back_populates="memories")

class Contact(Base):
    __tablename__ = "contacts"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    contact_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    is_favorite = Column(Boolean, default=False)
    blocked = Column(Boolean, default=False)
    
    added_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="contacts")

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    recipient_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Notification content
    type = Column(Enum(NotificationType), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    # Related entities
    call_id = Column(UUID(as_uuid=True), ForeignKey("calls.id"), nullable=True)
    
    # Additional data (JSON for flexibility)
    data = Column(JSON, nullable=True)
    
    # Status
    is_read = Column(Boolean, default=False)
    is_priority = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    read_at = Column(DateTime, nullable=True)
    
    # Relationships
    recipient = relationship("User", back_populates="notifications_received", foreign_keys=[recipient_id])
    sender = relationship("User", back_populates="notifications_sent", foreign_keys=[sender_id])

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD")
    status = Column(String(50), default="pending")  # pending, completed, failed
    
    stripe_transaction_id = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
