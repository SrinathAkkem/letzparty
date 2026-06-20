from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.schemas import RegisterRequest, LoginRequest, VerifyPhoneRequest, RefreshTokenRequest, TokenResponse
from app.services import AuthService
from app.utils.security import create_access_token, create_refresh_token
from app.utils.validators import validate_phone_number, validate_password

router = APIRouter()

@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(request: RegisterRequest, db: AsyncSession = Depends(get_session)):
    """Register a new user with phone and password"""
    if not validate_phone_number(request.phone):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid phone number")
    
    if not validate_password(request.password):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Password must be at least 8 characters")
    
    result = await AuthService.register(request.phone, request.username, request.password, db)
    
    return TokenResponse(
        access_token=result["access_token"],
        refresh_token=result["refresh_token"],
    )

@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_session)):
    """Login with phone and password"""
    result = await AuthService.login(request.phone, request.password, db)
    
    return TokenResponse(
        access_token=result["access_token"],
        refresh_token=result["refresh_token"],
    )

@router.post("/verify-phone", response_model=TokenResponse)
async def verify_phone(request: VerifyPhoneRequest, db: AsyncSession = Depends(get_session)):
    """Verify phone number with OTP"""
    result = await AuthService.verify_phone(request.phone, request.otp, db)
    
    return TokenResponse(
        access_token=result["access_token"],
        refresh_token=result["refresh_token"],
    )

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshTokenRequest):
    """Refresh access token using refresh token"""
    try:
        from jose import jwt
        payload = jwt.decode(request.refresh_token, "", algorithms=[""])
        user_id = payload.get("sub")
        
        if not user_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
        
        access_token = create_access_token({"sub": user_id})
        
        return TokenResponse(
            access_token=access_token,
            refresh_token=request.refresh_token,
        )
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

@router.post("/logout")
async def logout():
    """Logout user (client should discard tokens)"""
    return {"message": "Logged out successfully"}
