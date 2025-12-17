import { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useStore } from '../store';
import { api } from '../services/api';
import { Button } from '../components/common/Button';
import { Table } from '../components/common/Table';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import type { Location } from '../types';

export default function LocationsPage() {
  const { locations, fetchLocations, isLoading } = useStore();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({ code: '', name: '' });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  const handleCreate = async () => {
    try {
      setFormError('');
      await api.locations.create(formData);
      setIsCreateOpen(false);
      setFormData({ code: '', name: '' });
      fetchLocations();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const handleUpdate = async () => {
    if (!editingLocation) return;
    try {
      setFormError('');
      await api.locations.update(editingLocation.id, formData);
      setIsEditOpen(false);
      setEditingLocation(null);
      setFormData({ code: '', name: '' });
      fetchLocations();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this location?')) return;
    try {
      await api.locations.delete(id);
      fetchLocations();
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (location: Location) => {
    setEditingLocation(location);
    setFormData({ code: location.code, name: location.name });
    setIsEditOpen(true);
  };

  const columns = [
    { key: 'code', header: 'Code' },
    { key: 'name', header: 'Name' },
    {
      key: 'created_at',
      header: 'Created',
      render: (loc: Location) => new Date(loc.created_at).toLocaleDateString(),
    },
    {
      key: 'actions',
      header: '',
      render: (loc: Location) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEdit(loc);
            }}
            className="w-8 h-8 rounded-full bg-neu-bg shadow-neu-sm hover:shadow-neu-flat active:shadow-neu-sm-pressed flex items-center justify-center text-gray-500 hover:text-indigo-500 transition-all"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(loc.id);
            }}
            className="w-8 h-8 rounded-full bg-neu-bg shadow-neu-sm hover:shadow-neu-flat active:shadow-neu-sm-pressed flex items-center justify-center text-gray-500 hover:text-red-500 transition-all"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">Locations</h1>
          <p className="text-gray-500 mt-1">Manage business locations for scoped permissions</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Create Location
        </Button>
      </div>

      {isLoading ? (
        <div className="rounded-neu-sm bg-neu-bg shadow-neu-flat p-12 text-center">
          <div className="inline-block w-12 h-12 rounded-full bg-neu-bg shadow-neu-pressed animate-pulse" />
          <p className="text-gray-500 mt-4">Loading locations...</p>
        </div>
      ) : (
        <Table
          columns={columns}
          data={locations}
          keyField="id"
          emptyMessage="No locations found"
        />
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setFormData({ code: '', name: '' });
        }}
        title="Create Location"
      >
        <div className="space-y-4">
          <Input
            label="Code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="US"
            maxLength={10}
          />
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="United States"
          />
          {formError && <p className="text-sm text-red-500">{formError}</p>}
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
          setEditingLocation(null);
          setFormData({ code: '', name: '' });
        }}
        title="Edit Location"
      >
        <div className="space-y-4">
          <Input
            label="Code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            maxLength={10}
          />
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          {formError && <p className="text-sm text-red-500">{formError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
