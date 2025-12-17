import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useStore } from '../store';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { SearchInput } from '../components/common/SearchInput';
import { Table } from '../components/common/Table';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import type { Role, RoleCreate } from '../types';

export default function RolesPage() {
  const navigate = useNavigate();
  const { roles, fetchRoles, isLoading } = useStore();
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newRole, setNewRole] = useState<RoleCreate>({ name: '', code: '', description: '' });
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    fetchRoles({ search: search || undefined });
  }, [fetchRoles, search]);

  const handleCreate = async () => {
    try {
      setCreateError('');
      await api.roles.create(newRole);
      setIsCreateOpen(false);
      setNewRole({ name: '', code: '', description: '' });
      fetchRoles();
    } catch (e) {
      setCreateError((e as Error).message);
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'code', header: 'Code', className: 'text-gray-500' },
    { key: 'description', header: 'Description', className: 'max-w-xs truncate' },
    {
      key: 'is_active',
      header: 'Status',
      render: (role: Role) => (
        <Badge variant={role.is_active ? 'success' : 'danger'}>
          {role.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Roles</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Create Role
        </Button>
      </div>

      <div className="mb-6">
        <SearchInput
          placeholder="Search roles..."
          value={search}
          onSearch={setSearch}
        />
      </div>

      <div className="bg-white rounded-lg shadow">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          <Table
            columns={columns}
            data={roles}
            keyField="id"
            onRowClick={(role) => navigate(`/roles/${role.id}`)}
            emptyMessage="No roles found"
          />
        )}
      </div>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Role"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newRole.name}
            onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
            placeholder="Admin User"
          />
          <Input
            label="Code"
            value={newRole.code}
            onChange={(e) => setNewRole({ ...newRole, code: e.target.value })}
            placeholder="admin_user"
          />
          <Input
            label="Description"
            value={newRole.description}
            onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
            placeholder="Optional description"
          />
          {createError && <p className="text-sm text-red-600">{createError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
