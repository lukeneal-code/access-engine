from pydantic import BaseModel
from datetime import datetime
from app.schemas.permission import PermissionResponse
from app.schemas.location import LocationResponse


class RoleBase(BaseModel):
    name: str
    code: str
    description: str | None = None


class RoleCreate(RoleBase):
    pass


class RoleUpdate(BaseModel):
    name: str | None = None
    code: str | None = None
    description: str | None = None
    is_active: bool | None = None


class RoleResponse(RoleBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RolePermissionResponse(BaseModel):
    id: int
    permission: PermissionResponse
    location: LocationResponse | None
    created_at: datetime

    class Config:
        from_attributes = True


class RoleDetailResponse(RoleResponse):
    permissions: list[RolePermissionResponse]

    class Config:
        from_attributes = True


class RolePermissionAssign(BaseModel):
    permission_id: int
    location_id: int | None = None


class RoleBulkPermissionAssign(BaseModel):
    assignments: list[RolePermissionAssign]


class RoleClone(BaseModel):
    new_name: str
    new_code: str
    new_description: str | None = None
