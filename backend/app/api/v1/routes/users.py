from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.address import Address
from app.schemas.user import UserOut, UserUpdate, AddressCreate, AddressOut

router = APIRouter()


@router.get("/me", response_model=UserOut)
async def get_profile(user: User = Depends(get_current_user)):
    return user


@router.put("/me", response_model=UserOut)
async def update_profile(
    body: UserUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(user, field, value)
    await db.flush()
    return user


@router.get("/me/addresses", response_model=List[AddressOut])
async def list_addresses(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Address).where(Address.user_id == user.id))
    return result.scalars().all()


@router.post("/me/addresses", response_model=AddressOut, status_code=status.HTTP_201_CREATED)
async def create_address(
    body: AddressCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if body.is_default:
        result = await db.execute(select(Address).where(Address.user_id == user.id, Address.is_default == True))
        for addr in result.scalars().all():
            addr.is_default = False

    address = Address(user_id=user.id, **body.model_dump())
    db.add(address)
    await db.flush()
    return address


@router.put("/me/addresses/{address_id}", response_model=AddressOut)
async def update_address(
    address_id: str,
    body: AddressCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Address).where(Address.id == address_id, Address.user_id == user.id))
    addr = result.scalar_one_or_none()
    if not addr:
        raise HTTPException(status_code=404, detail="Dirección no encontrada")

    if body.is_default:
        others = await db.execute(select(Address).where(Address.user_id == user.id, Address.is_default == True))
        for a in others.scalars().all():
            a.is_default = False

    for field, value in body.model_dump().items():
        setattr(addr, field, value)
    await db.flush()
    return addr


@router.delete("/me/addresses/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_address(
    address_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Address).where(Address.id == address_id, Address.user_id == user.id))
    addr = result.scalar_one_or_none()
    if not addr:
        raise HTTPException(status_code=404, detail="Dirección no encontrada")
    await db.delete(addr)
