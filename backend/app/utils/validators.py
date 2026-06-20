import uuid
from agora_python_sdk import RtcTokenBuilder

from app.core.config import settings

def generate_agora_token(channel_name: str, uid: int = 0, role: str = "publisher") -> str:
    """Generate Agora RTC token for video conference"""
    token_builder = RtcTokenBuilder()
    expiration_in_seconds = 3600
    
    if role == "audience":
        privilege = token_builder.RoleAttendee
    else:
        privilege = token_builder.RolePublisher
    
    token = token_builder.build_token_with_uid(
        app_id=settings.AGORA_APP_ID,
        app_certificate=settings.AGORA_APP_CERTIFICATE,
        channel_name=channel_name,
        uid=uid,
        role=privilege,
        privileges_expire_ts=expiration_in_seconds,
    )
    return token

def generate_channel_name() -> str:
    """Generate unique channel name for Agora"""
    return f"call_{uuid.uuid4().hex[:12]}"

def generate_otp() -> str:
    """Generate 6-digit OTP for phone verification"""
    import random
    return "".join([str(random.randint(0, 9)) for _ in range(6)])

def validate_phone_number(phone: str) -> bool:
    """Basic phone number validation"""
    # Remove common formatting characters
    cleaned = "".join(c for c in phone if c.isdigit() or c == '+')
    # Check if it has reasonable length (international format)
    return len(cleaned) >= 10 and len(cleaned) <= 15

def validate_password(password: str) -> bool:
    """Validate password strength"""
    return len(password) >= 8
