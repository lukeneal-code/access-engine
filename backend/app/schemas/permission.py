from pydantic import BaseModel
from datetime import datetime


class PermissionBase(BaseModel):
    name: str
    code: str
    description: str | None = None
    category: str | None = None
    is_location_aware: bool = False


class PermissionCreate(PermissionBase):
    pass


class PermissionUpdate(BaseModel):
    name: str | None = None
    code: str | None = None
    description: str | None = None
    category: str | None = None
    is_location_aware: bool | None = None
    is_active: bool | None = None


class PermissionResponse(PermissionBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class PermissionBulkCreate(BaseModel):
    permissions: list[PermissionCreate]
