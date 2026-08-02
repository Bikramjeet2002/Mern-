import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useGetCartQuery } from '../features/cart/cartApi';
import { useCreateOrderMutation } from '../features/orders/ordersApi';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import { formatCurrency } from '../lib/format';

export default function CheckoutPage() {
  const { data, isLoading } = useGetCartQuery();
  const [createOrder, { isLoading: isSubmitting, error }] = useCreateOrderMutation();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  if (isLoading) return <PageSpinner />;
  const cart = data?.data;
  if (!cart || cart.items.length === 0) {
    navigate('/cart', { replace: true });
    return null;
  }

  async function onSubmit(values) {
    try {
      const res = await createOrder({ shippingAddress: values }).unwrap();
      navigate(`/payment/${res.data._id}`);
    } catch {
      // surfaced via `error` below
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 lg:col-span-2">
        <h1 className="text-2xl font-bold text-slate-900">Shipping Address</h1>

        <Input label="Full name" {...register('fullName', { required: 'Required' })} error={errors.fullName?.message} />
        <Input label="Phone" {...register('phone', { required: 'Required' })} error={errors.phone?.message} />
        <Input label="Address line 1" {...register('line1', { required: 'Required' })} error={errors.line1?.message} />
        <Input label="Address line 2 (optional)" {...register('line2')} />

        <div className="grid grid-cols-2 gap-4">
          <Input label="City" {...register('city', { required: 'Required' })} error={errors.city?.message} />
          <Input label="State" {...register('state', { required: 'Required' })} error={errors.state?.message} />
          <Input label="Postal code" {...register('postalCode', { required: 'Required' })} error={errors.postalCode?.message} />
          <Input label="Country" {...register('country', { required: 'Required' })} error={errors.country?.message} />
        </div>

        {error && (
          <p className="text-sm text-rose-600">{error.data?.message ?? 'Could not place order'}</p>
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? 'Placing order…' : 'Place Order'}
        </Button>
      </form>

      <div className="h-fit rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Order Summary</h2>
        <ul className="mb-4 flex flex-col gap-2 text-sm text-slate-600">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span className="line-clamp-1">
                {item.product.name} × {item.quantity}
              </span>
              <span>{formatCurrency(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Subtotal</dt>
            <dd>{formatCurrency(cart.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Tax</dt>
            <dd>{formatCurrency(cart.tax)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Shipping</dt>
            <dd>{cart.shipping === 0 ? 'Free' : formatCurrency(cart.shipping)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatCurrency(cart.total)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
