from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.core.database import get_session
from app.schemas import CreatePaymentIntentRequest, PaymentResponse
from app.services import PaymentService
from app.utils.security import get_current_user

router = APIRouter()

@router.post("/create-intent", status_code=201)
async def create_payment_intent(request: CreatePaymentIntentRequest, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Create a Stripe payment intent"""
    user_id = UUID(current_user.get("sub"))
    result = await PaymentService.create_payment_intent(
        user_id=user_id,
        amount=request.amount,
        description=request.description or "LetzParty Payment",
        db=db,
    )
    return result

@router.post("/confirm", response_model=PaymentResponse)
async def confirm_payment(payment_id: UUID, current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Confirm a payment"""
    payment = await PaymentService.confirm_payment(payment_id, db)
    
    if str(payment.user_id) != current_user.get("sub"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot confirm other users' payments")
    
    return payment

@router.get("/history", response_model=list[PaymentResponse])
async def get_payment_history(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_session)):
    """Get payment history"""
    user_id = UUID(current_user.get("sub"))
    payments = await PaymentService.get_payment_history(user_id, db)
    return payments
