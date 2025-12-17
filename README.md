# Access Engine - IAM RBAC Management Tool

A comprehensive Identity and Access Management (IAM) role-based access control (RBAC) management tool for microservices architectures with location-based permissions.

## Features

- **Role Management**: Create, modify, clone, and delete roles
- **Permission Management**: Granular permission assignment with location-based options
- **Location-Based Permissions**: Support for country-based business locations
- **Visual Permission Matrix**: Compare and manage permissions across roles
- **Drag-and-Drop**: Intuitive permission assignment interface
- **Audit Trail**: Complete logging of all changes
- **Bulk Operations**: Import and batch assign permissions

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Python 3.12 + FastAPI + SQLAlchemy (async)
- **Database**: PostgreSQL 16
- **State Management**: Zustand
- **Drag-and-Drop**: @dnd-kit

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ (for local development)
- Python 3.12+ (for local development)

### Run with Docker Compose

```bash
# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Seed Initial Data

After starting the services, seed the database with sample data:

```bash
docker-compose exec backend python -m app.seed
```

### Local Development

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start PostgreSQL (via Docker or local install)
docker run -d --name postgres -e POSTGRES_DB=access_engine -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16

# Run the backend
uvicorn app.main:app --reload
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Roles
- `GET /api/roles` - List all roles
- `GET /api/roles/{id}` - Get role with permissions
- `POST /api/roles` - Create role
- `PUT /api/roles/{id}` - Update role
- `DELETE /api/roles/{id}` - Delete role
- `POST /api/roles/{id}/clone` - Clone role
- `POST /api/roles/{id}/permissions` - Assign permission
- `POST /api/roles/{id}/permissions/bulk` - Bulk assign permissions
- `DELETE /api/roles/{id}/permissions/{permission_id}` - Remove permission

### Permissions
- `GET /api/permissions` - List permissions (with search/filter)
- `GET /api/permissions/categories` - List categories
- `POST /api/permissions` - Create permission
- `POST /api/permissions/bulk` - Bulk create permissions
- `PUT /api/permissions/{id}` - Update permission
- `DELETE /api/permissions/{id}` - Delete permission

### Locations
- `GET /api/locations` - List all locations
- `POST /api/locations` - Create location
- `PUT /api/locations/{id}` - Update location
- `DELETE /api/locations/{id}` - Delete location

### Users
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/{id}` - Update user
- `PUT /api/users/{id}/roles` - Assign roles to user
- `DELETE /api/users/{id}` - Delete user

### Audit
- `GET /api/audit` - List audit logs (with filters)

## Database Schema

### Core Tables
- `locations` - Business locations (countries)
- `permissions` - Permission definitions
- `roles` - Role definitions
- `role_permissions` - M:N relationship with optional location scope
- `users` - User accounts
- `user_roles` - M:N user-role assignments
- `audit_logs` - All changes tracked

### Location-Based Permissions
- Permissions can be marked as `is_location_aware`
- When assigning location-aware permissions to roles, you can specify a location
- `NULL` location_id means the permission applies globally

## Project Structure

```
access-engine/
├── backend/
│   ├── app/
│   │   ├── models/      # SQLAlchemy models
│   │   ├── schemas/     # Pydantic schemas
│   │   ├── routers/     # API endpoints
│   │   ├── services/    # Business logic
│   │   ├── main.py      # FastAPI app
│   │   └── seed.py      # Seed data script
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API client
│   │   ├── store/       # Zustand stores
│   │   └── types/       # TypeScript types
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## License

MIT
