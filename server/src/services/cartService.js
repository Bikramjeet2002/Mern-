import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { computeTotals } from './pricing.js';

export async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

export async function validateItemAgainstProduct(product, { size, color, printType, quantity }) {
  if (!product || !product.isActive) throw ApiError.notFound('Product not found');
  if (!product.sizes.includes(size)) throw ApiError.badRequest(`Size "${size}" is not available for this product`);
  if (!product.colors.includes(color)) throw ApiError.badRequest(`Color "${color}" is not available for this product`);
  if (!product.printTypes.includes(printType)) throw ApiError.badRequest(`Print type "${printType}" is not available for this product`);
  if (quantity > product.stock) throw ApiError.badRequest(`Only ${product.stock} units of "${product.name}" in stock`);
}

// Builds the customer-facing cart view: populated items with live pricing + computed totals.
export async function buildCartResponse(cart) {
  const populated = await cart.populate({
    path: 'items.product',
    select: 'name images price stock isActive sku',
  });

  const items = populated.items
    .filter((item) => item.product && item.product.isActive)
    .map((item) => ({
      id: item._id,
      product: item.product,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      printType: item.printType,
      printLocation: item.printLocation,
      designUrl: item.designUrl,
      lineTotal: Math.round(item.product.price * item.quantity * 100) / 100,
    }));

  const totals = computeTotals(items.map((i) => ({ price: i.product.price, quantity: i.quantity })));

  return { items, ...totals };
}
