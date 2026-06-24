from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from sqlalchemy.orm import selectinload
from typing import List
import os, uuid, shutil
from slugify import slugify

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.core.config import settings
from app.models.product import Product, ProductImage, ProductVariant
from app.models.inventory import Inventory
from app.schemas.product import (
    ProductCreate, ProductUpdate, ProductOut, ProductListOut, ProductFilter
)
from app.schemas.common import PaginatedResponse

router = APIRouter()


def _product_query():
    return (
        select(Product)
        .options(
            selectinload(Product.images),
            selectinload(Product.variants),
            selectinload(Product.category),
            selectinload(Product.inventory),
        )
        .where(Product.deleted_at.is_(None))
    )


@router.get("", response_model=PaginatedResponse[ProductListOut])
async def list_products(
    category_id: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    search: str | None = None,
    is_featured: bool | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    order_by: str = "created_at",
    db: AsyncSession = Depends(get_db),
):
    q = _product_query().where(Product.is_active == True)

    if category_id:
        q = q.where(Product.category_id == category_id)
    if min_price is not None:
        q = q.where(Product.price >= min_price)
    if max_price is not None:
        q = q.where(Product.price <= max_price)
    if is_featured is not None:
        q = q.where(Product.is_featured == is_featured)
    if search:
        term = f"%{search}%"
        q = q.where(or_(Product.name.ilike(term), Product.description.ilike(term)))

    count_q = select(func.count()).select_from(q.subquery())
    total = (await db.execute(count_q)).scalar_one()

    q = q.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    products = result.scalars().all()

    return PaginatedResponse(
        items=products,
        total=total,
        page=page,
        page_size=page_size,
        pages=-(-total // page_size),
    )


@router.get("/featured", response_model=List[ProductListOut])
async def featured_products(limit: int = 8, db: AsyncSession = Depends(get_db)):
    q = _product_query().where(Product.is_active == True, Product.is_featured == True).limit(limit)
    result = await db.execute(q)
    return result.scalars().all()


@router.get("/{slug}", response_model=ProductOut)
async def get_product(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(_product_query().where(Product.slug == slug))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return product


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_product(
    body: ProductCreate,
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    slug = slugify(body.name)
    result = await db.execute(select(Product).where(Product.slug == slug))
    if result.scalar_one_or_none():
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"

    data = body.model_dump(exclude={"variants"})
    data["slug"] = slug
    product = Product(**data)
    db.add(product)
    await db.flush()

    for v in body.variants:
        variant = ProductVariant(product_id=product.id, **v.model_dump())
        db.add(variant)

    inventory = Inventory(product_id=product.id, quantity=0)
    db.add(inventory)
    await db.flush()

    result = await db.execute(_product_query().where(Product.id == product.id))
    return result.scalar_one()


@router.put("/{product_id}", response_model=ProductOut)
async def update_product(
    product_id: str,
    body: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    for field, value in body.model_dump(exclude_none=True).items():
        setattr(product, field, value)

    await db.flush()
    result = await db.execute(_product_query().where(Product.id == product_id))
    return result.scalar_one()


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: str,
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    from datetime import datetime, timezone
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    product.deleted_at = datetime.now(timezone.utc)


@router.post("/{product_id}/images", response_model=dict)
async def upload_image(
    product_id: str,
    file: UploadFile = File(...),
    is_primary: bool = False,
    db: AsyncSession = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Formato de imagen no permitido")

    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4().hex}.{ext}"
    path = os.path.join(settings.UPLOAD_DIR, "products", filename)
    os.makedirs(os.path.dirname(path), exist_ok=True)

    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    image = ProductImage(
        product_id=product_id,
        url=f"/uploads/products/{filename}",
        is_primary=is_primary,
    )
    db.add(image)
    await db.flush()
    return {"url": image.url, "id": image.id}
