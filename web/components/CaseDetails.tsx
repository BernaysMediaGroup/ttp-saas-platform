import { ArrowLeft, MapPin, Calendar, Download } from 'lucide-react';
import { Case, ServiceAttempt } from '@/lib/types';
import { pdf } from '@react-pdf/renderer';
import { AffidavitPDF } from './AffidavitPDF';

interface CaseDetailsProps {
  caseItem: Case;
  attempts: ServiceAttempt[];
  onBack: () => void;
  onRefresh: () => void;
}

export function CaseDetails({ caseItem, attempts, onBack, onRefresh }: CaseDetailsProps) {
  const generateAffidavit = async (attempt: ServiceAttempt) => {
    try {
      const blob = await pdf(
        <AffidavitPDF
          caseData={caseItem}
          attempt={attempt}
          serverName="John Smith" // TODO: Get from user context
          agencyName="Legal Process Services Inc." // TODO: Get from agency context
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Affidavit_${caseItem.caseNumber}_Attempt${attempt.attemptNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating affidavit:', error);
      alert('Error generating affidavit. Please try again.');
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </button>
        <h2 className="text-2xl font-bold text-gray-900">Case Details</h2>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Case Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Case Number</dt>
                  <dd className="text-sm text-gray-900">{caseItem.caseNumber}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Plaintiff</dt>
                  <dd className="text-sm text-gray-900">{caseItem.plaintiff}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Defendant</dt>
                  <dd className="text-sm text-gray-900">{caseItem.defendant}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Court Jurisdiction</dt>
                  <dd className="text-sm text-gray-900">{caseItem.courtJurisdiction}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Index Number</dt>
                  <dd className="text-sm text-gray-900">{caseItem.indexNumber}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Priority</dt>
                  <dd className="text-sm text-gray-900 capitalize">{caseItem.priority}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd className="text-sm text-gray-900 capitalize">{caseItem.status.replace('_', ' ')}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Service Address</h3>
              <div className="flex items-start space-x-2">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <p className="text-sm text-gray-900">{caseItem.serviceAddress}</p>
              </div>

              {caseItem.notes && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Notes</h4>
                  <p className="text-sm text-gray-900">{caseItem.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Service Attempts</h3>
            <button
              onClick={onRefresh}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {attempts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No service attempts yet.</p>
          ) : (
            <div className="space-y-4">
              {attempts.map((attempt) => (
                <div key={attempt.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900">
                        Attempt #{attempt.attemptNumber}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        attempt.attemptResult === 'successful'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {attempt.attemptResult}
                      </span>
                      {attempt.attemptResult === 'successful' && (
                        <button
                          onClick={() => generateAffidavit(attempt)}
                          className="inline-flex items-center px-2 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                          title="Generate Affidavit"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                    <div>
                      <span className="font-medium text-gray-500">Date:</span>{' '}
                      {new Date(attempt.attemptDate).toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">Type:</span>{' '}
                      {attempt.attemptType}
                    </div>
                    {attempt.buildingNumber && (
                      <div className="col-span-2">
                        <span className="font-medium text-gray-500">Address:</span>{' '}
                        {attempt.buildingNumber} {attempt.streetName}, {attempt.city}, {attempt.state} {attempt.zipCode}
                      </div>
                    )}
                    {attempt.descriptiveNotes && (
                      <div className="col-span-2">
                        <span className="font-medium text-gray-500">Notes:</span>{' '}
                        {attempt.descriptiveNotes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}