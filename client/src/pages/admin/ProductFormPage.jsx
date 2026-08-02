import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetCategoriesQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useUploadFileMutation,
} from '../../features/products/productsApi';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { PageSpinner, Spinner } from '../../components/ui/Spinner';
import { PRINT_TYPES } from '../../lib/constants';

const toCsv = (arr) => (arr ?? []).join(', ');
const fromCsv = (str) =>
  str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: categoriesRes } = useGetCategoriesQuery();
  const { data: productRes, isLoading: isLoadingProduct } = useGetProductQuery(id, { skip: !isEdit });
  const [createProduct, { isLoading: isCreating, error: createError }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating, error: updateError }] = useUpdateProductMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const product = productRes?.data;
    if (product) {
      reset({
        name: product.name,
        description: product.description,
        category: product.category?._id,
        price: product.price,
        stock: product.stock,
        sku: product.sku,
        sizes: toCsv(product.sizes),
        colors: toCsv(product.colors),
        printTypes: product.printTypes,
        image: product.images?.[0] ?? '',
      });
    }
  }, [productRes, reset]);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await uploadFile(formData).unwrap();
    setValue('image', res.data.url);
  }

  async function onSubmit(values) {
    const payload = {
      name: values.name,
      description: values.description,
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      sku: values.sku,
      sizes: fromCsv(values.sizes),
      colors: fromCsv(values.colors),
      printTypes: Array.isArray(values.printTypes) ? values.printTypes : [values.printTypes].filter(Boolean),
      images: values.image ? [values.image] : [],
    };

    try {
      if (isEdit) await updateProduct({ id, ...payload }).unwrap();
      else await createProduct(payload).unwrap();
      navigate('/admin/products');
    } catch {
      // surfaced via error state below
    }
  }

  if (isEdit && isLoadingProduct) return <PageSpinner />;
  const error = createError ?? updateError;
  const imageUrl = watch('image');

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">{isEdit ? 'Edit Product' : 'New Product'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="Name" {...register('name', { required: 'Required' })} error={errors.name?.message} />
        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium text-slate-700">Description</label>
          <textarea
            id="description"
            rows={3}
            {...register('description', { required: 'Required', minLength: { value: 10, message: 'Too short' } })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          {errors.description && <span className="text-xs text-rose-600">{errors.description.message}</span>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Category" {...register('category', { required: 'Required' })} error={errors.category?.message}>
            <option value="">Select category</option>
            {categoriesRes?.data?.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input label="SKU" {...register('sku', { required: 'Required' })} error={errors.sku?.message} />
          <Input
            label="Price"
            type="number"
            step="0.01"
            {...register('price', { required: 'Required', min: { value: 0.01, message: 'Must be positive' } })}
            error={errors.price?.message}
          />
          <Input
            label="Stock"
            type="number"
            {...register('stock', { required: 'Required', min: { value: 0, message: 'Cannot be negative' } })}
            error={errors.stock?.message}
          />
          <Input label="Sizes (comma-separated)" placeholder="S, M, L, XL" {...register('sizes', { required: 'Required' })} error={errors.sizes?.message} />
          <Input label="Colors (comma-separated)" placeholder="Black, White" {...register('colors', { required: 'Required' })} error={errors.colors?.message} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Print types</p>
          <div className="flex flex-wrap gap-3">
            {PRINT_TYPES.map((pt) => (
              <label key={pt} className="flex items-center gap-1.5 text-sm text-slate-600">
                <input type="checkbox" value={pt} {...register('printTypes', { required: 'Select at least one' })} />
                {pt}
              </label>
            ))}
          </div>
          {errors.printTypes && <span className="text-xs text-rose-600">{errors.printTypes.message}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-700">Product image</span>
          <div className="flex items-center gap-3">
            {imageUrl && <img src={imageUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600">
              {isUploading ? <Spinner size="sm" /> : 'Upload image'}
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
          </div>
        </div>

        {error && <p className="text-sm text-rose-600">{error.data?.message ?? 'Could not save product'}</p>}

        <div className="flex gap-3">
          <Button type="submit" disabled={isCreating || isUpdating}>
            {isCreating || isUpdating ? 'Saving…' : 'Save Product'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/admin/products')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
