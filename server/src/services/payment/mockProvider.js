import crypto from 'node:crypto';

// Stand-in for a real gateway (Stripe/Razorpay). Same shape those SDKs use:
// create a payment intent/order server-side, client "completes" it, then verify.
export const mockPaymentProvider = {
  async createOrder(amount) {
    return {
      providerOrderId: `mock_order_${crypto.randomUUID()}`,
      amount,
      currency: 'USD',
    };
  },

  // simulateFailure lets the demo/tests exercise the Failed path without a real gateway.
  async verifyPayment({ providerOrderId, transactionId, simulateFailure }) {
    if (simulateFailure) {
      return { success: false, transactionId: null };
    }
    return {
      success: true,
      transactionId: transactionId || `mock_txn_${crypto.randomUUID()}`,
    };
  },
};
