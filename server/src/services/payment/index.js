import { env } from '../../config/env.js';
import { mockPaymentProvider } from './mockProvider.js';

const providers = {
  mock: mockPaymentProvider,
  // stripe: stripePaymentProvider — same {createOrder, verifyPayment} shape, swap via PAYMENT_PROVIDER env var.
};

export function getPaymentProvider() {
  const provider = providers[env.paymentProvider];
  if (!provider) throw new Error(`Unknown payment provider: ${env.paymentProvider}`);
  return provider;
}
