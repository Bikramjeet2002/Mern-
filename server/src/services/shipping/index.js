import { env } from '../../config/env.js';
import { mockShippingProvider } from './mockProvider.js';

const providers = {
  mock: mockShippingProvider,
  // shiprocket: shiprocketProvider — same {createShipment} shape, swap via SHIPPING_PROVIDER env var.
};

export function getShippingProvider() {
  const provider = providers[env.shippingProvider];
  if (!provider) throw new Error(`Unknown shipping provider: ${env.shippingProvider}`);
  return provider;
}
