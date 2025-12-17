import { create } from 'zustand';
import type { Location, Permission, Role, User, AuditLog } from '../types';
import { api } from '../services/api';

interface AppState {
  // Data
  locations: Location[];
  permissions: Permission[];
  roles: Role[];
  users: User[];
  auditLogs: AuditLog[];
  categories: string[];

  // Selected items
  selectedRole: Role | null;
  selectedPermission: Permission | null;
  selectedUser: User | null;

  // UI State
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchLocations: () => Promise<void>;
  fetchPermissions: (params?: { search?: string; category?: string }) => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchRoles: (params?: { search?: string }) => Promise<void>;
  fetchRole: (id: number) => Promise<void>;
  fetchUsers: (params?: { search?: string }) => Promise<void>;
  fetchAuditLogs: (params?: { entity_type?: string; entity_id?: number }) => Promise<void>;

  setSelectedRole: (role: Role | null) => void;
  setSelectedPermission: (permission: Permission | null) => void;
  setSelectedUser: (user: User | null) => void;

  clearError: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  locations: [],
  permissions: [],
  roles: [],
  users: [],
  auditLogs: [],
  categories: [],
  selectedRole: null,
  selectedPermission: null,
  selectedUser: null,
  isLoading: false,
  error: null,

  // Actions
  fetchLocations: async () => {
    set({ isLoading: true, error: null });
    try {
      const locations = await api.locations.list();
      set({ locations, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchPermissions: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const permissions = await api.permissions.list(params);
      set({ permissions, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const categories = await api.permissions.categories();
      set({ categories });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  fetchRoles: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const roles = await api.roles.list(params);
      set({ roles, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchRole: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const role = await api.roles.get(id);
      set({ selectedRole: role, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchUsers: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const users = await api.users.list(params);
      set({ users, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  fetchAuditLogs: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const auditLogs = await api.audit.list(params);
      set({ auditLogs, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  setSelectedRole: (role) => set({ selectedRole: role }),
  setSelectedPermission: (permission) => set({ selectedPermission: permission }),
  setSelectedUser: (user) => set({ selectedUser: user }),

  clearError: () => set({ error: null }),
}));
