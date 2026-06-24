from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import httpx, hashlib, hmac

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.config import settings
from app.models.order import Order, OrderStatus
from app.models.payment import Payment, PaymentStatus, PaymentMethod
from app.models.user import User
from pydantic import BaseModel

router = APIRouter()


class InitPaymentRequest(BaseModel):
    order_id: str
    method: PaymentMethod
    redirect_url: str | None = None


class InitPaymentResponse(BaseModel):
    payment_id: str
    redirect_url: str | None = None
    wompi_data: dict | None = None


@router.post("/init", response_model=InitPaymentResponse)
async def init_payment(
    body: InitPaymentRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Order).where(Order.id == body.order_id, Order.user_id == user.id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    if order.status != OrderStatus.PENDING:
        raise HTTPException(status_code=400, detail="El pedido ya fue procesado")

    payment = Payment(
        order_id=order.id,
        method=body.method,
        amount=order.total,
        currency=order.currency,
    )
    db.add(payment)
    await db.flush()

    wompi_data = {
        "public_key": settings.WOMPI_PUBLIC_KEY,
        "currency": "COP",
        "amount_in_cents": int(order.total * 100),
        "reference": order.order_number,
        "redirect_url": body.redirect_url,
    }

    return InitPaymentResponse(
        payment_id=payment.id,
        wompi_data=wompi_data,
    )


@router.post("/webhook")
async def payment_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    body = await request.body()
    signature = request.headers.get("x-event-checksum", "")

    expected = hmac.new(
        settings.WOMPI_WEBHOOK_SECRET.encode(),
        body,
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(signature, expected):
        raise HTTPException(status_code=400, detail="Firma inválida")

    data = await request.json()
    event_type = data.get("event")
    tx = data.get("data", {}).get("transaction", {})
    reference = tx.get("reference")
    tx_status = tx.get("status")
    external_id = tx.get("id")

    if not reference:
        return {"received": True}

    order_result = await db.execute(select(Order).where(Order.order_number == reference))
    order = order_result.scalar_one_or_none()
    if not order:
        return {"received": True}

    payment_result = await db.execute(select(Payment).where(Payment.order_id == order.id))
    payment = payment_result.scalar_one_or_none()
    if not payment:
        return {"received": True}

    payment.external_id = external_id
    payment.gateway_response = tx

    if tx_status == "APPROVED":
        payment.status = PaymentStatus.APPROVED
        order.status = OrderStatus.CONFIRMED
        from datetime import datetime, timezone
        payment.paid_at = datetime.now(timezone.utc)
    elif tx_status in ("DECLINED", "ERROR", "VOIDED"):
        payment.status = PaymentStatus.DECLINED
        payment.error_message = tx.get("status_message")

    return {"received": True}


@router.get("/{payment_id}")
async def get_payment(
    payment_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Payment)
        .join(Order)
        .where(Payment.id == payment_id, Order.user_id == user.id)
    )
    payment = result.scalar_one_or_none()
    if not payment:
        raise HTTPException(status_code=404, detail="Pago no encontrado")
    return {
        "id": payment.id,
        "status": payment.status,
        "method": payment.method,
        "amount": payment.amount,
        "paid_at": payment.paid_at,
    }
