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
import type { Permission, PermissionCreate, PermissionUpdate } from '../types';

export default function PermissionsPage() {
  const { permissions, categories, fetchPermissions, fetchCategories, isLoading } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [formData, setFormData] = useState<PermissionCreate>({
    name: '',
    code: '',
    description: '',
    category: '',
    is_location_aware: false,
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchPermissions({ search: search || undefined, category: selectedCategory || undefined });
    fetchCategories();
  }, [fetchPermissions, fetchCategories, search, selectedCategory]);

  const handleCreate = async () => {
    try {
      setFormError('');
      await api.permissions.create(formData);
      setIsCreateOpen(false);
      resetForm();
      fetchPermissions();
      fetchCategories();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const handleUpdate = async () => {
    if (!editingPermission) return;
    try {
      setFormError('');
      await api.permissions.update(editingPermission.id, formData as PermissionUpdate);
      setIsEditOpen(false);
      setEditingPermission(null);
      resetForm();
      fetchPermissions();
      fetchCategories();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this permission?')) return;
    try {
      await api.permissions.delete(id);
      fetchPermissions();
    } catch (e) {
      console.error(e);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', code: '', description: '', category: '', is_location_aware: false });
    setFormError('');
  };

  const openEdit = (permission: Permission) => {
    setEditingPermission(permission);
    setFormData({
      name: permission.name,
      code: permission.code,
      description: permission.description || '',
      category: permission.category || '',
      is_location_aware: permission.is_location_aware,
    });
    setIsEditOpen(true);
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'code', header: 'Code', className: 'text-gray-500' },
    { key: 'category', header: 'Category' },
    {
      key: 'is_location_aware',
      header: 'Location Aware',
      render: (p: Permission) => (
        <Badge variant={p.is_location_aware ? 'info' : 'default'}>
          {p.is_location_aware ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (p: Permission) => (
        <Badge variant={p.is_active ? 'success' : 'danger'}>
          {p.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (p: Permission) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEdit(p);
            }}
            className="text-gray-400 hover:text-blue-600"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(p.id);
            }}
            className="text-gray-400 hover:text-red-600"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const FormContent = ({ onSubmit, submitLabel }: { onSubmit: () => void; submitLabel: string }) => (
    <div className="space-y-4">
      <Input
        label="Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="View Users"
      />
      <Input
        label="Code"
        value={formData.code}
        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
        placeholder="users.view"
      />
      <Input
        label="Category"
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        placeholder="Users"
      />
      <Input
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Optional description"
      />
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={formData.is_location_aware}
          onChange={(e) => setFormData({ ...formData, is_location_aware: e.target.checked })}
          className="rounded border-gray-300"
        />
        <span className="text-sm">Location-aware permission</span>
      </label>
      {formError && <p className="text-sm text-red-600">{formError}</p>}
      <div className="flex justify-end gap-3 mt-6">
        <Button
          variant="secondary"
          onClick={() => {
            setIsCreateOpen(false);
            setIsEditOpen(false);
            resetForm();
          }}
        >
          Cancel
        </Button>
        <Button onClick={onSubmit}>{submitLabel}</Button>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Permissions</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Create Permission
        </Button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <SearchInput placeholder="Search permissions..." value={search} onSearch={setSearch} />
        </div>
        <select
          className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          <Table
            columns={columns}
            data={permissions}
            keyField="id"
            emptyMessage="No permissions found"
          />
        )}
      </div>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          resetForm();
        }}
        title="Create Permission"
      >
        <FormContent onSubmit={handleCreate} submitLabel="Create" />
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditingPermission(null);
          resetForm();
        }}
        title="Edit Permission"
      >
        <FormContent onSubmit={handleUpdate} submitLabel="Save Changes" />
      </Modal>
    </div>
  );
}
