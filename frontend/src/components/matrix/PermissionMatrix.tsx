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
      className={`p-2 bg-white border rounded-md cursor-grab shadow-sm ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div className="text-sm font-medium">{permission.name}</div>
      <div className="text-xs text-gray-500">{permission.code}</div>
      {permission.is_location_aware && (
        <Badge variant="info" className="mt-1">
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
    <div className="p-4 bg-gray-50 rounded-lg min-h-[200px]">
      <h3 className="font-semibold mb-2">{role.name}</h3>
      <p className="text-sm text-gray-500 mb-3">{role.code}</p>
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
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Permission Matrix</h1>

      <div className="grid grid-cols-12 gap-6">
        {/* Role Selection */}
        <div className="col-span-3">
          <h2 className="font-semibold mb-3">Select Roles to Compare</h2>
          <div className="bg-white rounded-lg shadow p-4 max-h-[400px] overflow-y-auto">
            {roles.map((role) => (
              <label
                key={role.id}
                className="flex items-center p-2 hover:bg-gray-50 cursor-pointer rounded"
              >
                <input
                  type="checkbox"
                  checked={selectedRoles.includes(role.id)}
                  onChange={() => toggleRoleSelection(role.id)}
                  className="rounded border-gray-300 mr-3"
                />
                <div>
                  <div className="font-medium">{role.name}</div>
                  <div className="text-xs text-gray-500">{role.code}</div>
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
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Available Permissions */}
              <div>
                <h2 className="font-semibold mb-3">Available Permissions</h2>
                <div className="flex gap-2 mb-3">
                  <SearchInput
                    placeholder="Search..."
                    value={permissionSearch}
                    onSearch={setPermissionSearch}
                  />
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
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
                <div className="bg-white rounded-lg shadow p-4 max-h-[500px] overflow-y-auto space-y-2">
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
                <h2 className="font-semibold mb-3">
                  Selected Roles ({selectedRoles.length})
                </h2>
                {selectedRoles.length === 0 ? (
                  <div className="bg-gray-100 rounded-lg p-8 text-center text-gray-500">
                    Select roles from the left panel to compare permissions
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
                            <p className="text-sm text-gray-400">
                              Drag permissions here
                            </p>
                          ) : (
                            rolePerms.map((permId) => {
                              const perm = permissions.find((p) => p.id === permId);
                              if (!perm) return null;
                              return (
                                <div
                                  key={permId}
                                  className="flex items-center justify-between p-2 bg-white rounded border"
                                >
                                  <div>
                                    <div className="text-sm font-medium">{perm.name}</div>
                                    <div className="text-xs text-gray-500">{perm.code}</div>
                                  </div>
                                  <button
                                    onClick={() => handleRemovePermission(roleId, permId)}
                                    className="text-red-500 hover:text-red-700 text-sm"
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
