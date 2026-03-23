/**
 * Stripe Payment Service
 * Handles payment intent creation, confirmations, and webhook processing
 * 
 * NOTE: This is a client-side reference. In production:
 * - PaymentIntent creation must be done server-side only
 * - Never expose Stripe secret keys on the client
 * - Use a backend endpoint to create PaymentIntents
 */

export interface PaymentData {
  amount: number; // in cents
  currency: string;
  invoiceId: string;
  description: string;
}

export interface PaymentResponse {
  clientSecret: string;
  paymentIntentId: string;
}

/**
 * Create a Stripe PaymentIntent through your backend
 * 
 * Example implementation:
 * POST /api/payments/create-payment-intent
 * {
 *   amount: 15000,
 *   currency: "usd",
 *   invoiceId: "uuid",
 *   description: "Process Serving Fee - Case #12345"
 * }
 */
export const createPaymentIntent = async (data: PaymentData): Promise<PaymentResponse> => {
  try {
    const response = await fetch('/api/payments/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Payment intent creation failed: ${response.statusText}`);
    }

    const result = await response.json();
    return {
      clientSecret: result.clientSecret,
      paymentIntentId: result.id,
    };
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
};

/**
 * Confirm Stripe payment and update invoice status
 * This should be called after Stripe Elements confirmation
 */
export const confirmPayment = async (
  invoiceId: string,
  paymentIntentId: string,
  status: 'succeeded' | 'requires_action' | 'processing'
): Promise<void> => {
  try {
    const response = await fetch('/api/payments/confirm-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        invoiceId,
        paymentIntentId,
        status,
      }),
    });

    if (!response.ok) {
      throw new Error(`Payment confirmation failed: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Error confirming payment:', error);
    throw error;
  }
};

/**
 * Retrieve payment intent status from backend
 */
export const getPaymentStatus = async (paymentIntentId: string): Promise<string> => {
  try {
    const response = await fetch(`/api/payments/status/${paymentIntentId}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch payment status: ${response.statusText}`);
    }

    const data = await response.json();
    return data.status;
  } catch (error) {
    console.error('Error fetching payment status:', error);
    throw error;
  }
};

/**
 * Retrieve and display a saved PaymentMethod
 * Useful for showing payment history
 */
export const getPaymentMethod = async (paymentMethodId: string) => {
  try {
    const response = await fetch(`/api/payments/method/${paymentMethodId}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch payment method: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching payment method:', error);
    throw error;
  }
};

/**
 * Webhook handler for Stripe events (server-side)
 * This should be implemented in your backend at /api/webhooks/stripe
 * 
 * Handles events:
 * - payment_intent.succeeded
 * - payment_intent.payment_failed
 * - invoice.paid
 * - charge.refunded
 */
export const STRIPE_WEBHOOK_EVENTS = {
  PAYMENT_INTENT_SUCCEEDED: 'payment_intent.succeeded',
  PAYMENT_INTENT_FAILED: 'payment_intent.payment_failed',
  INVOICE_PAID: 'invoice.paid',
  CHARGE_REFUNDED: 'charge.refunded',
} as const;

/**
 * Stripe configuration for environment
 */
export const getStripeConfig = () => {
  const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  if (!stripeKey) {
    throw new Error('Stripe publishable key is not configured');
  }

  return {
    publishableKey: stripeKey,
  };
};
