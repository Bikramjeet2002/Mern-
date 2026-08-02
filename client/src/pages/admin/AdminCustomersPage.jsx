import { useGetCustomersQuery } from '../../features/admin/adminApi';
import { PageSpinner } from '../../components/ui/Spinner';
import { formatDate } from '../../lib/format';

export default function AdminCustomersPage() {
  const { data, isLoading } = useGetCustomersQuery({});

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Customers</h1>

      {isLoading ? (
        <PageSpinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data?.data?.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-500">{c.email}</td>
                  <td className="px-4 py-3 text-slate-500">{c.phone ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.data?.length === 0 && <p className="p-6 text-center text-slate-500">No customers yet.</p>}
        </div>
      )}
    </div>
  );
}
