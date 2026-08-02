import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPaymentProvider } from '../services/payment/index.js';
import { assertValidTransition } from '../services/orderStateMachine.js';

function assertOrderAccess(order, user) {
  if (!order) throw ApiError.notFound('Order not found');
  if (user.role !== 'admin' && order.user.toString() !== user._id.toString()) {
    throw ApiError.forbidden('You do not have access to this order');
  }
}

export const createPayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.body.orderId);
  assertOrderAccess(order, req.user);

  if (order.status === 'Cancelled') {
    throw ApiError.badRequest('Cannot initiate payment for a cancelled order');
  }

  let payment = await Payment.findOne({ order: order._id });
  if (payment?.status === 'Successful') {
    return res.json({ success: true, data: { paymentId: payment.paymentId, status: payment.status } });
  }

  if (order.status !== 'Order Placed') {
    throw ApiError.badRequest(`Cannot initiate payment for an order in status "${order.status}"`);
  }

  const provider = getPaymentProvider();
  const session = await provider.createOrder(order.total);

  if (payment) {
    payment.paymentId = session.providerOrderId;
    payment.status = 'Pending';
    await payment.save();
  } else {
    payment = await Payment.create({
      order: order._id,
      paymentId: session.providerOrderId,
      amount: order.total,
      status: 'Pending',
    });
    order.payment = payment._id;
    await order.save();
  }

  res.status(201).json({
    success: true,
    data: { paymentId: payment.paymentId, amount: session.amount, currency: session.currency },
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, transactionId, simulateFailure } = req.body;

  const order = await Order.findById(orderId);
  assertOrderAccess(order, req.user);

  const payment = await Payment.findOne({ order: order._id });
  if (!payment) throw ApiError.notFound('No payment found for this order — call /payments/create first');
  if (payment.status === 'Successful') {
    return res.json({ success: true, data: { payment, order } });
  }

  const provider = getPaymentProvider();
  const result = await provider.verifyPayment({
    providerOrderId: payment.paymentId,
    transactionId,
    simulateFailure,
  });

  if (result.success) {
    payment.status = 'Successful';
    payment.transactionId = result.transactionId;
    payment.paidAt = new Date();
    await payment.save();

    assertValidTransition(order.status, 'Payment Verified');
    order.status = 'Payment Verified';
    order.statusHistory.push({ status: 'Payment Verified' });
    await order.save();
  } else {
    payment.status = 'Failed';
    await payment.save();
  }

  res.json({ success: true, data: { payment, order } });
});
