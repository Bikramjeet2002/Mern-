import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditCard, CheckCircle2, XCircle } from 'lucide-react';
import { useGetOrderQuery, useCreatePaymentMutation, useVerifyPaymentMutation } from '../features/orders/ordersApi';
import { Button } from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import { formatCurrency } from '../lib/format';

export default function PaymentPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useGetOrderQuery(orderId);
  const [createPayment, { isLoading: isCreating }] = useCreatePaymentMutation();
  const [verifyPayment, { isLoading: isVerifying }] = useVerifyPaymentMutation();
  const [result, setResult] = useState(null); // 'success' | 'failed' | null

  if (isLoading) return <PageSpinner />;
  const order = data?.data;
  if (!order) return <p className="py-12 text-center text-slate-500">Order not found.</p>;

  if (order.status !== 'Order Placed') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <CheckCircle2 className="text-emerald-500" size={48} />
        <h1 className="text-xl font-semibold text-slate-900">Payment already completed</h1>
        <Button onClick={() => navigate(`/orders/${order._id}`)}>View Order</Button>
      </div>
    );
  }

  async function handlePay(simulateFailure) {
    setResult(null);
    try {
      await createPayment(orderId).unwrap();
      const res = await verifyPayment({ orderId, simulateFailure }).unwrap();
      if (res.data.payment.status === 'Successful') {
        setResult('success');
        setTimeout(() => navigate(`/orders/${orderId}`), 1200);
      } else {
        setResult('failed');
      }
    } catch {
      setResult('failed');
    } finally {
      refetch();
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 py-12">
      <div className="text-center">
        <CreditCard className="mx-auto mb-3 text-indigo-600" size={40} />
        <h1 className="text-2xl font-bold text-slate-900">Complete Payment</h1>
        <p className="mt-1 text-sm text-slate-500">Order #{order._id.slice(-8).toUpperCase()}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 text-center">
        <p className="text-sm text-slate-500">Amount due</p>
        <p className="text-3xl font-bold text-slate-900">{formatCurrency(order.total)}</p>
      </div>

      <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
        This is a mock payment gateway for demo purposes — no real card details are collected.
      </div>

      {result === 'failed' && (
        <p className="flex items-center justify-center gap-1.5 text-sm text-rose-600">
          <XCircle size={16} /> Payment failed. Please try again.
        </p>
      )}
      {result === 'success' && (
        <p className="flex items-center justify-center gap-1.5 text-sm text-emerald-600">
          <CheckCircle2 size={16} /> Payment successful! Redirecting…
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button disabled={isCreating || isVerifying} onClick={() => handlePay(false)} className="w-full">
          {isCreating || isVerifying ? 'Processing…' : 'Pay Now (Simulate Success)'}
        </Button>
        <Button
          variant="secondary"
          disabled={isCreating || isVerifying}
          onClick={() => handlePay(true)}
          className="w-full"
        >
          Simulate Payment Failure
        </Button>
      </div>
    </div>
  );
}
