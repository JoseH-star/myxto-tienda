from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List
import uuid

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_admin
from app.models.order import Order, OrderItem, OrderStatus
from app.models.cart import Cart, CartItem
from app.models.address import Address
from app.models.user import User
from app.schemas.order import OrderOut, OrderListOut, CreateOrderRequest, OrderStatusUpdate

router = APIRouter()


def _generate_order_number() -> str:
    return f"MX{uuid.uuid4().hex[:8].upper()}"


@router.get("", response_model=List[OrderListOut])
async def list_orders(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Order).where(Order.user_id == user.id).order_by(Order.created_at.desc())
    )
    orders = result.scalars().all()
    return [
        OrderListOut(
            id=o.id,
            order_number=o.order_number,
            status=o.status,
            total=o.total,
            currency=o.currency,
            item_count=len(o.items) if o.items else 0,
            created_at=o.created_at,
        )
        for o in orders
    ]


@router.get("/{order_id}", response_model=OrderOut)
async def get_order(
    order_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order_id, Order.user_id == user.id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return order


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
async def create_order(
    body: CreateOrderRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    cart_result = await db.execute(
        select(Cart)
        .options(selectinload(Cart.items).selectinload(CartItem.product))
        .where(Cart.user_id == user.id)
    )
    cart = cart_result.scalar_one_or_none()

    if not cart or not cart.items:
        raise HTTPException(status_code=400, detail="El carrito está vacío")

    shipping_address = body.shipping_address
    if body.address_id and not shipping_address:
        addr_result = await db.execute(select(Address).where(Address.id == body.address_id, Address.user_id == user.id))
        addr = addr_result.scalar_one_or_none()
        if addr:
            shipping_address = {
                "first_name": addr.first_name,
                "last_name": addr.last_name,
                "address_line1": addr.address_line1,
                "address_line2": addr.address_line2,
                "city": addr.city,
                "state": addr.state,
                "country": addr.country,
                "postal_code": addr.postal_code,
                "phone": addr.phone,
            }

    subtotal = sum(i.subtotal for i in cart.items)
    tax = round(subtotal * 0.19, 2)
    total = subtotal + tax

    order = Order(
        order_number=_generate_order_number(),
        user_id=user.id,
        subtotal=subtotal,
        tax=tax,
        total=total,
        shipping_address=shipping_address,
        notes=body.notes,
    )
    db.add(order)
    await db.flush()

    for item in cart.items:
        primary_image = next((img.url for img in item.product.images if img.is_primary), None)
        if not primary_image and item.product.images:
            primary_image = item.product.images[0].url

        order_item = OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            variant_id=item.variant_id,
            product_name=item.product.name,
            product_sku=item.product.sku,
            quantity=item.quantity,
            unit_price=item.unit_price,
            subtotal=item.subtotal,
            image_url=primary_image,
        )
        db.add(order_item)
        await db.delete(item)

    await db.flush()

    result = await db.execute(
        select(Order).options(selectinload(Order.items)).where(Order.id == order.id)
    )
    return result.scalar_one()


@router.put("/{order_id}/status", response_model=OrderOut)
async def update_order_status(
    order_id: str,
    body: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    result = await db.execute(
        select(Order).options(selectinload(Order.items)).where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    order.status = body.status
    if body.tracking_number:
        order.tracking_number = body.tracking_number
    if body.notes:
        order.notes = body.notes

    return order
