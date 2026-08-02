import { Order } from '../models/Order.js';
import { Shipment } from '../models/Shipment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createOrderFromCart, cancelOrderAndRestock } from '../services/orderService.js';
import { assertValidTransition } from '../services/orderStateMachine.js';
import { CANCELLED } from '../config/orderStatus.js';

const SHIPMENT_MIRRORED_STATUSES = new Set(['Shipped', 'Out for Delivery', 'Delivered']);

export const createOrder = asyncHandler(async (req, res) => {
  const order = await createOrderFromCart(req.user._id, req.body.shippingAddress);
  res.status(201).json({ success: true, data: order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  if (status) filter.status = status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .populate('payment')
      .populate('shipment')
      .sort({ createdAt: -1, _id: -1 }) // _id tiebreaker keeps skip/limit pagination stable across ties
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: orders,
    meta: { total, page, limit, pages: Math.ceil(total / limit) },
  });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('payment')
    .populate('shipment');
  if (!order) throw ApiError.notFound('Order not found');
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden('You do not have access to this order');
  }
  res.json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status: targetStatus, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  const isOwner = order.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isAdmin && !isOwner) throw ApiError.forbidden('You do not have access to this order');

  // Customers may only cancel their own order; every other transition is admin-only.
  if (!isAdmin && targetStatus !== CANCELLED) {
    throw ApiError.forbidden('Only an admin can update order status');
  }

  if (targetStatus === 'Shipment Created') {
    throw ApiError.badRequest('Create a shipment via POST /shipping/create to advance to this status');
  }

  assertValidTransition(order.status, targetStatus);

  if (targetStatus === CANCELLED) {
    await cancelOrderAndRestock(order, note ?? 'Cancelled by ' + (isAdmin ? 'admin' : 'customer'));
  }

  order.status = targetStatus;
  order.statusHistory.push({ status: targetStatus, note });
  await order.save();

  if (SHIPMENT_MIRRORED_STATUSES.has(targetStatus) && order.shipment) {
    const shipmentUpdate = { status: targetStatus };
    if (targetStatus === 'Delivered') shipmentUpdate.deliveredAt = new Date();
    await Shipment.updateOne({ _id: order.shipment }, shipmentUpdate);
  }

  res.json({ success: true, data: order });
});
