from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from app.database import get_db
from app.models.permission import Permission
from app.schemas.permission import (
    PermissionCreate,
    PermissionUpdate,
    PermissionResponse,
    PermissionBulkCreate,
)
from app.services.audit_service import AuditService

router = APIRouter(prefix="/permissions", tags=["permissions"])


@router.get("", response_model=list[PermissionResponse])
async def list_permissions(
    search: str | None = Query(None),
    category: str | None = Query(None),
    is_active: bool | None = Query(None),
    is_location_aware: bool | None = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
):
    query = select(Permission)

    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(
                Permission.name.ilike(search_term),
                Permission.code.ilike(search_term),
                Permission.description.ilike(search_term),
            )
        )

    if category:
        query = query.where(Permission.category == category)

    if is_active is not None:
        query = query.where(Permission.is_active == is_active)

    if is_location_aware is not None:
        query = query.where(Permission.is_location_aware == is_location_aware)

    query = query.order_by(Permission.category, Permission.name).offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/categories", response_model=list[str])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Permission.category)
        .where(Permission.category.isnot(None))
        .distinct()
        .order_by(Permission.category)
    )
    return [r for r in result.scalars().all() if r]


@router.get("/{permission_id}", response_model=PermissionResponse)
async def get_permission(permission_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Permission).where(Permission.id == permission_id))
    permission = result.scalar_one_or_none()
    if not permission:
        raise HTTPException(status_code=404, detail="Permission not found")
    return permission


@router.post("", response_model=PermissionResponse, status_code=201)
async def create_permission(data: PermissionCreate, db: AsyncSession = Depends(get_db)):
    permission = Permission(**data.model_dump())
    db.add(permission)
    await db.commit()
    await db.refresh(permission)

    audit = AuditService(db)
    await audit.log("permission", permission.id, "create", {"data": data.model_dump()})

    return permission


@router.post("/bulk", response_model=list[PermissionResponse], status_code=201)
async def bulk_create_permissions(
    data: PermissionBulkCreate, db: AsyncSession = Depends(get_db)
):
    permissions = []
    audit = AuditService(db)

    for perm_data in data.permissions:
        permission = Permission(**perm_data.model_dump())
        db.add(permission)
        permissions.append(permission)

    await db.commit()

    for permission in permissions:
        await db.refresh(permission)
        await audit.log("permission", permission.id, "create", {"data": {"code": permission.code}})

    return permissions


@router.put("/{permission_id}", response_model=PermissionResponse)
async def update_permission(
    permission_id: int, data: PermissionUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Permission).where(Permission.id == permission_id))
    permission = result.scalar_one_or_none()
    if not permission:
        raise HTTPException(status_code=404, detail="Permission not found")

    old_data = {
        "name": permission.name,
        "code": permission.code,
        "category": permission.category,
        "is_active": permission.is_active,
    }

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(permission, field, value)

    await db.commit()
    await db.refresh(permission)

    audit = AuditService(db)
    await audit.log(
        "permission",
        permission.id,
        "update",
        {"before": old_data, "after": data.model_dump(exclude_unset=True)},
    )

    return permission


@router.delete("/{permission_id}", status_code=204)
async def delete_permission(permission_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Permission).where(Permission.id == permission_id))
    permission = result.scalar_one_or_none()
    if not permission:
        raise HTTPException(status_code=404, detail="Permission not found")

    audit = AuditService(db)
    await audit.log("permission", permission.id, "delete", {"code": permission.code})

    await db.delete(permission)
    await db.commit()
