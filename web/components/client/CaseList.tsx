import { RefreshCw, Eye, FileText, CheckCircle } from 'lucide-react';
import { Case } from '@/lib/types';

interface CaseListProps {
  cases: Case[];
  onCaseSelect: (caseItem: Case) => void;
  onRefresh: () => void;
}

export function CaseList({ cases, onCaseSelect, onRefresh }: CaseListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'assigned': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">My Cases</h2>
        <button
          onClick={onRefresh}
          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {cases.map((caseItem) => (
            <li key={caseItem.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3">
                      <p className="text-lg font-medium text-gray-900 truncate">
                        {caseItem.caseNumber}
                      </p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                        {getStatusIcon(caseItem.status)}
                        <span className="ml-1">{caseItem.status.replace('_', ' ')}</span>
                      </span>
                    </div>

                    <div className="mt-2 flex items-center text-sm text-gray-500">
                      <p className="truncate">
                        <span className="font-medium">Defendant:</span> {caseItem.defendant}
                      </p>
                    </div>

                    <p className="mt-1 text-sm text-gray-500 truncate">
                      {caseItem.serviceAddress}
                    </p>

                    {caseItem.status === 'completed' && (
                      <div className="mt-2 flex items-center text-sm text-green-600">
                        <FileText className="w-4 h-4 mr-1" />
                        Affidavit available
                      </div>
                    )}
                  </div>

                  <div className="flex-shrink-0">
                    <button
                      onClick={() => onCaseSelect(caseItem)}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {cases.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No cases found.</p>
            <p className="text-sm text-gray-400 mt-2">Contact your process server for updates.</p>
          </div>
        )}
      </div>
    </div>
  );
}