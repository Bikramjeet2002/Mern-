import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Payment } from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { computeTotals } from './pricing.js';
import { getOrCreateCart } from './cartService.js';

// Reserves stock for a single line item atomically (only decrements if enough stock
// remains), so two concurrent checkouts can't both oversell the last unit.
async function reserveStock(productId, quantity) {
  const product = await Product.findOneAndUpdate(
    { _id: productId, isActive: true, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { new: true }
  );
  if (!product) return null;
  return product;
}

async function releaseStock(productId, quantity) {
  await Product.updateOne({ _id: productId }, { $inc: { stock: quantity } });
}

export async function createOrderFromCart(userId, shippingAddress) {
  const cart = await getOrCreateCart(userId);
  if (cart.items.length === 0) throw ApiError.badRequest('Cart is empty');

  const reserved = [];
  const orderItems = [];

  try {
    for (const cartItem of cart.items) {
      const product = await reserveStock(cartItem.product, cartItem.quantity);
      if (!product) {
        const current = await Product.findById(cartItem.product);
        throw ApiError.badRequest(
          `Insufficient stock for "${current?.name ?? 'product'}" — only ${
            current?.stock ?? 0
          } left`
        );
      }
      reserved.push({ productId: cartItem.product, quantity: cartItem.quantity });

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0] ?? null,
        size: cartItem.size,
        color: cartItem.color,
        quantity: cartItem.quantity,
        printType: cartItem.printType,
        printLocation: cartItem.printLocation,
        designUrl: cartItem.designUrl,
        unitPrice: product.price,
      });
    }

    const totals = computeTotals(orderItems.map((i) => ({ price: i.unitPrice, quantity: i.quantity })));

    const order = await Order.create({
      user: userId,
      items: orderItems,
      ...totals,
      shippingAddress,
    });

    cart.items = [];
    await cart.save();

    return order;
  } catch (err) {
    // Best-effort compensation: undo any stock already reserved for this attempt.
    for (const r of reserved) await releaseStock(r.productId, r.quantity);
    throw err;
  }
}

export async function cancelOrderAndRestock(order, reason) {
  for (const item of order.items) {
    await releaseStock(item.product, item.quantity);
  }
  order.cancelReason = reason;

  // A cancelled order that had already been paid needs its money accounted for —
  // mark the payment Refunded rather than leaving it stuck at Successful.
  if (order.payment) {
    await Payment.updateOne(
      { _id: order.payment, status: 'Successful' },
      { status: 'Refunded' }
    );
  }
}
