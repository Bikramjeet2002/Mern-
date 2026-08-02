// Ordered workflow — index order IS the enforced sequence. Do not reorder without
// updating anything that relies on array position (state machine, dashboard queries).
export const ORDER_STATUSES = [
  'Order Placed',
  'Payment Verified',
  'Design Approved',
  'Printing In Progress',
  'Quality Check',
  'Packed',
  'Shipment Created',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const CANCELLED = 'Cancelled';

export const ALL_ORDER_STATUSES = [...ORDER_STATUSES, CANCELLED];

// Cancellation is only allowed strictly before this status is reached.
export const CANCEL_CUTOFF_STATUS = 'Printing In Progress';
