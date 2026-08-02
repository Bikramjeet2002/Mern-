import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useLazyTrackShipmentQuery } from '../features/orders/ordersApi';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { ORDER_STATUS_COLORS } from '../lib/statusStyles';
import { formatDate } from '../lib/format';

export default function TrackingPage() {
  const { trackingId } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(trackingId ?? '');
  const [trigger, { data, isFetching, error }] = useLazyTrackShipmentQuery();

  useEffect(() => {
    if (trackingId) trigger(trackingId);
  }, [trackingId, trigger]);

  function handleSubmit(e) {
    e.preventDefault();
    if (input.trim()) navigate(`/track/${input.trim()}`);
  }

  const shipment = data?.data;

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 py-12">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">Track Your Shipment</h1>
        <p className="mt-1 text-sm text-slate-500">Enter your tracking number below</p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          placeholder="e.g. TRK123456789"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1"
        />
        <Button type="submit">
          <Search size={16} />
        </Button>
      </form>

      {isFetching && <PageSpinner />}
      {error && <p className="text-center text-sm text-rose-600">No shipment found for that tracking number.</p>}

      {shipment && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Tracking Number</p>
            <Badge className={ORDER_STATUS_COLORS[shipment.status] ?? 'bg-slate-100 text-slate-700'}>
              {shipment.status}
            </Badge>
          </div>
          <p className="font-mono text-lg font-semibold text-slate-900">{shipment.trackingNumber}</p>
          <dl className="flex flex-col gap-1 text-sm text-slate-600">
            <div className="flex justify-between">
              <dt>Courier</dt>
              <dd>{shipment.courierName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Estimated delivery</dt>
              <dd>{formatDate(shipment.estimatedDelivery)}</dd>
            </div>
            {shipment.deliveredAt && (
              <div className="flex justify-between">
                <dt>Delivered</dt>
                <dd>{formatDate(shipment.deliveredAt)}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
