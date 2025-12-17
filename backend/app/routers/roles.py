from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.role import Role, RolePermission
from app.models.permission import Permission
from app.models.location import Location
from app.schemas.role import (
    RoleCreate,
    RoleUpdate,
    RoleResponse,
    RoleDetailResponse,
    RolePermissionAssign,
    RoleClone,
    RoleBulkPermissionAssign,
)
from app.services.audit_service import AuditService

router = APIRouter(prefix="/roles", tags=["roles"])


@router.get("", response_model=list[RoleResponse])
async def list_roles(
    search: str | None = Query(None),
    is_active: bool | None = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
):
    query = select(Role)

    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(
                Role.name.ilike(search_term),
                Role.code.ilike(search_term),
                Role.description.ilike(search_term),
            )
        )

    if is_active is not None:
        query = query.where(Role.is_active == is_active)

    query = query.order_by(Role.name).offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{role_id}", response_model=RoleDetailResponse)
async def get_role(role_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Role)
        .where(Role.id == role_id)
        .options(
            selectinload(Role.permissions)
            .selectinload(RolePermission.permission),
            selectinload(Role.permissions)
            .selectinload(RolePermission.location),
        )
    )
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    return role


@router.post("", response_model=RoleResponse, status_code=201)
async def create_role(data: RoleCreate, db: AsyncSession = Depends(get_db)):
    role = Role(**data.model_dump())
    db.add(role)
    await db.commit()
    await db.refresh(role)

    audit = AuditService(db)
    await audit.log("role", role.id, "create", {"data": data.model_dump()})

    return role


@router.put("/{role_id}", response_model=RoleResponse)
async def update_role(
    role_id: int, data: RoleUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Role).where(Role.id == role_id))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")

    old_data = {
        "name": role.name,
        "code": role.code,
        "description": role.description,
        "is_active": role.is_active,
    }

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(role, field, value)

    await db.commit()
    await db.refresh(role)

    audit = AuditService(db)
    await audit.log(
        "role",
        role.id,
        "update",
        {"before": old_data, "after": data.model_dump(exclude_unset=True)},
    )

    return role


@router.delete("/{role_id}", status_code=204)
async def delete_role(role_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Role).where(Role.id == role_id))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")

    audit = AuditService(db)
    await audit.log("role", role.id, "delete", {"code": role.code, "name": role.name})

    await db.delete(role)
    await db.commit()


@router.post("/{role_id}/clone", response_model=RoleDetailResponse, status_code=201)
async def clone_role(role_id: int, data: RoleClone, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Role)
        .where(Role.id == role_id)
        .options(selectinload(Role.permissions))
    )
    original = result.scalar_one_or_none()
    if not original:
        raise HTTPException(status_code=404, detail="Role not found")

    new_role = Role(
        name=data.new_name,
        code=data.new_code,
        description=data.new_description or original.description,
    )
    db.add(new_role)
    await db.flush()

    for rp in original.permissions:
        new_rp = RolePermission(
            role_id=new_role.id,
            permission_id=rp.permission_id,
            location_id=rp.location_id,
        )
        db.add(new_rp)

    await db.commit()

    result = await db.execute(
        select(Role)
        .where(Role.id == new_role.id)
        .options(
            selectinload(Role.permissions).selectinload(RolePermission.permission),
            selectinload(Role.permissions).selectinload(RolePermission.location),
        )
    )
    new_role = result.scalar_one()

    audit = AuditService(db)
    await audit.log(
        "role",
        new_role.id,
        "clone",
        {"cloned_from": role_id, "data": data.model_dump()},
    )

    return new_role


@router.post("/{role_id}/permissions", status_code=201)
async def assign_permission(
    role_id: int, data: RolePermissionAssign, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Role).where(Role.id == role_id))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")

    result = await db.execute(
        select(Permission).where(Permission.id == data.permission_id)
    )
    permission = result.scalar_one_or_none()
    if not permission:
        raise HTTPException(status_code=404, detail="Permission not found")

    if data.location_id:
        result = await db.execute(
            select(Location).where(Location.id == data.location_id)
        )
        location = result.scalar_one_or_none()
        if not location:
            raise HTTPException(status_code=404, detail="Location not found")

    existing = await db.execute(
        select(RolePermission).where(
            RolePermission.role_id == role_id,
            RolePermission.permission_id == data.permission_id,
            RolePermission.location_id == data.location_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Permission already assigned")

    rp = RolePermission(
        role_id=role_id,
        permission_id=data.permission_id,
        location_id=data.location_id,
    )
    db.add(rp)
    await db.commit()

    audit = AuditService(db)
    await audit.log(
        "role_permission",
        rp.id,
        "assign",
        {
            "role_id": role_id,
            "permission_id": data.permission_id,
            "location_id": data.location_id,
        },
    )

    return {"message": "Permission assigned"}


@router.post("/{role_id}/permissions/bulk", status_code=201)
async def bulk_assign_permissions(
    role_id: int, data: RoleBulkPermissionAssign, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Role).where(Role.id == role_id))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")

    audit = AuditService(db)
    assigned = []

    for assignment in data.assignments:
        existing = await db.execute(
            select(RolePermission).where(
                RolePermission.role_id == role_id,
                RolePermission.permission_id == assignment.permission_id,
                RolePermission.location_id == assignment.location_id,
            )
        )
        if existing.scalar_one_or_none():
            continue

        rp = RolePermission(
            role_id=role_id,
            permission_id=assignment.permission_id,
            location_id=assignment.location_id,
        )
        db.add(rp)
        assigned.append(assignment)

    await db.commit()

    await audit.log(
        "role",
        role_id,
        "bulk_assign",
        {"assignments": [a.model_dump() for a in assigned]},
    )

    return {"message": f"Assigned {len(assigned)} permissions"}


@router.delete("/{role_id}/permissions/{permission_id}", status_code=204)
async def remove_permission(
    role_id: int,
    permission_id: int,
    location_id: int | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(RolePermission).where(
            RolePermission.role_id == role_id,
            RolePermission.permission_id == permission_id,
            RolePermission.location_id == location_id,
        )
    )
    rp = result.scalar_one_or_none()
    if not rp:
        raise HTTPException(status_code=404, detail="Role permission not found")

    audit = AuditService(db)
    await audit.log(
        "role_permission",
        rp.id,
        "remove",
        {
            "role_id": role_id,
            "permission_id": permission_id,
            "location_id": location_id,
        },
    )

    await db.delete(rp)
    await db.commit()
