import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetProductQuery, useUploadFileMutation } from '../features/products/productsApi';
import { useAddCartItemMutation } from '../features/cart/cartApi';
import { selectCurrentUser } from '../features/auth/authSlice';
import { Select } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Spinner, PageSpinner } from '../components/ui/Spinner';
import { formatCurrency } from '../lib/format';
import { PRINT_LOCATIONS } from '../lib/constants';
import { UploadCloud, CheckCircle2 } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { data, isLoading } = useGetProductQuery(id);
  const [addCartItem, { isLoading: isAdding }] = useAddCartItemMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [printType, setPrintType] = useState('');
  const [printLocation, setPrintLocation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [designUrl, setDesignUrl] = useState('');
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  if (isLoading) return <PageSpinner />;
  const product = data?.data;
  if (!product) return <p className="py-12 text-center text-slate-500">Product not found.</p>;

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await uploadFile(formData).unwrap();
      setDesignUrl(res.data.url);
    } catch {
      setError('Design upload failed');
    }
  }

  async function handleAddToCart() {
    setError('');
    setAdded(false);

    if (!user) return navigate('/login');
    if (!size || !color || !printType || !printLocation) {
      setError('Please select size, color, print type, and print location');
      return;
    }

    try {
      await addCartItem({
        product: product._id,
        size,
        color,
        quantity,
        printType,
        printLocation,
        designUrl: designUrl || undefined,
      }).unwrap();
      setAdded(true);
    } catch (err) {
      setError(err.data?.message ?? 'Could not add to cart');
    }
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-100">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="h-full w-full rounded-xl object-cover" />
        ) : (
          <span className="text-slate-300">No image</span>
        )}
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <p className="text-sm font-medium text-indigo-600">{product.category?.name}</p>
          <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
          <p className="mt-2 text-xl font-semibold text-slate-900">{formatCurrency(product.price)}</p>
          <p className="mt-1 text-xs text-slate-400">SKU: {product.sku}</p>
        </div>

        <p className="text-sm text-slate-600">{product.description}</p>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Size" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">Select size</option>
            {product.sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>

          <Select label="Color" value={color} onChange={(e) => setColor(e.target.value)}>
            <option value="">Select color</option>
            {product.colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Select label="Print type" value={printType} onChange={(e) => setPrintType(e.target.value)}>
            <option value="">Select print type</option>
            {product.printTypes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>

          <Select label="Print location" value={printLocation} onChange={(e) => setPrintLocation(e.target.value)}>
            <option value="">Select location</option>
            {PRINT_LOCATIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700" htmlFor="qty">
              Quantity
            </label>
            <input
              id="qty"
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-700">Upload design</span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600">
              {isUploading ? (
                <Spinner size="sm" />
              ) : designUrl ? (
                <CheckCircle2 size={16} className="text-emerald-600" />
              ) : (
                <UploadCloud size={16} />
              )}
              {designUrl ? 'Design uploaded' : 'Choose file'}
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </p>

        {error && <p className="text-sm text-rose-600">{error}</p>}
        {added && <p className="text-sm text-emerald-600">Added to cart!</p>}

        <Button
          onClick={handleAddToCart}
          disabled={isAdding || product.stock === 0}
          className="w-full sm:w-auto"
        >
          {isAdding ? 'Adding…' : 'Add to Cart'}
        </Button>
      </div>
    </div>
  );
}
