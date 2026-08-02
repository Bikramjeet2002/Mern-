import { CheckCircle2, Circle } from 'lucide-react';
import { ORDER_WORKFLOW } from '../lib/statusStyles';
import { formatDate } from '../lib/format';

export function OrderTimeline({ order }) {
  const historyMap = new Map(
    order.statusHistory.filter((h) => h.status !== 'Cancelled').map((h) => [h.status, h.at])
  );

  return (
    <ol className="flex flex-col gap-4">
      {ORDER_WORKFLOW.map((status) => {
        const at = historyMap.get(status);
        const completed = Boolean(at);
        return (
          <li key={status} className="flex items-start gap-3">
            {completed ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
            ) : (
              <Circle size={20} className="mt-0.5 shrink-0 text-slate-300" />
            )}
            <div>
              <p className={completed ? 'text-sm font-medium text-slate-900' : 'text-sm text-slate-400'}>
                {status}
              </p>
              {at && <p className="text-xs text-slate-500">{formatDate(at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
