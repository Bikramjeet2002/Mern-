import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
      <h1 className="text-4xl font-bold text-slate-900">404</h1>
      <p className="text-slate-500">Page not found</p>
      <Link to="/" className="text-indigo-600 hover:underline">
        Back home
      </Link>
    </div>
  );
}
