import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        MerchStore — Custom Merchandise E-commerce Demo
      </footer>
    </div>
  );
}
