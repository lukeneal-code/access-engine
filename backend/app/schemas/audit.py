from pydantic import BaseModel
from datetime import datetime
from typing import Any


class AuditLogResponse(BaseModel):
    id: int
    entity_type: str
    entity_id: int
    action: str
    changes: dict[str, Any] | None
    performed_by: str | None
    created_at: datetime

    class Config:
        from_attributes = True
