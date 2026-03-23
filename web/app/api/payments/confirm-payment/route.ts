/**
 * POST /api/payments/confirm-payment
 * 
 * Confirms a payment and updates invoice status in database.
 * Called after successful Stripe payment.
 */

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { invoiceId, paymentIntentId, status } = body;

    // Validate inputs
    if (!invoiceId || !paymentIntentId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Dynamically import Supabase to avoid build-time initialization issues
    const { supabase } = await import('@/lib/supabase');

    // Update invoice status in Supabase
    const { data, error } = await supabase
      .from('invoices')
      .update({
        status: status === 'succeeded' ? 'paid' : 'pending',
        stripe_payment_intent_id: paymentIntentId,
        paid_at: status === 'succeeded' ? new Date().toISOString() : null,
      })
      .eq('id', invoiceId)
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to update invoice' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      invoice: data,
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    return NextResponse.json({ error: 'Failed to confirm payment' }, { status: 500 });
  }
}
