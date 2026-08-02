import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { useGetProductsQuery, useDeleteProductMutation } from '../../features/products/productsApi';
import { Button } from '../../components/ui/Button';
import { PageSpinner } from '../../components/ui/Spinner';
import { formatCurrency } from '../../lib/format';

export default function AdminProductsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetProductsQuery({ page, limit: 20 });
  const [deleteProduct] = useDeleteProductMutation();

  async function handleDelete(id) {
    if (!window.confirm('Deactivate this product? It will no longer be visible in the store.')) return;
    try {
      await deleteProduct(id).unwrap();
    } catch (err) {
      alert(err.data?.message ?? 'Could not delete product');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Products</h1>
        <Link to="/admin/products/new">
          <Button>
            <Plus size={16} /> New Product
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data?.data?.map((p) => (
                <tr key={p._id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 text-slate-500">{p.sku}</td>
                  <td className="px-4 py-3 text-slate-500">{p.category?.name}</td>
                  <td className="px-4 py-3">{formatCurrency(p.price)}</td>
                  <td className={`px-4 py-3 ${p.stock < 10 ? 'font-medium text-amber-600' : ''}`}>{p.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      <Link to={`/admin/products/${p._id}/edit`} className="text-slate-500 hover:text-indigo-600">
                        <Pencil size={16} />
                      </Link>
                      <button onClick={() => handleDelete(p._id)} className="text-slate-500 hover:text-rose-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data?.meta && data.meta.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: data.meta.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`h-8 w-8 rounded-lg text-sm font-medium ${
                p === page ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
