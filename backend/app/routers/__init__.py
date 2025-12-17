from app.routers.locations import router as locations_router
from app.routers.permissions import router as permissions_router
from app.routers.roles import router as roles_router
from app.routers.users import router as users_router
from app.routers.audit import router as audit_router

__all__ = [
    "locations_router",
    "permissions_router",
    "roles_router",
    "users_router",
    "audit_router",
]
