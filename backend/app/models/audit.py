from sqlalchemy import Column, Integer, String, DateTime, func
from sqlalchemy.dialects.postgresql import JSONB
from app.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(50), nullable=False, index=True)
    entity_id = Column(Integer, nullable=False)
    action = Column(String(50), nullable=False)
    changes = Column(JSONB, nullable=True)
    performed_by = Column(String(255), nullable=True)
    created_at = Column(DateTime, server_default=func.now(), index=True)
