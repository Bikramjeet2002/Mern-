import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  useGetOrderQuery,
  useUpdateOrderStatusMutation,
  useCreateShipmentMutation,
} from '../../features/orders/ordersApi';
import { OrderTimeline } from '../../components/OrderTimeline';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PageSpinner } from '../../components/ui/Spinner';
import { ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS, ORDER_WORKFLOW } from '../../lib/statusStyles';
import { formatCurrency, formatDate } from '../../lib/format';

const CANCEL_CUTOFF_INDEX = ORDER_WORKFLOW.indexOf('Printing In Progress');

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderQuery(id);
  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  const [createShipment, { isLoading: isCreatingShipment }] = useCreateShipmentMutation();
  const [actionError, setActionError] = useState('');

  if (isLoading) return <PageSpinner />;
  const order = data?.data;
  if (!order) return <p className="py-12 text-center text-slate-500">Order not found.</p>;

  const statusIndex = ORDER_WORKFLOW.indexOf(order.status);
  const nextStatus = statusIndex > -1 && statusIndex < ORDER_WORKFLOW.length - 1 ? ORDER_WORKFLOW[statusIndex + 1] : null;
  const canCancel = statusIndex > -1 && statusIndex < CANCEL_CUTOFF_INDEX;
  const needsShipmentCreation = nextStatus === 'Shipment Created';

  async function handleAdvance() {
    setActionError('');
    try {
      await updateStatus({ id: order._id, status: nextStatus }).unwrap();
    } catch (err) {
      setActionError(err.data?.message ?? 'Could not update status');
    }
  }

  async function handleCreateShipment() {
    setActionError('');
    try {
      await createShipment(order._id).unwrap();
    } catch (err) {
      setActionError(err.data?.message ?? 'Could not create shipment');
    }
  }

  async function handleCancel() {
    if (!window.confirm('Cancel this order?')) return;
    setActionError('');
    try {
      await updateStatus({ id: order._id, status: 'Cancelled' }).unwrap();
    } catch (err) {
      setActionError(err.data?.message ?? 'Could not cancel order');
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/orders" className="text-sm text-indigo-600 hover:underline">
            &larr; Back to orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-slate-500">
            {order.user?.name} ({order.user?.email}) · {formatDate(order.createdAt)}
          </p>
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
                  <p className="shrink-0 font-medium text-slate-900">{formatCurrency(item.unitPrice * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-slate-200 pt-3 text-right text-base font-semibold">
              Total: {formatCurrency(order.total)}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Shipping Address</h2>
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
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Payment Details</h2>
              <div className="flex flex-col gap-1 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Status:</span>
                  <Badge className={PAYMENT_STATUS_COLORS[order.payment.status]}>{order.payment.status}</Badge>
                </div>
                <p>Payment ID: {order.payment.paymentId}</p>
                {order.payment.transactionId && <p>Transaction ID: {order.payment.transactionId}</p>}
                <p>Amount: {formatCurrency(order.payment.amount)}</p>
                {order.payment.paidAt && <p>Paid at: {formatDate(order.payment.paidAt)}</p>}
              </div>
            </section>
          )}

          {order.shipment && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Shipment Details</h2>
              <div className="flex flex-col gap-1 text-sm text-slate-600">
                <p>Courier: {order.shipment.courierName}</p>
                <p>Tracking number: {order.shipment.trackingNumber}</p>
                <p>Estimated delivery: {formatDate(order.shipment.estimatedDelivery)}</p>
              </div>
            </section>
          )}

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Update Status</h2>
            {actionError && <p className="mb-3 text-sm text-rose-600">{actionError}</p>}
            <div className="flex flex-wrap gap-3">
              {needsShipmentCreation ? (
                <Button onClick={handleCreateShipment} disabled={isCreatingShipment}>
                  {isCreatingShipment ? 'Creating shipment…' : 'Create Shipment (advances to Shipment Created)'}
                </Button>
              ) : (
                nextStatus && (
                  <Button onClick={handleAdvance} disabled={isUpdating}>
                    {isUpdating ? 'Updating…' : `Advance to "${nextStatus}"`}
                  </Button>
                )
              )}
              {canCancel && (
                <Button variant="danger" onClick={handleCancel} disabled={isUpdating}>
                  Cancel Order
                </Button>
              )}
              {!nextStatus && order.status !== 'Cancelled' && (
                <p className="text-sm text-slate-500">Order lifecycle complete.</p>
              )}
            </div>
          </section>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Order Tracking</h2>
          <OrderTimeline order={order} />
        </div>
      </div>
    </div>
  );
}
