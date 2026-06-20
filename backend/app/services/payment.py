from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID
from datetime import datetime
import uuid
import stripe

from app.models import Payment, User
from app.core.config import settings
from fastapi import HTTPException, status

stripe.api_key = settings.STRIPE_SECRET_KEY

class PaymentService:
    @staticmethod
    async def create_payment_intent(user_id: UUID, amount: float, description: str, db: AsyncSession) -> dict:
        # Verify user exists
        result = await db.execute(select(User).where(User.id == user_id))
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
        # Create Stripe payment intent
        try:
            intent = stripe.PaymentIntent.create(
                amount=int(amount * 100),  # Convert to cents
                currency="usd",
                metadata={"user_id": str(user_id)},
                description=description,
            )
        except stripe.error.StripeError as e:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
        
        # Create payment record
        payment = Payment(
            id=uuid.uuid4(),
            user_id=user_id,
            amount=amount,
            currency="USD",
            status="pending",
            stripe_transaction_id=intent.id,
            description=description,
        )
        db.add(payment)
        await db.commit()
        
        return {
            "payment_id": str(payment.id),
            "client_secret": intent.client_secret,
            "amount": amount,
        }
    
    @staticmethod
    async def confirm_payment(payment_id: UUID, db: AsyncSession) -> Payment:
        result = await db.execute(select(Payment).where(Payment.id == payment_id))
        payment = result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")
        
        # Check Stripe payment status
        if payment.stripe_transaction_id:
            try:
                intent = stripe.PaymentIntent.retrieve(payment.stripe_transaction_id)
                if intent.status == "succeeded":
                    payment.status = "completed"
                elif intent.status == "requires_action":
                    payment.status = "pending"
                else:
                    payment.status = "failed"
            except stripe.error.StripeError:
                payment.status = "failed"
        
        await db.commit()
        await db.refresh(payment)
        
        return payment
    
    @staticmethod
    async def get_payment_history(user_id: UUID, db: AsyncSession) -> list:
        result = await db.execute(
            select(Payment).where(Payment.user_id == user_id).order_by(Payment.created_at.desc())
        )
        return result.scalars().all()
