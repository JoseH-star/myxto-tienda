from pydantic import BaseModel
from typing import List
from app.schemas.product import ProductListOut


class AddToCartRequest(BaseModel):
    product_id: str
    variant_id: str | None = None
    quantity: int = 1


class UpdateCartItemRequest(BaseModel):
    quantity: int


class CartItemOut(BaseModel):
    id: str
    product_id: str
    variant_id: str | None
    quantity: int
    unit_price: float
    subtotal: float
    product: ProductListOut

    model_config = {"from_attributes": True}


class CartOut(BaseModel):
    id: str
    user_id: str
    items: List[CartItemOut]
    total: float
    item_count: int

    model_config = {"from_attributes": True}
