import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetOrderQuery, useUpdateOrderStatusMutation } from '../features/orders/ordersApi';
import { OrderTimeline } from '../components/OrderTimeline';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import { ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS, ORDER_WORKFLOW } from '../lib/statusStyles';
import { formatCurrency, formatDate } from '../lib/format';

const CANCEL_CUTOFF_INDEX = ORDER_WORKFLOW.indexOf('Printing In Progress');

export default function OrderDetailPage() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderQuery(id);
  const [updateStatus, { isLoading: isCancelling }] = useUpdateOrderStatusMutation();
  const [cancelError, setCancelError] = useState('');

  if (isLoading) return <PageSpinner />;
  const order = data?.data;
  if (!order) return <p className="py-12 text-center text-slate-500">Order not found.</p>;

  const statusIndex = ORDER_WORKFLOW.indexOf(order.status);
  const canCancel = statusIndex > -1 && statusIndex < CANCEL_CUTOFF_INDEX;

  async function handleCancel() {
    setCancelError('');
    if (!window.confirm('Cancel this order? This cannot be undone.')) return;
    try {
      await updateStatus({ id: order._id, status: 'Cancelled' }).unwrap();
    } catch (err) {
      setCancelError(err.data?.message ?? 'Could not cancel order');
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-slate-500">{formatDate(order.createdAt)}</p>
        </div>
        <Badge className={ORDER_STATUS_COLORS[order.status]}>{order.status}</Badge>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Items</h2>
            <ul className="flex flex-col gap-3">
              {order.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.size} · {item.color} · {item.printType} · {item.printLocation} · Qty {item.quantity}
                    </p>
                    {item.designUrl && (
                      <a href={item.designUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline">
                        View design
                      </a>
                    )}
                  </div>
                  <p className="shrink-0 font-medium text-slate-900">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 flex flex-col gap-1 border-t border-slate-200 pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd>{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tax</dt>
                <dd>{formatCurrency(order.tax)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Shipping</dt>
                <dd>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Shipping Address</h2>
            <p className="text-sm text-slate-600">
              {order.shippingAddress.fullName} · {order.shippingAddress.phone}
              <br />
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </section>

          {order.payment && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Payment</h2>
              <div className="flex flex-col gap-1 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Status:</span>
                  <Badge className={PAYMENT_STATUS_COLORS[order.payment.status]}>{order.payment.status}</Badge>
                </div>
                <p>Amount: {formatCurrency(order.payment.amount)}</p>
                {order.payment.transactionId && <p>Transaction ID: {order.payment.transactionId}</p>}
                {order.payment.paidAt && <p>Paid at: {formatDate(order.payment.paidAt)}</p>}
              </div>
            </section>
          )}

          {order.shipment && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Shipment</h2>
              <div className="flex flex-col gap-1 text-sm text-slate-600">
                <p>Courier: {order.shipment.courierName}</p>
                <p>
                  Tracking number:{' '}
                  <Link to={`/track/${order.shipment.trackingNumber}`} className="font-medium text-indigo-600 hover:underline">
                    {order.shipment.trackingNumber}
                  </Link>
                </p>
                <p>Estimated delivery: {formatDate(order.shipment.estimatedDelivery)}</p>
              </div>
            </section>
          )}

          {order.status === 'Order Placed' && (
            <Link to={`/payment/${order._id}`}>
              <Button className="w-full sm:w-auto">Complete Payment</Button>
            </Link>
          )}

          {canCancel && (
            <div>
              <Button variant="danger" onClick={handleCancel} disabled={isCancelling}>
                {isCancelling ? 'Cancelling…' : 'Cancel Order'}
              </Button>
              {cancelError && <p className="mt-2 text-sm text-rose-600">{cancelError}</p>}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Order Tracking</h2>
          <OrderTimeline order={order} />
        </div>
      </div>
    </div>
  );
}
