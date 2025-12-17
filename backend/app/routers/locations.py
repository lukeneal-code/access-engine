from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.location import Location
from app.schemas.location import LocationCreate, LocationUpdate, LocationResponse
from app.services.audit_service import AuditService

router = APIRouter(prefix="/locations", tags=["locations"])


@router.get("", response_model=list[LocationResponse])
async def list_locations(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Location).order_by(Location.name))
    return result.scalars().all()


@router.get("/{location_id}", response_model=LocationResponse)
async def get_location(location_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Location).where(Location.id == location_id))
    location = result.scalar_one_or_none()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return location


@router.post("", response_model=LocationResponse, status_code=201)
async def create_location(data: LocationCreate, db: AsyncSession = Depends(get_db)):
    location = Location(**data.model_dump())
    db.add(location)
    await db.commit()
    await db.refresh(location)

    audit = AuditService(db)
    await audit.log("location", location.id, "create", {"data": data.model_dump()})

    return location


@router.put("/{location_id}", response_model=LocationResponse)
async def update_location(
    location_id: int, data: LocationUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Location).where(Location.id == location_id))
    location = result.scalar_one_or_none()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")

    old_data = {"code": location.code, "name": location.name}

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(location, field, value)

    await db.commit()
    await db.refresh(location)

    audit = AuditService(db)
    await audit.log(
        "location",
        location.id,
        "update",
        {"before": old_data, "after": data.model_dump(exclude_unset=True)},
    )

    return location


@router.delete("/{location_id}", status_code=204)
async def delete_location(location_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Location).where(Location.id == location_id))
    location = result.scalar_one_or_none()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")

    audit = AuditService(db)
    await audit.log(
        "location",
        location.id,
        "delete",
        {"data": {"code": location.code, "name": location.name}},
    )

    await db.delete(location)
    await db.commit()
