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
    return <div className="p-6 text-center text-gray-500">Loading...</div>;
  }

  const groupedPermissions = selectedRole.permissions?.reduce((acc, rp) => {
    const category = rp.permission.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(rp);
    return acc;
  }, {} as Record<string, typeof selectedRole.permissions>);

  return (
    <div className="p-6">
      <button
        onClick={() => navigate('/roles')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeftIcon className="w-4 h-4 mr-2" />
        Back to Roles
      </button>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{selectedRole.name}</h1>
            <p className="text-gray-500 mt-1">Code: {selectedRole.code}</p>
            {selectedRole.description && (
              <p className="text-gray-600 mt-2">{selectedRole.description}</p>
            )}
          </div>
          <div className="flex gap-2">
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
        <div className="mt-4">
          <Badge variant={selectedRole.is_active ? 'success' : 'danger'}>
            {selectedRole.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Permissions</h2>
          <Button size="sm" onClick={() => setIsAssignOpen(true)}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Assign Permission
          </Button>
        </div>

        {!selectedRole.permissions?.length ? (
          <p className="text-gray-500">No permissions assigned</p>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedPermissions || {}).map(([category, perms]) => (
              <div key={category}>
                <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">
                  {category}
                </h3>
                <div className="space-y-2">
                  {perms?.map((rp) => (
                    <div
                      key={rp.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div>
                        <span className="font-medium">{rp.permission.name}</span>
                        <span className="text-gray-500 text-sm ml-2">
                          ({rp.permission.code})
                        </span>
                        {rp.location && (
                          <Badge variant="info" className="ml-2">
                            {rp.location.name}
                          </Badge>
                        )}
                        {!rp.location && rp.permission.is_location_aware && (
                          <Badge variant="default" className="ml-2">
                            Global
                          </Badge>
                        )}
                      </div>
                      <button
                        onClick={() =>
                          handleRemovePermission(rp.permission.id, rp.location?.id || null)
                        }
                        className="text-red-600 hover:text-red-800"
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
          {cloneError && <p className="text-sm text-red-600">{cloneError}</p>}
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

          <div className="max-h-64 overflow-y-auto border rounded-md">
            {availablePermissions.map((perm) => (
              <div
                key={perm.id}
                onClick={() => setSelectedPermission(perm.id)}
                className={`p-3 cursor-pointer hover:bg-gray-50 border-b last:border-b-0 ${
                  selectedPermission === perm.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="font-medium">{perm.name}</div>
                <div className="text-sm text-gray-500">{perm.code}</div>
                {perm.is_location_aware && (
                  <Badge variant="info" className="mt-1">
                    Location-aware
                  </Badge>
                )}
              </div>
            ))}
          </div>

          {selectedPermission &&
            availablePermissions.find((p) => p.id === selectedPermission)?.is_location_aware && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location (optional - leave empty for global)
                </label>
                <select
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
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
