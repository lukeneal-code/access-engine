from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.models.user import User, UserRole
from app.models.role import Role
from app.schemas.user import UserCreate, UserUpdate, UserResponse, UserRoleAssign
from app.services.audit_service import AuditService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserResponse])
async def list_users(
    search: str | None = Query(None),
    is_active: bool | None = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
):
    query = select(User).options(
        selectinload(User.roles).selectinload(UserRole.role)
    )

    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(
                User.email.ilike(search_term),
                User.display_name.ilike(search_term),
            )
        )

    if is_active is not None:
        query = query.where(User.is_active == is_active)

    query = query.order_by(User.email).offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User)
        .where(User.id == user_id)
        .options(selectinload(User.roles).selectinload(UserRole.role))
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("", response_model=UserResponse, status_code=201)
async def create_user(data: UserCreate, db: AsyncSession = Depends(get_db)):
    user = User(**data.model_dump())
    db.add(user)
    await db.commit()
    await db.refresh(user)

    audit = AuditService(db)
    await audit.log("user", user.id, "create", {"email": user.email})

    return user


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int, data: UserUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    old_data = {
        "email": user.email,
        "display_name": user.display_name,
        "is_active": user.is_active,
    }

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(user, field, value)

    await db.commit()

    result = await db.execute(
        select(User)
        .where(User.id == user_id)
        .options(selectinload(User.roles).selectinload(UserRole.role))
    )
    user = result.scalar_one()

    audit = AuditService(db)
    await audit.log(
        "user",
        user.id,
        "update",
        {"before": old_data, "after": data.model_dump(exclude_unset=True)},
    )

    return user


@router.delete("/{user_id}", status_code=204)
async def delete_user(user_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    audit = AuditService(db)
    await audit.log("user", user.id, "delete", {"email": user.email})

    await db.delete(user)
    await db.commit()


@router.put("/{user_id}/roles", response_model=UserResponse)
async def assign_roles(
    user_id: int, data: UserRoleAssign, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await db.execute(
        select(UserRole).where(UserRole.user_id == user_id)
    )

    result = await db.execute(
        select(UserRole).where(UserRole.user_id == user_id)
    )
    existing_roles = result.scalars().all()
    for ur in existing_roles:
        await db.delete(ur)

    for role_id in data.role_ids:
        result = await db.execute(select(Role).where(Role.id == role_id))
        role = result.scalar_one_or_none()
        if not role:
            raise HTTPException(status_code=404, detail=f"Role {role_id} not found")

        ur = UserRole(user_id=user_id, role_id=role_id)
        db.add(ur)

    await db.commit()

    result = await db.execute(
        select(User)
        .where(User.id == user_id)
        .options(selectinload(User.roles).selectinload(UserRole.role))
    )
    user = result.scalar_one()

    audit = AuditService(db)
    await audit.log(
        "user",
        user.id,
        "assign_roles",
        {"role_ids": data.role_ids},
    )

    return user
