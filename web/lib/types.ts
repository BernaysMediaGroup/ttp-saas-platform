// Shared types for web app
export interface AIExtractedData {
  plaintiff?: string;
  defendant?: string;
  courtJurisdiction?: string;
  caseNumber?: string;
  serviceAddress?: string;
  confidence?: number;
}

export interface Case {
  id: string;
  caseNumber: string;
  plaintiff: string;
  defendant: string;
  courtJurisdiction: string;
  indexNumber: string;
  serviceAddress: string;
  status: 'intake' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  assignedServerId: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  notes?: string;
  aiExtractedData?: AIExtractedData;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceAttempt {
  id: string;
  caseId: string;
  attemptNumber: number;
  attemptDate: string;
  latitude: number;
  longitude: number;
  gpsAccuracy?: number;
  photoUrl?: string;
  buildingNumber?: string;
  streetName?: string;
  apartmentSuite?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  perceivedRace?: string;
  perceivedEthnicity?: string;
  sex?: string;
  hairColor?: string;
  approximateAge?: number;
  heightInches?: number;
  weightPounds?: number;
  doorDescription?: string;
  attemptType: string;
  attemptResult: string;
  descriptiveNotes?: string;
  isSynced: boolean;
  isLocked: boolean;
}

export interface Invoice {
  id: string;
  caseId: string;
  clientId: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  stripePaymentIntentId?: string;
  dueDate: string;
  paidAt?: string;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'server' | 'client';
  agencyId: string;
  firstName: string;
  lastName: string;
}