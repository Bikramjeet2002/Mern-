import { Order } from '../models/Order.js';
import { Shipment } from '../models/Shipment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getShippingProvider } from '../services/shipping/index.js';
import { assertValidTransition } from '../services/orderStateMachine.js';

export const createShipment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.body.orderId);
  if (!order) throw ApiError.notFound('Order not found');

  const existing = await Shipment.findOne({ order: order._id });
  if (existing) {
    return res.status(200).json({ success: true, data: existing });
  }

  assertValidTransition(order.status, 'Shipment Created');

  const provider = getShippingProvider();
  const details = await provider.createShipment();

  const shipment = await Shipment.create({
    order: order._id,
    courierName: details.courierName,
    trackingNumber: details.trackingNumber,
    shipmentId: details.shipmentId,
    estimatedDelivery: details.estimatedDelivery,
  });

  order.shipment = shipment._id;
  order.status = 'Shipment Created';
  order.statusHistory.push({ status: 'Shipment Created' });
  await order.save();

  res.status(201).json({ success: true, data: shipment });
});

export const trackShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({ trackingNumber: req.params.trackingId }).populate(
    'order',
    'status statusHistory'
  );
  if (!shipment) throw ApiError.notFound('No shipment found for this tracking number');
  res.json({ success: true, data: shipment });
});
