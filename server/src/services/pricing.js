import { TAX_RATE, FLAT_SHIPPING_RATE, FREE_SHIPPING_THRESHOLD } from '../config/constants.js';

// Single source of truth for turning a list of {price, quantity} lines into
// subtotal/tax/shipping/total — used by both the cart preview and order creation
// so the numbers a customer sees at checkout always match what gets charged.
export function computeTotals(lines) {
  const subtotal = round2(lines.reduce((sum, line) => sum + line.price * line.quantity, 0));
  const tax = round2(subtotal * TAX_RATE);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_RATE;
  const total = round2(subtotal + tax + shipping);
  return { subtotal, tax, shipping, total };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
