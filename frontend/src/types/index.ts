export interface Location {
  id: number;
  code: string;
  name: string;
  created_at: string;
}

export interface Permission {
  id: number;
  name: string;
  code: string;
  description: string | null;
  category: string | null;
  is_location_aware: boolean;
  is_active: boolean;
  created_at: string;
}

export interface RolePermission {
  id: number;
  permission: Permission;
  location: Location | null;
  created_at: string;
}

export interface Role {
  id: number;
  name: string;
  code: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  permissions?: RolePermission[];
}

export interface UserRole {
  id: number;
  role: Role;
  created_at: string;
}

export interface User {
  id: number;
  email: string;
  display_name: string | null;
  external_id: string | null;
  is_active: boolean;
  created_at: string;
  roles: UserRole[];
}

export interface AuditLog {
  id: number;
  entity_type: string;
  entity_id: number;
  action: string;
  changes: Record<string, unknown> | null;
  performed_by: string | null;
  created_at: string;
}

export interface RoleCreate {
  name: string;
  code: string;
  description?: string;
}

export interface RoleUpdate {
  name?: string;
  code?: string;
  description?: string;
  is_active?: boolean;
}

export interface RoleClone {
  new_name: string;
  new_code: string;
  new_description?: string;
}

export interface PermissionCreate {
  name: string;
  code: string;
  description?: string;
  category?: string;
  is_location_aware?: boolean;
}

export interface PermissionUpdate {
  name?: string;
  code?: string;
  description?: string;
  category?: string;
  is_location_aware?: boolean;
  is_active?: boolean;
}

export interface RolePermissionAssign {
  permission_id: number;
  location_id?: number | null;
}
