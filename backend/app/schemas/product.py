from pydantic import BaseModel
from datetime import datetime
from typing import List


class CategoryCreate(BaseModel):
    name: str
    slug: str | None = None
    description: str | None = None
    image_url: str | None = None
    parent_id: str | None = None


class CategoryOut(BaseModel):
    id: str
    name: str
    slug: str
    description: str | None
    image_url: str | None
    is_active: bool
    parent_id: str | None

    model_config = {"from_attributes": True}


class ProductImageOut(BaseModel):
    id: str
    url: str
    alt_text: str | None
    position: int
    is_primary: bool

    model_config = {"from_attributes": True}


class ProductVariantCreate(BaseModel):
    size: str | None = None
    color: str | None = None
    color_hex: str | None = None
    price_modifier: float = 0.0
    sku: str | None = None
    stock: int = 0


class ProductVariantOut(ProductVariantCreate):
    id: str
    is_active: bool

    model_config = {"from_attributes": True}


class ProductCreate(BaseModel):
    name: str
    description: str | None = None
    short_description: str | None = None
    price: float
    compare_price: float | None = None
    cost_price: float | None = None
    sku: str | None = None
    category_id: str | None = None
    is_featured: bool = False
    track_inventory: bool = True
    weight: float | None = None
    meta_title: str | None = None
    meta_description: str | None = None
    tags: List[str] = []
    variants: List[ProductVariantCreate] = []


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    short_description: str | None = None
    price: float | None = None
    compare_price: float | None = None
    category_id: str | None = None
    is_active: bool | None = None
    is_featured: bool | None = None
    tags: List[str] | None = None


class ProductOut(BaseModel):
    id: str
    name: str
    slug: str
    description: str | None
    short_description: str | None
    price: float
    compare_price: float | None
    sku: str | None
    is_active: bool
    is_featured: bool
    category: CategoryOut | None
    images: List[ProductImageOut]
    variants: List[ProductVariantOut]
    tags: List[str] | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ProductListOut(BaseModel):
    id: str
    name: str
    slug: str
    price: float
    compare_price: float | None
    is_featured: bool
    images: List[ProductImageOut]
    category: CategoryOut | None

    model_config = {"from_attributes": True}


class ProductFilter(BaseModel):
    category_id: str | None = None
    min_price: float | None = None
    max_price: float | None = None
    sizes: List[str] | None = None
    colors: List[str] | None = None
    search: str | None = None
    is_featured: bool | None = None
    page: int = 1
    page_size: int = 20
    order_by: str = "created_at"
    order_dir: str = "desc"
