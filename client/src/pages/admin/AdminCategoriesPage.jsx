import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Trash2 } from 'lucide-react';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
} from '../../features/products/productsApi';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { PageSpinner } from '../../components/ui/Spinner';

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function AdminCategoriesPage() {
  const { data, isLoading } = useGetCategoriesQuery();
  const [createCategory, { isLoading: isCreating, error }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();
  const [autoSlug, setAutoSlug] = useState(true);

  async function onSubmit(values) {
    try {
      await createCategory(values).unwrap();
      reset();
    } catch {
      // surfaced via `error`
    }
  }

  function handleNameChange(e) {
    if (autoSlug) setValue('slug', slugify(e.target.value));
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this category?')) return;
    try {
      await deleteCategory(id).unwrap();
    } catch (err) {
      alert(err.data?.message ?? 'Could not delete category');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">Categories</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <Input
          label="Name"
          {...register('name', { required: 'Required', onChange: handleNameChange })}
          error={errors.name?.message}
        />
        <Input
          label="Slug"
          {...register('slug', {
            required: 'Required',
            onChange: () => setAutoSlug(false),
            pattern: { value: /^[a-z0-9-]+$/, message: 'lowercase, numbers, hyphens only' },
          })}
          error={errors.slug?.message}
        />
        <Input label="Description (optional)" {...register('description')} className="min-w-[200px]" />
        {error && <p className="text-sm text-rose-600">{error.data?.message}</p>}
        <Button type="submit" disabled={isCreating}>
          {isCreating ? 'Adding…' : 'Add Category'}
        </Button>
      </form>

      {isLoading ? (
        <PageSpinner />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data?.data?.map((cat) => (
                <tr key={cat._id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-slate-900">{cat.name}</td>
                  <td className="px-4 py-3 text-slate-500">{cat.slug}</td>
                  <td className="px-4 py-3 text-slate-500">{cat.description}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(cat._id)} className="text-rose-600 hover:text-rose-800">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
