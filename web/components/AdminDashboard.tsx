'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Case, ServiceAttempt } from '@/lib/types';
import { Invoice, getAgencyInvoices } from '@/lib/invoiceService';
import { CaseList } from './CaseList';
import { CaseDetails } from './CaseDetails';
import { NewCaseForm } from './NewCaseForm';
import { InvoiceList } from './InvoiceList';
import { ServerTracking } from './ServerTracking';
import { AuditTrail } from './AuditTrail';
import { Header } from './Header';

type ViewType = 'dashboard' | 'case-details' | 'new-case' | 'invoices' | 'tracking' | 'audit';

export function AdminDashboard() {
  const [cases, setCases] = useState<Case[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [attempts, setAttempts] = useState<ServiceAttempt[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [loading, setLoading] = useState(true);
  const [agencyId, setAgencyId] = useState<string | null>(null);

  useEffect(() => {
    // Get current user's agency ID
    const getCurrentAgency = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user?.id) {
          const { data: userRecord } = await supabase
            .from('users')
            .select('agency_id')
            .eq('id', userData.user.id)
            .single();
          
          if (userRecord?.agency_id) {
            setAgencyId(userRecord.agency_id);
            await fetchCases(userRecord.agency_id);
            await fetchInvoices(userRecord.agency_id);
          }
        }
      } catch (error) {
        console.error('Error getting agency:', error);
        // Fallback to fetching all cases
        await fetchCases(null);
      }
    };

    getCurrentAgency();
  }, []);

  const fetchCases = async (agencyId: string | null) => {
    try {
      let query = supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false });

      if (agencyId) {
        query = query.eq('agency_id', agencyId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setCases(data || []);
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoices = async (agencyId: string | null) => {
    try {
      if (!agencyId) return;
      const data = await getAgencyInvoices(agencyId);
      setInvoices(data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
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

  const handleNewCase = () => {
    setCurrentView('new-case');
  };

  const handleViewInvoices = () => {
    setCurrentView('invoices');
  };

  const handleViewTracking = () => {
    setCurrentView('tracking');
  };

  const handleViewAudit = () => {
    setCurrentView('audit');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedCase(null);
    setAttempts([]);
  };

  const handleCaseCreated = () => {
    if (agencyId) {
      fetchCases(agencyId);
    }
    setCurrentView('dashboard');
  };

  const handleMarkInvoiceAsPaid = async (invoiceId: string) => {
    try {
      const { error } = await supabase
        .from('invoices')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', invoiceId);

      if (error) throw error;

      // Refresh invoice list
      if (agencyId) {
        await fetchInvoices(agencyId);
      }
    } catch (error) {
      console.error('Error updating invoice:', error);
      alert('Failed to update invoice status');
    }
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
      <Header onNewCase={handleNewCase} />

      <div className="border-b border-gray-200 bg-white sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={handleBackToDashboard}
              className={`px-4 py-3 border-b-2 font-medium text-sm ${
                currentView === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-700 hover:text-gray-900'
              }`}
            >
              Cases
            </button>
            <button
              onClick={handleViewInvoices}
              className={`px-4 py-3 border-b-2 font-medium text-sm ${
                currentView === 'invoices'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-700 hover:text-gray-900'
              }`}
            >
              Invoices
            </button>
            <button
              onClick={handleViewTracking}
              className={`px-4 py-3 border-b-2 font-medium text-sm ${
                currentView === 'tracking'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-700 hover:text-gray-900'
              }`}
            >
              Server Tracking
            </button>
            <button
              onClick={handleViewAudit}
              className={`px-4 py-3 border-b-2 font-medium text-sm ${
                currentView === 'audit'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-700 hover:text-gray-900'
              }`}
            >
              Audit Logs
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {currentView === 'dashboard' && (
          <CaseList
            cases={cases}
            onCaseSelect={handleCaseSelect}
            onRefresh={() => agencyId && fetchCases(agencyId)}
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

        {currentView === 'new-case' && (
          <NewCaseForm
            onCancel={handleBackToDashboard}
            onSuccess={handleCaseCreated}
          />
        )}

        {currentView === 'invoices' && (
          <InvoiceList
            invoices={invoices}
            onRefresh={() => agencyId && fetchInvoices(agencyId)}
            onMarkAsPaid={handleMarkInvoiceAsPaid}
            loading={false}
          />
        )}

        {currentView === 'tracking' && <ServerTracking />}

        {currentView === 'audit' && <AuditTrail />}
      </main>
    </div>
  );
}