import { Link } from 'react-router-dom';
import { useGetOrdersQuery } from '../features/orders/ordersApi';
import { PageSpinner } from '../components/ui/Spinner';
import { Badge } from '../components/ui/Badge';
import { ORDER_STATUS_COLORS } from '../lib/statusStyles';
import { formatCurrency, formatDate } from '../lib/format';

export default function OrdersPage() {
  const { data, isLoading } = useGetOrdersQuery({});

  if (isLoading) return <PageSpinner />;
  const orders = data?.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>

      {orders.length === 0 ? (
        <p className="py-12 text-center text-slate-500">You haven't placed any orders yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Order #{order._id.slice(-8).toUpperCase()}
                </p>
                <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {order.items.length} item{order.items.length > 1 ? 's' : ''} · {formatCurrency(order.total)}
                </p>
              </div>
              <Badge className={ORDER_STATUS_COLORS[order.status]}>{order.status}</Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
