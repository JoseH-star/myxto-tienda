from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.cart import Cart, CartItem
from app.models.product import Product, ProductVariant
from app.models.user import User
from app.schemas.cart import CartOut, AddToCartRequest, UpdateCartItemRequest

router = APIRouter()


async def _get_or_create_cart(user_id: str, db: AsyncSession) -> Cart:
    result = await db.execute(
        select(Cart)
        .options(
            selectinload(Cart.items).selectinload(CartItem.product).selectinload(Product.images),
            selectinload(Cart.items).selectinload(CartItem.variant),
        )
        .where(Cart.user_id == user_id)
    )
    cart = result.scalar_one_or_none()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.flush()
    return cart


@router.get("", response_model=CartOut)
async def get_cart(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await _get_or_create_cart(user.id, db)


@router.post("/items", response_model=CartOut, status_code=status.HTTP_201_CREATED)
async def add_item(
    body: AddToCartRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    product_result = await db.execute(select(Product).where(Product.id == body.product_id))
    product = product_result.scalar_one_or_none()
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Producto no disponible")

    price = product.price
    if body.variant_id:
        v_result = await db.execute(select(ProductVariant).where(ProductVariant.id == body.variant_id))
        variant = v_result.scalar_one_or_none()
        if variant:
            price += variant.price_modifier

    cart = await _get_or_create_cart(user.id, db)

    existing = next(
        (i for i in cart.items if i.product_id == body.product_id and i.variant_id == body.variant_id),
        None
    )

    if existing:
        existing.quantity += body.quantity
    else:
        item = CartItem(
            cart_id=cart.id,
            product_id=body.product_id,
            variant_id=body.variant_id,
            quantity=body.quantity,
            unit_price=price,
        )
        db.add(item)

    await db.flush()
    return await _get_or_create_cart(user.id, db)


@router.put("/items/{item_id}", response_model=CartOut)
async def update_item(
    item_id: str,
    body: UpdateCartItemRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CartItem).join(Cart).where(CartItem.id == item_id, Cart.user_id == user.id)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Ítem no encontrado")

    if body.quantity <= 0:
        await db.delete(item)
    else:
        item.quantity = body.quantity

    await db.flush()
    return await _get_or_create_cart(user.id, db)


@router.delete("/items/{item_id}", response_model=CartOut)
async def remove_item(
    item_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CartItem).join(Cart).where(CartItem.id == item_id, Cart.user_id == user.id)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Ítem no encontrado")

    await db.delete(item)
    await db.flush()
    return await _get_or_create_cart(user.id, db)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_cart(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    cart = await _get_or_create_cart(user.id, db)
    for item in cart.items:
        await db.delete(item)
