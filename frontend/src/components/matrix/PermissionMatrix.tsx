import { useEffect, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
} from '@dnd-kit/core';
import { useStore } from '../../store';
import { api } from '../../services/api';
import { Badge } from '../common/Badge';
import { SearchInput } from '../common/SearchInput';
import type { Permission, Role, Location } from '../../types';

interface DraggablePermissionProps {
  permission: Permission;
  isDragging?: boolean;
}

function DraggablePermission({ permission, isDragging }: DraggablePermissionProps) {
  return (
    <div
      className={`
        p-3 rounded-neu-sm bg-neu-bg shadow-neu-sm cursor-grab
        transition-all duration-200
        ${isDragging ? 'opacity-50 shadow-neu-flat scale-105' : 'hover:shadow-neu-flat'}
      `}
    >
      <div className="text-sm font-medium text-gray-700">{permission.name}</div>
      <div className="text-xs text-gray-500 font-mono">{permission.code}</div>
      {permission.is_location_aware && (
        <Badge variant="info" className="mt-2">
          Location-aware
        </Badge>
      )}
    </div>
  );
}

interface DroppableRoleProps {
  role: Role;
  onDrop: (permissionId: number, roleId: number) => void;
  children: React.ReactNode;
}

function DroppableRole({ role, children }: DroppableRoleProps) {
  return (
    <div className="p-5 rounded-neu-sm bg-neu-bg shadow-neu-pressed min-h-[200px]">
      <h3 className="font-semibold text-gray-700 mb-1">{role.name}</h3>
      <p className="text-sm text-gray-500 font-mono mb-4">{role.code}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

export default function PermissionMatrix() {
  const { roles, permissions, locations, fetchRoles, fetchPermissions, fetchLocations } = useStore();
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
  const [permissionSearch, setPermissionSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activePermission, setActivePermission] = useState<Permission | null>(null);
  const [rolePermissions, setRolePermissions] = useState<Record<number, number[]>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
    fetchLocations();
  }, [fetchRoles, fetchPermissions, fetchLocations]);

  useEffect(() => {
    const loadRolePermissions = async () => {
      const permMap: Record<number, number[]> = {};
      for (const roleId of selectedRoles) {
        const role = await api.roles.get(roleId);
        permMap[roleId] = role.permissions?.map((rp) => rp.permission.id) || [];
      }
      setRolePermissions(permMap);
    };
    if (selectedRoles.length > 0) {
      loadRolePermissions();
    }
  }, [selectedRoles]);

  const filteredPermissions = permissions.filter((p) => {
    if (permissionSearch) {
      const search = permissionSearch.toLowerCase();
      if (
        !p.name.toLowerCase().includes(search) &&
        !p.code.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    if (categoryFilter && p.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  const categories = [...new Set(permissions.map((p) => p.category).filter(Boolean))];

  const handleDragStart = (event: DragStartEvent) => {
    const permission = permissions.find((p) => p.id === event.active.id);
    setActivePermission(permission || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActivePermission(null);

    if (!over) return;

    const permissionId = active.id as number;
    const roleId = over.id as number;

    if (!selectedRoles.includes(roleId)) return;

    try {
      await api.roles.assignPermission(roleId, { permission_id: permissionId });
      setRolePermissions((prev) => ({
        ...prev,
        [roleId]: [...(prev[roleId] || []), permissionId],
      }));
    } catch (e) {
      console.error('Failed to assign permission:', e);
    }
  };

  const handleRemovePermission = async (roleId: number, permissionId: number) => {
    try {
      await api.roles.removePermission(roleId, permissionId);
      setRolePermissions((prev) => ({
        ...prev,
        [roleId]: (prev[roleId] || []).filter((id) => id !== permissionId),
      }));
    } catch (e) {
      console.error('Failed to remove permission:', e);
    }
  };

  const toggleRoleSelection = (roleId: number) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-700">Permission Matrix</h1>
        <p className="text-gray-500 mt-1">Compare and manage permissions across roles</p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Role Selection */}
        <div className="col-span-3">
          <h2 className="font-semibold text-gray-700 mb-3">Select Roles to Compare</h2>
          <div className="rounded-neu-sm bg-neu-bg shadow-neu-flat p-4 max-h-[400px] overflow-y-auto">
            {roles.map((role) => (
              <label
                key={role.id}
                className={`
                  flex items-center p-3 rounded-neu-sm cursor-pointer mb-2 last:mb-0
                  transition-all duration-200
                  ${selectedRoles.includes(role.id)
                    ? 'bg-neu-bg shadow-neu-sm-pressed'
                    : 'bg-neu-bg shadow-neu-sm hover:shadow-neu-flat'
                  }
                `}
              >
                <input
                  type="checkbox"
                  checked={selectedRoles.includes(role.id)}
                  onChange={() => toggleRoleSelection(role.id)}
                  className="w-5 h-5 rounded-md border-none bg-neu-bg shadow-neu-sm-pressed accent-indigo-500 mr-3"
                />
                <div>
                  <div className="font-medium text-gray-700">{role.name}</div>
                  <div className="text-xs text-gray-500 font-mono">{role.code}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Main Matrix Area */}
        <div className="col-span-9">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-2 gap-6 mb-6">
              {/* Available Permissions */}
              <div>
                <h2 className="font-semibold text-gray-700 mb-3">Available Permissions</h2>
                <div className="flex gap-3 mb-4">
                  <div className="flex-1">
                    <SearchInput
                      placeholder="Search..."
                      value={permissionSearch}
                      onSearch={setPermissionSearch}
                    />
                  </div>
                  <select
                    className="
                      px-4 py-3 rounded-neu-sm bg-neu-bg text-gray-700
                      shadow-neu-pressed border-none outline-none text-sm
                      focus:shadow-[inset_4px_4px_8px_#b8bec7,inset_-4px_-4px_8px_#ffffff,0_0_0_3px_rgba(99,102,241,0.2)]
                      transition-shadow duration-200
                    "
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat!}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-neu-sm bg-neu-bg shadow-neu-flat p-4 max-h-[500px] overflow-y-auto space-y-2">
                  {filteredPermissions.map((permission) => (
                    <div
                      key={permission.id}
                      draggable
                      onDragStart={() => setActivePermission(permission)}
                    >
                      <DraggablePermission permission={permission} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Roles */}
              <div>
                <h2 className="font-semibold text-gray-700 mb-3">
                  Selected Roles ({selectedRoles.length})
                </h2>
                {selectedRoles.length === 0 ? (
                  <div className="rounded-neu-sm bg-neu-bg shadow-neu-pressed p-8 text-center min-h-[200px] flex items-center justify-center">
                    <div>
                      <div className="w-16 h-16 rounded-full bg-neu-bg shadow-neu-sm mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-gray-500">Select roles from the left panel to compare permissions</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto">
                    {selectedRoles.map((roleId) => {
                      const role = roles.find((r) => r.id === roleId);
                      if (!role) return null;
                      const rolePerms = rolePermissions[roleId] || [];

                      return (
                        <DroppableRole
                          key={roleId}
                          role={role}
                          onDrop={(permId) =>
                            handleDragEnd({
                              active: { id: permId },
                              over: { id: roleId },
                            } as DragEndEvent)
                          }
                        >
                          {rolePerms.length === 0 ? (
                            <p className="text-sm text-gray-500 py-4 text-center">
                              Drag permissions here
                            </p>
                          ) : (
                            rolePerms.map((permId) => {
                              const perm = permissions.find((p) => p.id === permId);
                              if (!perm) return null;
                              return (
                                <div
                                  key={permId}
                                  className="flex items-center justify-between p-3 rounded-neu-sm bg-neu-bg shadow-neu-sm"
                                >
                                  <div>
                                    <div className="text-sm font-medium text-gray-700">{perm.name}</div>
                                    <div className="text-xs text-gray-500 font-mono">{perm.code}</div>
                                  </div>
                                  <button
                                    onClick={() => handleRemovePermission(roleId, permId)}
                                    className="px-3 py-1 rounded-neu-full bg-neu-bg shadow-neu-sm hover:shadow-neu-flat active:shadow-neu-sm-pressed text-xs font-medium text-red-500 transition-all"
                                  >
                                    Remove
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </DroppableRole>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <DragOverlay>
              {activePermission && (
                <DraggablePermission permission={activePermission} isDragging />
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  );
}
