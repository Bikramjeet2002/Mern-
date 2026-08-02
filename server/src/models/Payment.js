import mongoose from 'mongoose';

export const PAYMENT_STATUSES = ['Pending', 'Successful', 'Failed', 'Refunded'];

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    paymentId: { type: String, required: true }, // gateway/provider order or session id
    transactionId: { type: String, default: null },
    amount: { type: Number, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'Pending' },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
