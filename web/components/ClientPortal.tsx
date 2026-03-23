'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Case, ServiceAttempt } from '@/lib/types';
import { CaseList } from './CaseList';
import { CaseDetails } from './CaseDetails';
import { Header } from './Header';

type ViewType = 'dashboard' | 'case-details';

export function ClientPortal() {
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [attempts, setAttempts] = useState<ServiceAttempt[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClientCases();
  }, []);

  const fetchClientCases = async () => {
    try {
      // TODO: Get current client user ID
      const clientId = 'client1'; // Mock for now

      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCases(data || []);
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttempts = async (caseId: string) => {
    try {
      const { data, error } = await supabase
        .from('service_attempts')
        .select('*')
        .eq('case_id', caseId)
        .order('attempt_date', { ascending: false });

      if (error) throw error;
      setAttempts(data || []);
    } catch (error) {
      console.error('Error fetching attempts:', error);
    }
  };

  const handleCaseSelect = async (caseItem: Case) => {
    setSelectedCase(caseItem);
    await fetchAttempts(caseItem.id);
    setCurrentView('case-details');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedCase(null);
    setAttempts([]);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNewCase={() => {}} />

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {currentView === 'dashboard' && (
          <CaseList
            cases={cases}
            onCaseSelect={handleCaseSelect}
            onRefresh={fetchClientCases}
          />
        )}

        {currentView === 'case-details' && selectedCase && (
          <CaseDetails
            caseItem={selectedCase}
            attempts={attempts}
            onBack={handleBackToDashboard}
            onRefresh={() => fetchAttempts(selectedCase.id)}
          />
        )}
      </main>
    </div>
  );
}