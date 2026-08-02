import mongoose from 'mongoose';

export const SHIPMENT_STATUSES = ['Created', 'Shipped', 'Out for Delivery', 'Delivered'];

const shipmentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    courierName: { type: String, required: true },
    trackingNumber: { type: String, required: true, unique: true },
    shipmentId: { type: String, required: true },
    estimatedDelivery: { type: Date, required: true },
    status: { type: String, enum: SHIPMENT_STATUSES, default: 'Created' },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Shipment = mongoose.model('Shipment', shipmentSchema);
