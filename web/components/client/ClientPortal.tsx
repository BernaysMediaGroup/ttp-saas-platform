'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Case, ServiceAttempt } from '@/lib/types';
import { Header } from './Header';
import { CaseList } from './CaseList';
import { CaseDetails } from './CaseDetails';

export function ClientPortal() {
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [attempts, setAttempts] = useState<ServiceAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = () => {
    // TODO: Implement logout logic (clear auth tokens, redirect to login)
    console.log('Logout clicked');
  };

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Get current client/agency ID from auth context
      // For now, we'll load all cases - in production this should be filtered by client
      const { data: casesData, error: casesError } = await supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false });

      if (casesError) throw casesError;

      setCases(casesData || []);
    } catch (err) {
      console.error('Error loading cases:', err);
      setError('Failed to load cases. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadAttempts = async (caseId: string) => {
    try {
      const { data, error } = await supabase
        .from('service_attempts')
        .select('*')
        .eq('case_id', caseId)
        .order('attempt_date', { ascending: false });

      if (error) throw error;
      setAttempts(data || []);
    } catch (err) {
      console.error('Error loading attempts:', err);
      setError('Failed to load service attempts.');
    }
  };

  const handleCaseSelect = async (caseItem: Case) => {
    setSelectedCase(caseItem);
    await loadAttempts(caseItem.id);
  };

  const handleBack = () => {
    setSelectedCase(null);
    setAttempts([]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header onLogout={handleLogout} />
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header onLogout={handleLogout} />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error}</p>
            <button
              onClick={loadCases}
              className="mt-2 inline-flex items-center px-3 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {selectedCase ? (
          <CaseDetails
            caseItem={selectedCase}
            attempts={attempts}
            onBack={handleBack}
            onRefresh={() => loadAttempts(selectedCase.id)}
          />
        ) : (
          <CaseList
            cases={cases}
            onCaseSelect={handleCaseSelect}
            onRefresh={loadCases}
          />
        )}
      </div>
    </div>
  );
}