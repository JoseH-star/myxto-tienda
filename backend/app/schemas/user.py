from pydantic import BaseModel, EmailStr
from datetime import datetime
from app.models.user import UserRole


class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    phone: str | None = None


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    phone: str | None = None
    avatar_url: str | None = None


class UserOut(UserBase):
    id: str
    role: UserRole
    is_active: bool
    is_verified: bool
    avatar_url: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class AddressCreate(BaseModel):
    label: str = "Casa"
    first_name: str
    last_name: str
    phone: str | None = None
    address_line1: str
    address_line2: str | None = None
    city: str
    state: str
    country: str = "Colombia"
    postal_code: str | None = None
    is_default: bool = False


class AddressOut(AddressCreate):
    id: str
    user_id: str
    created_at: datetime

    model_config = {"from_attributes": True}
