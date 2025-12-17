"""Seed data script for Access Engine."""

import asyncio
from app.database import AsyncSessionLocal, engine, Base
from app.models import Location, Permission, Role, RolePermission, User


LOCATIONS = [
    ("US", "United States"),
    ("UK", "United Kingdom"),
    ("DE", "Germany"),
    ("FR", "France"),
    ("JP", "Japan"),
    ("AU", "Australia"),
    ("CA", "Canada"),
    ("BR", "Brazil"),
    ("IN", "India"),
    ("CN", "China"),
]

PERMISSIONS = [
    # Users
    ("users.read", "View Users", "Users", False),
    ("users.create", "Create Users", "Users", False),
    ("users.update", "Update Users", "Users", False),
    ("users.delete", "Delete Users", "Users", False),
    # Orders - Location aware
    ("orders.read", "View Orders", "Orders", True),
    ("orders.create", "Create Orders", "Orders", True),
    ("orders.update", "Update Orders", "Orders", True),
    ("orders.delete", "Delete Orders", "Orders", True),
    ("orders.approve", "Approve Orders", "Orders", True),
    # Products
    ("products.read", "View Products", "Products", False),
    ("products.create", "Create Products", "Products", False),
    ("products.update", "Update Products", "Products", False),
    ("products.delete", "Delete Products", "Products", False),
    # Reports - Location aware
    ("reports.view", "View Reports", "Reports", True),
    ("reports.export", "Export Reports", "Reports", True),
    ("reports.create", "Create Reports", "Reports", True),
    # Settings
    ("settings.read", "View Settings", "Settings", False),
    ("settings.update", "Update Settings", "Settings", False),
    # Admin
    ("admin.roles", "Manage Roles", "Admin", False),
    ("admin.permissions", "Manage Permissions", "Admin", False),
    ("admin.audit", "View Audit Logs", "Admin", False),
]

ROLES = [
    ("admin", "Administrator", "Full system access"),
    ("manager", "Manager", "Can manage orders and view reports"),
    ("analyst", "Analyst", "Can view and export reports"),
    ("operator", "Operator", "Can create and manage orders"),
    ("viewer", "Viewer", "Read-only access"),
]

USERS = [
    ("admin@example.com", "System Admin"),
    ("manager@example.com", "Regional Manager"),
    ("analyst@example.com", "Data Analyst"),
    ("operator@example.com", "Operations Staff"),
]


async def seed_database():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Create locations
        locations = {}
        for code, name in LOCATIONS:
            loc = Location(code=code, name=name)
            session.add(loc)
            locations[code] = loc
        await session.commit()
        for loc in locations.values():
            await session.refresh(loc)
        print(f"Created {len(locations)} locations")

        # Create permissions
        permissions = {}
        for code, name, category, is_location_aware in PERMISSIONS:
            perm = Permission(
                code=code,
                name=name,
                category=category,
                is_location_aware=is_location_aware,
                description=f"Permission to {name.lower()}",
            )
            session.add(perm)
            permissions[code] = perm
        await session.commit()
        for perm in permissions.values():
            await session.refresh(perm)
        print(f"Created {len(permissions)} permissions")

        # Create roles
        roles = {}
        for code, name, description in ROLES:
            role = Role(code=code, name=name, description=description)
            session.add(role)
            roles[code] = role
        await session.commit()
        for role in roles.values():
            await session.refresh(role)
        print(f"Created {len(roles)} roles")

        # Assign permissions to roles
        # Admin gets all
        for perm_code, perm in permissions.items():
            rp = RolePermission(role_id=roles["admin"].id, permission_id=perm.id)
            session.add(rp)

        # Manager gets orders, reports, products read
        manager_perms = ["orders.read", "orders.create", "orders.update", "orders.approve",
                         "reports.view", "reports.export", "products.read", "users.read"]
        for perm_code in manager_perms:
            rp = RolePermission(role_id=roles["manager"].id, permission_id=permissions[perm_code].id)
            session.add(rp)

        # Analyst gets reports
        analyst_perms = ["reports.view", "reports.export", "reports.create"]
        for perm_code in analyst_perms:
            rp = RolePermission(role_id=roles["analyst"].id, permission_id=permissions[perm_code].id)
            session.add(rp)

        # Operator gets orders
        operator_perms = ["orders.read", "orders.create", "orders.update", "products.read"]
        for perm_code in operator_perms:
            rp = RolePermission(role_id=roles["operator"].id, permission_id=permissions[perm_code].id)
            session.add(rp)

        # Viewer gets read permissions
        viewer_perms = ["users.read", "orders.read", "products.read", "reports.view"]
        for perm_code in viewer_perms:
            rp = RolePermission(role_id=roles["viewer"].id, permission_id=permissions[perm_code].id)
            session.add(rp)

        await session.commit()
        print("Assigned permissions to roles")

        # Create users
        for email, display_name in USERS:
            user = User(email=email, display_name=display_name)
            session.add(user)
        await session.commit()
        print(f"Created {len(USERS)} users")

        print("Seed complete!")


if __name__ == "__main__":
    asyncio.run(seed_database())
