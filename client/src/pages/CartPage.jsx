import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useGetCartQuery, useUpdateCartItemMutation, useRemoveCartItemMutation } from '../features/cart/cartApi';
import { Button } from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import { formatCurrency } from '../lib/format';

export default function CartPage() {
  const { data, isLoading } = useGetCartQuery();
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeCartItem] = useRemoveCartItemMutation();
  const navigate = useNavigate();

  if (isLoading) return <PageSpinner />;
  const cart = data?.data;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Your cart is empty</h1>
        <Link to="/products">
          <Button>Browse products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <h1 className="text-2xl font-bold text-slate-900">Your Cart</h1>

        {cart.items.map((item) => (
          <div key={item.id} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-100">
              {item.product.images?.[0] ? (
                <img src={item.product.images[0]} alt="" className="h-full w-full rounded-lg object-cover" />
              ) : (
                <span className="text-xs text-slate-300">No image</span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <p className="text-sm font-medium text-slate-900">{item.product.name}</p>
              <p className="text-xs text-slate-500">
                {item.size} · {item.color} · {item.printType} · {item.printLocation}
              </p>
              {item.designUrl && (
                <a href={item.designUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline">
                  View uploaded design
                </a>
              )}

              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-slate-300">
                  <button
                    className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                    disabled={item.quantity <= 1}
                    onClick={() => updateCartItem({ id: item.id, quantity: item.quantity - 1 })}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                  <button
                    className="p-1.5 text-slate-500 hover:text-slate-900"
                    onClick={() => updateCartItem({ id: item.id, quantity: item.quantity + 1 })}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  className="flex items-center gap-1 text-xs text-rose-600 hover:underline"
                  onClick={() => removeCartItem(item.id)}
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>

            <p className="text-sm font-semibold text-slate-900">{formatCurrency(item.lineTotal)}</p>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Order Summary</h2>
        <dl className="flex flex-col gap-2 text-sm">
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
          <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatCurrency(cart.total)}</dd>
          </div>
        </dl>
        <Button className="mt-5 w-full" onClick={() => navigate('/checkout')}>
          Proceed to Checkout
        </Button>
      </div>
    </div>
  );
}
