import { Package, ShoppingBag, DollarSign, Clock, Printer, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useGetDashboardQuery } from '../../features/admin/adminApi';
import { PageSpinner } from '../../components/ui/Spinner';
import { formatCurrency } from '../../lib/format';

const CARDS = [
  { key: 'totalProducts', label: 'Total Products', icon: Package, color: 'text-indigo-600 bg-indigo-50' },
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag, color: 'text-violet-600 bg-violet-50' },
  { key: 'totalRevenue', label: 'Total Revenue', icon: DollarSign, color: 'text-emerald-600 bg-emerald-50', currency: true },
  { key: 'pendingOrders', label: 'Pending Orders', icon: Clock, color: 'text-amber-600 bg-amber-50' },
  { key: 'printingOrders', label: 'Printing Orders', icon: Printer, color: 'text-sky-600 bg-sky-50' },
  { key: 'deliveredOrders', label: 'Delivered Orders', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
  { key: 'lowStockProducts', label: 'Low Stock Products', icon: AlertTriangle, color: 'text-rose-600 bg-rose-50' },
];

export default function AdminDashboardPage() {
  const { data, isLoading } = useGetDashboardQuery();

  if (isLoading) return <PageSpinner />;
  const stats = data?.data ?? {};

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {CARDS.map(({ key, label, icon: Icon, color, currency }) => (
          <div key={key} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {currency ? formatCurrency(stats[key]) : stats[key] ?? 0}
            </p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
