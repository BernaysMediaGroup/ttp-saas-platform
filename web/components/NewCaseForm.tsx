'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { processDocument } from '@/lib/ocrService';
import { Upload, X, FileText, Loader } from 'lucide-react';

interface NewCaseFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export function NewCaseForm({ onCancel, onSuccess }: NewCaseFormProps) {
  const [formData, setFormData] = useState({
    caseNumber: '',
    plaintiff: '',
    defendant: '',
    courtJurisdiction: '',
    indexNumber: '',
    serviceAddress: '',
    priority: 'normal' as const,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadedFile(file);

    try {
      // Create a temporary case ID for processing
      const tempCaseId = `temp_${Date.now()}`;

      // Use server-side OCR endpoint for better PDF support
      const ocrResult = await processDocument(file, tempCaseId);

      // Update form with extracted data
      if (ocrResult.ocr.extractedData) {
        setFormData(prev => ({
          ...prev,
          ...(ocrResult.ocr.extractedData?.caseNumber && { caseNumber: ocrResult.ocr.extractedData.caseNumber }),
          ...(ocrResult.ocr.extractedData?.plaintiff && { plaintiff: ocrResult.ocr.extractedData.plaintiff }),
          ...(ocrResult.ocr.extractedData?.defendant && { defendant: ocrResult.ocr.extractedData.defendant }),
          ...(ocrResult.ocr.extractedData?.courtJurisdiction && { courtJurisdiction: ocrResult.ocr.extractedData.courtJurisdiction }),
          ...(ocrResult.ocr.extractedData?.serviceAddress && { serviceAddress: ocrResult.ocr.extractedData.serviceAddress }),
        }));
      }
    } catch (error) {
      console.error('Error processing document:', error);
      alert('Error processing document. Please enter details manually.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('cases')
        .insert([{
          ...formData,
          status: 'intake',
          ai_extracted_data: uploadedFile ? { processed: true } : null,
        }])
        .select()
        .single();

      if (error) throw error;

      onSuccess();
    } catch (error) {
      console.error('Error creating case:', error);
      alert('Error creating case. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">New Case</h2>
        <button
          onClick={onCancel}
          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* AI Document Upload */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">AI Document Intake</h3>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                {uploadedFile ? (
                  <div className="flex items-center justify-center space-x-2">
                    <FileText className="w-8 h-8 text-green-500" />
                    <span className="text-sm text-gray-900">{uploadedFile.name}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          Upload legal document
                        </span>
                        <span className="mt-1 block text-sm text-gray-500">
                          AI will automatically extract plaintiff, defendant, court, and address information
                        </span>
                      </label>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={handleFileUpload}
                        disabled={uploading}
                      />
                    </div>
                  </>
                )}
              </div>
              {uploading && (
                <div className="mt-4 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <Loader className="w-4 h-4 animate-spin text-blue-500" />
                    <span className="text-sm text-gray-500">Processing document with AI...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Case Details Form */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Case Details</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Case Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.caseNumber}
                  onChange={(e) => handleInputChange('caseNumber', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Plaintiff *
                </label>
                <input
                  type="text"
                  required
                  value={formData.plaintiff}
                  onChange={(e) => handleInputChange('plaintiff', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Defendant *
                </label>
                <input
                  type="text"
                  required
                  value={formData.defendant}
                  onChange={(e) => handleInputChange('defendant', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Court Jurisdiction *
                </label>
                <input
                  type="text"
                  required
                  value={formData.courtJurisdiction}
                  onChange={(e) => handleInputChange('courtJurisdiction', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Index Number
                </label>
                <input
                  type="text"
                  value={formData.indexNumber}
                  onChange={(e) => handleInputChange('indexNumber', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700">
                Service Address *
              </label>
              <textarea
                required
                rows={3}
                value={formData.serviceAddress}
                onChange={(e) => handleInputChange('serviceAddress', e.target.value)}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Full service address"
              />
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700">
                Notes
              </label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Additional case notes"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Case'}
          </button>
        </div>
      </form>
    </div>
  );
}