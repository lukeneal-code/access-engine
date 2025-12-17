import { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useStore } from '../store';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { SearchInput } from '../components/common/SearchInput';
import { Table } from '../components/common/Table';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import type { User, Role } from '../types';

export default function UsersPage() {
  const { users, roles, fetchUsers, fetchRoles, isLoading } = useStore();
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAssignRolesOpen, setIsAssignRolesOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ email: '', display_name: '' });
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchUsers({ search: search || undefined });
    fetchRoles();
  }, [fetchUsers, fetchRoles, search]);

  const handleCreate = async () => {
    try {
      setFormError('');
      await api.users.create(formData);
      setIsCreateOpen(false);
      setFormData({ email: '', display_name: '' });
      fetchUsers();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const handleUpdate = async () => {
    if (!editingUser) return;
    try {
      setFormError('');
      await api.users.update(editingUser.id, formData);
      setIsEditOpen(false);
      setEditingUser(null);
      setFormData({ email: '', display_name: '' });
      fetchUsers();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.users.delete(id);
      fetchUsers();
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ email: user.email, display_name: user.display_name || '' });
    setIsEditOpen(true);
  };

  const openAssignRoles = (user: User) => {
    setEditingUser(user);
    setSelectedRoleIds(user.roles.map((r) => r.role.id));
    setIsAssignRolesOpen(true);
  };

  const handleAssignRoles = async () => {
    if (!editingUser) return;
    try {
      await api.users.assignRoles(editingUser.id, selectedRoleIds);
      setIsAssignRolesOpen(false);
      setEditingUser(null);
      fetchUsers();
    } catch (e) {
      console.error(e);
    }
  };

  const toggleRole = (roleId: number) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const columns = [
    { key: 'email', header: 'Email' },
    { key: 'display_name', header: 'Name' },
    {
      key: 'roles',
      header: 'Roles',
      render: (user: User) => (
        <div className="flex flex-wrap gap-1">
          {user.roles.length === 0 ? (
            <span className="text-gray-400">No roles</span>
          ) : (
            user.roles.map((ur) => (
              <Badge key={ur.id} variant="info">
                {ur.role.name}
              </Badge>
            ))
          )}
        </div>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (user: User) => (
        <Badge variant={user.is_active ? 'success' : 'danger'}>
          {user.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (user: User) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openAssignRoles(user);
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Roles
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEdit(user);
            }}
            className="text-gray-400 hover:text-blue-600"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(user.id);
            }}
            className="text-gray-400 hover:text-red-600"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Create User
        </Button>
      </div>

      <div className="mb-6">
        <SearchInput placeholder="Search users..." value={search} onSearch={setSearch} />
      </div>

      <div className="bg-white rounded-lg shadow">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          <Table columns={columns} data={users} keyField="id" emptyMessage="No users found" />
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setFormData({ email: '', display_name: '' });
        }}
        title="Create User"
      >
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="user@example.com"
          />
          <Input
            label="Display Name"
            value={formData.display_name}
            onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
            placeholder="John Doe"
          />
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditingUser(null);
          setFormData({ email: '', display_name: '' });
        }}
        title="Edit User"
      >
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <Input
            label="Display Name"
            value={formData.display_name}
            onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
          />
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Save Changes</Button>
          </div>
        </div>
      </Modal>

      {/* Assign Roles Modal */}
      <Modal
        isOpen={isAssignRolesOpen}
        onClose={() => {
          setIsAssignRolesOpen(false);
          setEditingUser(null);
        }}
        title={`Assign Roles to ${editingUser?.display_name || editingUser?.email}`}
      >
        <div className="space-y-4">
          <div className="max-h-64 overflow-y-auto border rounded-md">
            {roles.map((role) => (
              <label
                key={role.id}
                className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
              >
                <input
                  type="checkbox"
                  checked={selectedRoleIds.includes(role.id)}
                  onChange={() => toggleRole(role.id)}
                  className="rounded border-gray-300 mr-3"
                />
                <div>
                  <div className="font-medium">{role.name}</div>
                  <div className="text-sm text-gray-500">{role.code}</div>
                </div>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsAssignRolesOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignRoles}>Save Roles</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
