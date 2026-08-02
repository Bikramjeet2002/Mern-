import { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { LayoutDashboard, Package, Tags, ClipboardList, Users, LogOut, Store, Menu, X } from 'lucide-react';
import { logout } from '../../features/auth/authSlice';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
];

export function AdminLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    // See Navbar.jsx handleLogout for why this is a hard navigation.
    dispatch(logout());
    window.location.href = '/';
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <Link to="/admin" className="text-lg font-bold text-slate-900">
          Merch<span className="text-indigo-600">Admin</span>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="text-slate-500 sm:hidden" aria-label="Close menu">
          <X size={20} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-slate-200 p-3">
        <Link
          to="/products"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <Store size={18} />
          View Store
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white sm:flex">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:hidden">
        <Link to="/admin" className="text-lg font-bold text-slate-900">
          Merch<span className="text-indigo-600">Admin</span>
        </Link>
        <button onClick={() => setSidebarOpen(true)} className="text-slate-600" aria-label="Open menu">
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile slide-in drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 sm:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex h-full w-64 flex-col bg-white shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-6 pt-20 sm:pt-6">
        <Outlet />
      </main>
    </div>
  );
}
