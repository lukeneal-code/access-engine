import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Table } from '../components/common/Table';
import { Badge } from '../components/common/Badge';
import type { AuditLog } from '../types';

export default function AuditPage() {
  const { auditLogs, fetchAuditLogs, isLoading } = useStore();
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    fetchAuditLogs({
      entity_type: entityTypeFilter || undefined,
      limit: 200,
    });
  }, [fetchAuditLogs, entityTypeFilter]);

  const filteredLogs = auditLogs.filter((log) => {
    if (actionFilter && log.action !== actionFilter) return false;
    return true;
  });

  const entityTypes = [...new Set(auditLogs.map((l) => l.entity_type))];
  const actions = [...new Set(auditLogs.map((l) => l.action))];

  const getActionBadgeVariant = (action: string) => {
    switch (action) {
      case 'create':
        return 'success';
      case 'update':
        return 'info';
      case 'delete':
        return 'danger';
      case 'clone':
        return 'warning';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      key: 'created_at',
      header: 'Time',
      render: (log: AuditLog) =>
        new Date(log.created_at).toLocaleString(),
    },
    { key: 'entity_type', header: 'Entity Type' },
    { key: 'entity_id', header: 'Entity ID' },
    {
      key: 'action',
      header: 'Action',
      render: (log: AuditLog) => (
        <Badge variant={getActionBadgeVariant(log.action)}>{log.action}</Badge>
      ),
    },
    {
      key: 'changes',
      header: 'Changes',
      render: (log: AuditLog) => (
        <pre className="text-xs text-gray-500 max-w-md truncate font-mono bg-neu-bg-dark/20 rounded px-2 py-1">
          {log.changes ? JSON.stringify(log.changes, null, 2) : '-'}
        </pre>
      ),
    },
    { key: 'performed_by', header: 'Performed By' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">Audit Log</h1>
          <p className="text-gray-500 mt-1">Track all changes to roles, permissions, and users</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <select
          className="
            px-4 py-3 rounded-neu-sm bg-neu-bg text-gray-700
            shadow-neu-pressed border-none outline-none
            focus:shadow-[inset_4px_4px_8px_#b8bec7,inset_-4px_-4px_8px_#ffffff,0_0_0_3px_rgba(99,102,241,0.2)]
            transition-shadow duration-200
          "
          value={entityTypeFilter}
          onChange={(e) => setEntityTypeFilter(e.target.value)}
        >
          <option value="">All Entity Types</option>
          {entityTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          className="
            px-4 py-3 rounded-neu-sm bg-neu-bg text-gray-700
            shadow-neu-pressed border-none outline-none
            focus:shadow-[inset_4px_4px_8px_#b8bec7,inset_-4px_-4px_8px_#ffffff,0_0_0_3px_rgba(99,102,241,0.2)]
            transition-shadow duration-200
          "
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
        >
          <option value="">All Actions</option>
          {actions.map((action) => (
            <option key={action} value={action}>
              {action}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="rounded-neu-sm bg-neu-bg shadow-neu-flat p-12 text-center">
          <div className="inline-block w-12 h-12 rounded-full bg-neu-bg shadow-neu-pressed animate-pulse" />
          <p className="text-gray-500 mt-4">Loading audit logs...</p>
        </div>
      ) : (
        <Table
          columns={columns}
          data={filteredLogs}
          keyField="id"
          emptyMessage="No audit logs found"
        />
      )}
    </div>
  );
}
