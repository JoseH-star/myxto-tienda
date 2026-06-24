from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timezone, timedelta

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.user import User
from app.models.order import Order, OrderStatus
from app.models.product import Product
from app.schemas.user import UserOut
from typing import List

router = APIRouter()


@router.get("/dashboard")
async def dashboard(
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    last_month_start = (month_start - timedelta(days=1)).replace(day=1)

    total_revenue = (await db.execute(
        select(func.sum(Order.total)).where(Order.status == OrderStatus.DELIVERED)
    )).scalar_one() or 0

    month_revenue = (await db.execute(
        select(func.sum(Order.total)).where(
            Order.status == OrderStatus.DELIVERED,
            Order.created_at >= month_start
        )
    )).scalar_one() or 0

    last_month_revenue = (await db.execute(
        select(func.sum(Order.total)).where(
            Order.status == OrderStatus.DELIVERED,
            Order.created_at >= last_month_start,
            Order.created_at < month_start,
        )
    )).scalar_one() or 0

    total_orders = (await db.execute(select(func.count(Order.id)))).scalar_one()
    pending_orders = (await db.execute(
        select(func.count(Order.id)).where(Order.status == OrderStatus.PENDING)
    )).scalar_one()

    total_users = (await db.execute(select(func.count(User.id)))).scalar_one()
    total_products = (await db.execute(
        select(func.count(Product.id)).where(Product.deleted_at.is_(None), Product.is_active == True)
    )).scalar_one()

    recent_orders_result = await db.execute(
        select(Order).order_by(Order.created_at.desc()).limit(5)
    )
    recent_orders = [
        {
            "id": o.id,
            "order_number": o.order_number,
            "status": o.status,
            "total": o.total,
            "created_at": o.created_at,
        }
        for o in recent_orders_result.scalars().all()
    ]

    return {
        "revenue": {
            "total": total_revenue,
            "this_month": month_revenue,
            "last_month": last_month_revenue,
            "growth": round(((month_revenue - last_month_revenue) / last_month_revenue * 100) if last_month_revenue else 0, 1),
        },
        "orders": {
            "total": total_orders,
            "pending": pending_orders,
        },
        "users": {"total": total_users},
        "products": {"total": total_products},
        "recent_orders": recent_orders,
    }


@router.get("/users", response_model=List[UserOut])
async def list_users(
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    return result.scalars().all()


@router.put("/users/{user_id}/toggle-active")
async def toggle_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    from fastapi import HTTPException
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    user.is_active = not user.is_active
    return {"is_active": user.is_active}
