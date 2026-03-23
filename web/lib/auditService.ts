import { supabase } from './supabase';

export type AuditAction =
  | 'case_created'
  | 'case_updated'
  | 'case_completed'
  | 'attempt_recorded'
  | 'attempt_synced'
  | 'affidavit_generated'
  | 'affidavit_signed'
  | 'invoice_created'
  | 'invoice_paid'
  | 'document_uploaded'
  | 'document_processed'
  | 'user_login'
  | 'user_logout'
  | 'permission_change';

export interface AuditLog {
  id: string;
  user_id: string;
  action: AuditAction;
  entity_type: string;
  entity_id: string;
  changes?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

/**
 * Log an audit event
 * Use this for all important state changes
 */
export const logAuditEvent = async (
  userId: string,
  action: AuditAction,
  entityType: string,
  entityId: string,
  changes?: Record<string, unknown>
): Promise<AuditLog> => {
  try {
    const { data: log, error } = await supabase
      .from('audit_logs')
      .insert([
        {
          user_id: userId,
          action,
          entity_type: entityType,
          entity_id: entityId,
          changes,
          ip_address: getClientIP(),
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return log;
  } catch (error) {
    console.error('Error logging audit event:', error);
    throw error;
  }
};

/**
 * Get audit logs for an entity
 */
export const getAuditLogs = async (entityType: string, entityId: string): Promise<AuditLog[]> => {
  try {
    const { data: logs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return logs || [];
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    throw error;
  }
};

/**
 * Get audit logs by user
 */
export const getUserAuditLogs = async (userId: string, limit = 50): Promise<AuditLog[]> => {
  try {
    const { data: logs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return logs || [];
  } catch (error) {
    console.error('Error fetching user audit logs:', error);
    throw error;
  }
};

/**
 * Get all audit logs with filters
 */
export const getAuditTrail = async (
  filters?: {
    action?: AuditAction;
    entityType?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }
): Promise<AuditLog[]> => {
  try {
    let query = supabase.from('audit_logs').select('*');

    if (filters?.action) {
      query = query.eq('action', filters.action);
    }
    if (filters?.entityType) {
      query = query.eq('entity_type', filters.entityType);
    }
    if (filters?.userId) {
      query = query.eq('user_id', filters.userId);
    }
    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }
    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    query = query.order('created_at', { ascending: false }).limit(filters?.limit || 100);

    const { data: logs, error } = await query;

    if (error) throw error;
    return logs || [];
  } catch (error) {
    console.error('Error fetching audit trail:', error);
    throw error;
  }
};

/**
 * Log case completion with affidavit generation
 */
export const logCaseCompletion = async (
  userId: string,
  caseId: string,
  affidavitId?: string
): Promise<void> => {
  try {
    await logAuditEvent(userId, 'case_completed', 'case', caseId, {
      affidavit_id: affidavitId,
      completed_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error logging case completion:', error);
  }
};

/**
 * Log service attempt record
 */
export const logServiceAttempt = async (
  userId: string,
  attemptId: string,
  caseId: string,
  result: string
): Promise<void> => {
  try {
    await logAuditEvent(userId, 'attempt_recorded', 'service_attempt', attemptId, {
      case_id: caseId,
      result,
      recorded_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error logging service attempt:', error);
  }
};

/**
 * Helper to get client IP (for server-side logging)
 * On client side, this will return 'client'
 */
const getClientIP = (): string => {
  if (typeof window === 'undefined') {
    // Server-side: would need to extract from request
    return 'server';
  }
  return 'client';
};

/**
 * Convert audit action to human-readable description
 */
export const getActionDescription = (action: AuditAction): string => {
  const descriptions: Record<AuditAction, string> = {
    case_created: 'Case Created',
    case_updated: 'Case Updated',
    case_completed: 'Case Completed',
    attempt_recorded: 'Service Attempt Recorded',
    attempt_synced: 'Service Attempt Synced',
    affidavit_generated: 'Affidavit Generated',
    affidavit_signed: 'Affidavit Signed',
    invoice_created: 'Invoice Created',
    invoice_paid: 'Invoice Paid',
    document_uploaded: 'Document Uploaded',
    document_processed: 'Document Processed',
    user_login: 'User Login',
    user_logout: 'User Logout',
    permission_change: 'Permission Change',
  };
  return descriptions[action] || action;
};
