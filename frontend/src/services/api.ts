import type {
  Location,
  Permission,
  Role,
  User,
  AuditLog,
  RoleCreate,
  RoleUpdate,
  RoleClone,
  PermissionCreate,
  PermissionUpdate,
  RolePermissionAssign,
} from '../types';

const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || 'Request failed');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  // Locations
  locations: {
    list: () => request<Location[]>('/locations'),
    get: (id: number) => request<Location>(`/locations/${id}`),
    create: (data: { code: string; name: string }) =>
      request<Location>('/locations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: { code?: string; name?: string }) =>
      request<Location>(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/locations/${id}`, { method: 'DELETE' }),
  },

  // Permissions
  permissions: {
    list: (params?: {
      search?: string;
      category?: string;
      is_active?: boolean;
      is_location_aware?: boolean;
      limit?: number;
      offset?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, String(value));
          }
        });
      }
      const query = searchParams.toString();
      return request<Permission[]>(`/permissions${query ? `?${query}` : ''}`);
    },
    categories: () => request<string[]>('/permissions/categories'),
    get: (id: number) => request<Permission>(`/permissions/${id}`),
    create: (data: PermissionCreate) =>
      request<Permission>('/permissions', { method: 'POST', body: JSON.stringify(data) }),
    bulkCreate: (permissions: PermissionCreate[]) =>
      request<Permission[]>('/permissions/bulk', {
        method: 'POST',
        body: JSON.stringify({ permissions }),
      }),
    update: (id: number, data: PermissionUpdate) =>
      request<Permission>(`/permissions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/permissions/${id}`, { method: 'DELETE' }),
  },

  // Roles
  roles: {
    list: (params?: {
      search?: string;
      is_active?: boolean;
      limit?: number;
      offset?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, String(value));
          }
        });
      }
      const query = searchParams.toString();
      return request<Role[]>(`/roles${query ? `?${query}` : ''}`);
    },
    get: (id: number) => request<Role>(`/roles/${id}`),
    create: (data: RoleCreate) =>
      request<Role>('/roles', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: RoleUpdate) =>
      request<Role>(`/roles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/roles/${id}`, { method: 'DELETE' }),
    clone: (id: number, data: RoleClone) =>
      request<Role>(`/roles/${id}/clone`, { method: 'POST', body: JSON.stringify(data) }),
    assignPermission: (roleId: number, data: RolePermissionAssign) =>
      request<{ message: string }>(`/roles/${roleId}/permissions`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    bulkAssignPermissions: (roleId: number, assignments: RolePermissionAssign[]) =>
      request<{ message: string }>(`/roles/${roleId}/permissions/bulk`, {
        method: 'POST',
        body: JSON.stringify({ assignments }),
      }),
    removePermission: (roleId: number, permissionId: number, locationId?: number | null) => {
      const params = locationId !== undefined && locationId !== null
        ? `?location_id=${locationId}`
        : '';
      return request<void>(`/roles/${roleId}/permissions/${permissionId}${params}`, {
        method: 'DELETE',
      });
    },
  },

  // Users
  users: {
    list: (params?: {
      search?: string;
      is_active?: boolean;
      limit?: number;
      offset?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, String(value));
          }
        });
      }
      const query = searchParams.toString();
      return request<User[]>(`/users${query ? `?${query}` : ''}`);
    },
    get: (id: number) => request<User>(`/users/${id}`),
    create: (data: { email: string; display_name?: string; external_id?: string }) =>
      request<User>('/users', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: { email?: string; display_name?: string; is_active?: boolean }) =>
      request<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/users/${id}`, { method: 'DELETE' }),
    assignRoles: (userId: number, roleIds: number[]) =>
      request<User>(`/users/${userId}/roles`, {
        method: 'PUT',
        body: JSON.stringify({ role_ids: roleIds }),
      }),
  },

  // Audit
  audit: {
    list: (params?: {
      entity_type?: string;
      entity_id?: number;
      action?: string;
      limit?: number;
      offset?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, String(value));
          }
        });
      }
      const query = searchParams.toString();
      return request<AuditLog[]>(`/audit${query ? `?${query}` : ''}`);
    },
  },
};
