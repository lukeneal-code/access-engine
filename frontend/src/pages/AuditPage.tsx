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
        <pre className="text-xs text-gray-600 max-w-md truncate">
          {log.changes ? JSON.stringify(log.changes, null, 2) : '-'}
        </pre>
      ),
    },
    { key: 'performed_by', header: 'Performed By' },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Audit Log</h1>
      </div>

      <div className="flex gap-4 mb-6">
        <select
          className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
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
          className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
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

      <div className="bg-white rounded-lg shadow">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          <Table
            columns={columns}
            data={filteredLogs}
            keyField="id"
            emptyMessage="No audit logs found"
          />
        )}
      </div>
    </div>
  );
}
