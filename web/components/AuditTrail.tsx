'use client';

import { useState, useEffect } from 'react';
import { getAuditTrail, getActionDescription, AuditLog, AuditAction } from '@/lib/auditService';
import { AlertCircle, RefreshCw, LogIn, LogOut, FileText } from 'lucide-react';

interface AuditTrailProps {
  entityType?: string;
  entityId?: string;
  limit?: number;
}

export function AuditTrail({ entityType, entityId, limit = 50 }: AuditTrailProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<AuditAction | null>(null);

  useEffect(() => {
    fetchAuditLogs();
  }, [entityType, entityId]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      setError(null);

      const filters: any = { limit };

      if (entityType && entityId) {
        filters.entityType = entityType;
        // Note: The service currently filters one entity at a time
        // For individual entity audit trails, you'd pass entityId separately
      }

      const data = await getAuditTrail(filters);
      setLogs(data);
    } catch (err) {
      setError('Failed to load audit logs');
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: AuditAction) => {
    if (action.includes('login')) return <LogIn className="w-4 h-4" />;
    if (action.includes('logout')) return <LogOut className="w-4 h-4" />;
    if (action.includes('affidavit')) return <FileText className="w-4 h-4" />;
    if (action.includes('upload') || action.includes('document')) return <AlertCircle className="w-4 h-4" />;
    return null;
  };

  const getActionColor = (action: AuditAction) => {
    if (action.includes('created') || action.includes('generated')) return 'bg-green-50 text-green-700';
    if (action.includes('completed') || action.includes('paid')) return 'bg-blue-50 text-blue-700';
    if (action.includes('error') || action.includes('failed')) return 'bg-red-50 text-red-700';
    return 'bg-gray-50 text-gray-700';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const filteredLogs = selectedAction ? logs.filter((log) => log.action === selectedAction) : logs;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Audit Trail</h2>
          <p className="text-gray-600 mt-1">Complete history of all system activities and changes</p>
        </div>
        <button
          onClick={fetchAuditLogs}
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {logs.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No audit logs found</p>
        </div>
      ) : (
        <>
          {/* Filter by action */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedAction(null)}
              className={`px-3 py-2 rounded-full text-sm font-medium ${
                selectedAction === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Events ({logs.length})
            </button>
            {/* Show a few key action types */}
            {['case_completed', 'affidavit_generated', 'invoice_paid'].map((action) => {
              const count = logs.filter((log) => log.action === action).length;
              if (count === 0) return null;
              return (
                <button
                  key={action}
                  onClick={() => setSelectedAction(action as AuditAction)}
                  className={`px-3 py-2 rounded-full text-sm font-medium ${
                    selectedAction === action
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {getActionDescription(action as AuditAction)} ({count})
                </button>
              );
            })}
          </div>

          {/* Audit log list */}
          <div className="space-y-2">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className={`p-4 rounded-lg border border-gray-200 ${getActionColor(log.action)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getActionIcon(log.action) && (
                      <div className="mt-1">{getActionIcon(log.action)}</div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{getActionDescription(log.action)}</p>
                      <div className="text-sm text-gray-600 space-y-1 mt-1">
                        <p>Entity: {log.entity_type} #{log.entity_id}</p>
                        {log.changes && Object.keys(log.changes).length > 0 && (
                          <details className="cursor-pointer">
                            <summary className="font-medium">Changes</summary>
                            <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
                              {JSON.stringify(log.changes, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>{formatDate(log.created_at)}</p>
                    {log.ip_address && <p className="text-xs text-gray-500">{log.ip_address}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">Audit Logging Benefits</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✓ Complete compliance audit trail for legal discovery</li>
          <li>✓ Detect unauthorized access or modifications</li>
          <li>✓ Track all changes to cases, affidavits, and invoices</li>
          <li>✓ Proof of data integrity and tamper detection</li>
          <li>✓ Support regulatory compliance (GDPR, SOX, industry standards)</li>
        </ul>
      </div>
    </div>
  );
}
