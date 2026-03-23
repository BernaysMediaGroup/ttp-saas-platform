import { supabase } from './supabase';

export interface InvoiceData {
  agency_id: string;
  client_id?: string;
  case_id?: string;
  amount: number;
  due_date?: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  stripe_payment_intent_id?: string;
  due_date?: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Generate a unique invoice number format: INV-YYYYMMDD-XXXXX
 */
export const generateInvoiceNumber = (): string => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 100000)
    .toString()
    .padStart(5, '0');
  return `INV-${dateStr}-${random}`;
};

/**
 * Create a new invoice for a case
 */
export const createInvoice = async (data: InvoiceData): Promise<Invoice> => {
  try {
    const invoiceNumber = generateInvoiceNumber();

    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert([
        {
          invoice_number: invoiceNumber,
          agency_id: data.agency_id,
          client_id: data.client_id,
          case_id: data.case_id,
          amount: data.amount,
          status: 'pending',
          due_date: data.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return invoice;
  } catch (error) {
    console.error('Error creating invoice:', error);
    throw error;
  }
};

/**
 * Get invoices for an agency
 */
export const getAgencyInvoices = async (agencyId: string, status?: string): Promise<Invoice[]> => {
  try {
    let query = supabase
      .from('invoices')
      .select('*')
      .eq('agency_id', agencyId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching invoices:', error);
    throw error;
  }
};

/**
 * Update invoice status (e.g., mark as paid)
 */
export const updateInvoiceStatus = async (
  invoiceId: string,
  status: 'paid' | 'overdue' | 'cancelled',
  paymentIntentId?: string
): Promise<Invoice> => {
  try {
    const updateData: Record<string, unknown> = {
      status,
    };

    if (status === 'paid') {
      updateData.paid_at = new Date().toISOString();
    }

    if (paymentIntentId) {
      updateData.stripe_payment_intent_id = paymentIntentId;
    }

    const { data: invoice, error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', invoiceId)
      .select()
      .single();

    if (error) throw error;
    return invoice;
  } catch (error) {
    console.error('Error updating invoice:', error);
    throw error;
  }
};

/**
 * Add line items to an invoice
 */
export const addInvoiceItem = async (
  invoiceId: string,
  description: string,
  quantity: number,
  unitPrice: number
): Promise<void> => {
  try {
    const total = quantity * unitPrice;

    const { error } = await supabase
      .from('invoice_items')
      .insert([
        {
          invoice_id: invoiceId,
          description,
          quantity,
          unit_price: unitPrice,
          total,
        },
      ]);

    if (error) throw error;
  } catch (error) {
    console.error('Error adding invoice item:', error);
    throw error;
  }
};

/**
 * Get invoice details with items
 */
export const getInvoiceDetails = async (invoiceId: string) => {
  try {
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', invoiceId)
      .single();

    if (invoiceError) throw invoiceError;

    const { data: items, error: itemsError } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', invoiceId);

    if (itemsError) throw itemsError;

    return {
      invoice,
      items: items || [],
    };
  } catch (error) {
    console.error('Error fetching invoice details:', error);
    throw error;
  }
};

/**
 * Create invoice for completed case (flat-rate model)
 */
export const createCaseInvoice = async (
  caseId: string,
  agencyId: string,
  clientId: string | null,
  flatRateAmount: number = 150 // default $150 per service
): Promise<Invoice> => {
  try {
    const invoice = await createInvoice({
      agency_id: agencyId,
      client_id: clientId || undefined,
      case_id: caseId,
      amount: flatRateAmount,
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    });

    // Add line item
    await addInvoiceItem(invoice.id, 'Service Execution Fee', 1, flatRateAmount);

    return invoice;
  } catch (error) {
    console.error('Error creating case invoice:', error);
    throw error;
  }
};
