from pydantic import BaseModel
from datetime import datetime
from typing import List, Dict, Any
from app.models.order import OrderStatus


class OrderItemOut(BaseModel):
    id: str
    product_id: str
    product_name: str
    product_sku: str | None
    size: str | None
    color: str | None
    quantity: int
    unit_price: float
    subtotal: float
    image_url: str | None

    model_config = {"from_attributes": True}


class CreateOrderRequest(BaseModel):
    address_id: str | None = None
    shipping_address: Dict[str, Any] | None = None
    notes: str | None = None


class OrderOut(BaseModel):
    id: str
    order_number: str
    status: OrderStatus
    subtotal: float
    shipping_cost: float
    discount: float
    tax: float
    total: float
    currency: str
    notes: str | None
    shipping_address: Dict[str, Any] | None
    tracking_number: str | None
    items: List[OrderItemOut]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    tracking_number: str | None = None
    notes: str | None = None


class OrderListOut(BaseModel):
    id: str
    order_number: str
    status: OrderStatus
    total: float
    currency: str
    item_count: int
    created_at: datetime

    model_config = {"from_attributes": True}
