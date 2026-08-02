import clsx from 'clsx';

export function Input({ label, error, className, id, name, ...props }) {
  const resolvedId = id ?? name;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={resolvedId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <input
        id={resolvedId}
        name={name}
        className={clsx(
          'rounded-lg border px-3 py-2 text-sm outline-none transition-colors',
          'focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500',
          error ? 'border-rose-400' : 'border-slate-300',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </div>
  );
}

export function Select({ label, error, className, id, name, children, ...props }) {
  const resolvedId = id ?? name;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={resolvedId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <select
        id={resolvedId}
        name={name}
        className={clsx(
          'rounded-lg border px-3 py-2 text-sm outline-none transition-colors bg-white',
          'focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500',
          error ? 'border-rose-400' : 'border-slate-300',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </div>
  );
}
