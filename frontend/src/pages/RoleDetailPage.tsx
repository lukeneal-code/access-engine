import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';
import { useStore } from '../store';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { SearchInput } from '../components/common/SearchInput';
import type { Permission, Location, RoleClone, RolePermissionAssign } from '../types';

export default function RoleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { selectedRole, fetchRole, locations, fetchLocations, isLoading } = useStore();

  const [isCloneOpen, setIsCloneOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [cloneData, setCloneData] = useState<RoleClone>({
    new_name: '',
    new_code: '',
    new_description: '',
  });
  const [cloneError, setCloneError] = useState('');

  const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([]);
  const [permissionSearch, setPermissionSearch] = useState('');
  const [selectedPermission, setSelectedPermission] = useState<number | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      fetchRole(parseInt(id));
      fetchLocations();
    }
  }, [id, fetchRole, fetchLocations]);

  useEffect(() => {
    const loadPermissions = async () => {
      const perms = await api.permissions.list({ search: permissionSearch, limit: 50 });
      setAvailablePermissions(perms);
    };
    if (isAssignOpen) {
      loadPermissions();
    }
  }, [isAssignOpen, permissionSearch]);

  const handleClone = async () => {
    try {
      setCloneError('');
      const newRole = await api.roles.clone(parseInt(id!), cloneData);
      setIsCloneOpen(false);
      navigate(`/roles/${newRole.id}`);
    } catch (e) {
      setCloneError((e as Error).message);
    }
  };

  const handleAssignPermission = async () => {
    if (!selectedPermission) return;
    try {
      await api.roles.assignPermission(parseInt(id!), {
        permission_id: selectedPermission,
        location_id: selectedLocation,
      });
      fetchRole(parseInt(id!));
      setIsAssignOpen(false);
      setSelectedPermission(null);
      setSelectedLocation(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemovePermission = async (permissionId: number, locationId: number | null) => {
    try {
      await api.roles.removePermission(parseInt(id!), permissionId, locationId);
      fetchRole(parseInt(id!));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this role?')) return;
    try {
      await api.roles.delete(parseInt(id!));
      navigate('/roles');
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading || !selectedRole) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block w-12 h-12 rounded-full bg-neu-bg shadow-neu-pressed animate-pulse" />
          <p className="text-gray-500 mt-4">Loading role...</p>
        </div>
      </div>
    );
  }

  const groupedPermissions = selectedRole.permissions?.reduce((acc, rp) => {
    const category = rp.permission.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(rp);
    return acc;
  }, {} as Record<string, typeof selectedRole.permissions>);

  return (
    <div>
      <button
        onClick={() => navigate('/roles')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 px-4 py-2 rounded-neu-full bg-neu-bg shadow-neu-sm hover:shadow-neu-flat active:shadow-neu-sm-pressed transition-all"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to Roles
      </button>

      {/* Role Header Card */}
      <div className="rounded-neu-sm bg-neu-bg shadow-neu-flat p-8 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-700">{selectedRole.name}</h1>
            <p className="text-gray-500 mt-1">Code: <span className="font-mono">{selectedRole.code}</span></p>
            {selectedRole.description && (
              <p className="text-gray-600 mt-3">{selectedRole.description}</p>
            )}
            <div className="mt-4">
              <Badge variant={selectedRole.is_active ? 'success' : 'danger'}>
                {selectedRole.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setIsCloneOpen(true)}>
              <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
              Clone
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              <TrashIcon className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Permissions Card */}
      <div className="rounded-neu-sm bg-neu-bg shadow-neu-flat p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-700">Permissions</h2>
          <Button size="sm" onClick={() => setIsAssignOpen(true)}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Assign Permission
          </Button>
        </div>

        {!selectedRole.permissions?.length ? (
          <div className="rounded-neu-sm bg-neu-bg shadow-neu-pressed p-8 text-center">
            <p className="text-gray-500">No permissions assigned to this role</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedPermissions || {}).map(([category, perms]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  {category}
                </h3>
                <div className="space-y-2">
                  {perms?.map((rp) => (
                    <div
                      key={rp.id}
                      className="flex items-center justify-between p-4 rounded-neu-sm bg-neu-bg shadow-neu-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div>
                          <span className="font-medium text-gray-700">{rp.permission.name}</span>
                          <span className="text-gray-500 text-sm ml-2 font-mono">
                            ({rp.permission.code})
                          </span>
                        </div>
                        {rp.location && (
                          <Badge variant="info">
                            {rp.location.name}
                          </Badge>
                        )}
                        {!rp.location && rp.permission.is_location_aware && (
                          <Badge variant="default">
                            Global
                          </Badge>
                        )}
                      </div>
                      <button
                        onClick={() =>
                          handleRemovePermission(rp.permission.id, rp.location?.id || null)
                        }
                        className="w-8 h-8 rounded-full bg-neu-bg shadow-neu-sm hover:shadow-neu-flat active:shadow-neu-sm-pressed flex items-center justify-center text-gray-500 hover:text-red-500 transition-all"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clone Modal */}
      <Modal isOpen={isCloneOpen} onClose={() => setIsCloneOpen(false)} title="Clone Role">
        <div className="space-y-4">
          <Input
            label="New Name"
            value={cloneData.new_name}
            onChange={(e) => setCloneData({ ...cloneData, new_name: e.target.value })}
            placeholder="Cloned Role Name"
          />
          <Input
            label="New Code"
            value={cloneData.new_code}
            onChange={(e) => setCloneData({ ...cloneData, new_code: e.target.value })}
            placeholder="cloned_role_code"
          />
          <Input
            label="Description (optional)"
            value={cloneData.new_description || ''}
            onChange={(e) => setCloneData({ ...cloneData, new_description: e.target.value })}
          />
          {cloneError && <p className="text-sm text-red-500">{cloneError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsCloneOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleClone}>Clone Role</Button>
          </div>
        </div>
      </Modal>

      {/* Assign Permission Modal */}
      <Modal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title="Assign Permission"
        size="lg"
      >
        <div className="space-y-4">
          <SearchInput
            placeholder="Search permissions..."
            value={permissionSearch}
            onSearch={setPermissionSearch}
          />

          <div className="max-h-64 overflow-y-auto rounded-neu-sm bg-neu-bg shadow-neu-pressed">
            {availablePermissions.map((perm) => (
              <div
                key={perm.id}
                onClick={() => setSelectedPermission(perm.id)}
                className={`
                  p-4 cursor-pointer transition-colors
                  border-b border-neu-bg-dark/10 last:border-b-0
                  ${selectedPermission === perm.id
                    ? 'bg-indigo-500/10'
                    : 'hover:bg-neu-bg-dark/10'
                  }
                `}
              >
                <div className="font-medium text-gray-700">{perm.name}</div>
                <div className="text-sm text-gray-500 font-mono">{perm.code}</div>
                {perm.is_location_aware && (
                  <Badge variant="info" className="mt-2">
                    Location-aware
                  </Badge>
                )}
              </div>
            ))}
          </div>

          {selectedPermission &&
            availablePermissions.find((p) => p.id === selectedPermission)?.is_location_aware && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (optional - leave empty for global)
                </label>
                <select
                  className="
                    block w-full px-4 py-3 rounded-neu-sm bg-neu-bg text-gray-700
                    shadow-neu-pressed border-none outline-none
                    focus:shadow-[inset_4px_4px_8px_#b8bec7,inset_-4px_-4px_8px_#ffffff,0_0_0_3px_rgba(99,102,241,0.2)]
                    transition-shadow duration-200
                  "
                  value={selectedLocation || ''}
                  onChange={(e) =>
                    setSelectedLocation(e.target.value ? parseInt(e.target.value) : null)
                  }
                >
                  <option value="">Global (all locations)</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.code})
                    </option>
                  ))}
                </select>
              </div>
            )}

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignPermission} disabled={!selectedPermission}>
              Assign
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
