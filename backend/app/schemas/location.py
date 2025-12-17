from pydantic import BaseModel
from datetime import datetime


class LocationBase(BaseModel):
    code: str
    name: str


class LocationCreate(LocationBase):
    pass


class LocationUpdate(BaseModel):
    code: str | None = None
    name: str | None = None


class LocationResponse(LocationBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
