'use client';

import { useState } from 'react';
import { createPaymentIntent, confirmPayment } from '@/lib/paymentService';
import { updateInvoiceStatus } from '@/lib/invoiceService';
import { Invoice } from '@/lib/invoiceService';
import { Lock, AlertCircle } from 'lucide-react';

interface PaymentFormProps {
  invoice: Invoice;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PaymentForm({ invoice, onSuccess, onCancel }: PaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'confirm' | 'processing' | 'complete'>('confirm');

  // In production, you would integrate with Stripe Elements here
  // For now, this is a mock implementation showing the workflow

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Step 1: Create payment intent on backend
      const paymentData = {
        amount: Math.round(invoice.amount * 100), // Convert to cents
        currency: 'usd',
        invoiceId: invoice.id,
        description: `Invoice ${invoice.invoice_number}`,
      };

      const paymentIntent = await createPaymentIntent(paymentData);

      setStep('processing');

      // Step 2: Confirm payment with Stripe (would use Stripe Elements in production)
      await confirmPayment(invoice.id, paymentIntent.paymentIntentId, 'succeeded');

      // Step 3: Update invoice status in database
      await updateInvoiceStatus(invoice.id, 'paid', paymentIntent.paymentIntentId);

      setStep('complete');
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.');
      setLoading(false);
      setStep('confirm');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (step === 'complete') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 text-center">
          <div className="mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Payment Successful</h3>
            <p className="mt-2 text-sm text-gray-600">Invoice {invoice.invoice_number} has been paid.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Payment Details</h3>
        </div>

        <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Invoice Number</p>
            <p className="text-lg font-semibold text-gray-900">{invoice.invoice_number}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">Amount Due</p>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(invoice.amount)}</p>
          </div>

          {invoice.due_date && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Due Date</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(invoice.due_date).toLocaleDateString()}
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
            <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800">
              Your payment is secured with industry-standard encryption. See our privacy policy.
            </p>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || step === 'processing'}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {step === 'processing' ? (
                <span className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Processing...</span>
                </span>
              ) : (
                `Pay ${formatCurrency(invoice.amount)}`
              )}
            </button>
          </div>
        </form>

        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-600 space-y-1">
          <p>This is a demo payment form. In production:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Use Stripe Elements for secure card input</li>
            <li>Implement server-side payment processing</li>
            <li>Never store card data on client</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
