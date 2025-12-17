from pydantic import BaseModel, EmailStr
from datetime import datetime
from app.schemas.role import RoleResponse


class UserBase(BaseModel):
    email: EmailStr
    display_name: str | None = None
    external_id: str | None = None


class UserCreate(UserBase):
    pass


class UserUpdate(BaseModel):
    email: EmailStr | None = None
    display_name: str | None = None
    external_id: str | None = None
    is_active: bool | None = None


class UserRoleResponse(BaseModel):
    id: int
    role: RoleResponse
    created_at: datetime

    class Config:
        from_attributes = True


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    roles: list[UserRoleResponse] = []

    class Config:
        from_attributes = True


class UserRoleAssign(BaseModel):
    role_ids: list[int]
