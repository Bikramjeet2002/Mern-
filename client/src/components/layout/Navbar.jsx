import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, User, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { selectCurrentUser, selectIsAdmin, logout } from '../../features/auth/authSlice';
import { useGetCartQuery } from '../../features/cart/cartApi';

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`;

const mobileNavLinkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-100'
  }`;

export function Navbar() {
  const user = useSelector(selectCurrentUser);
  const isAdmin = useSelector(selectIsAdmin);
  const dispatch = useDispatch();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: cartRes } = useGetCartQuery(undefined, { skip: !user || isAdmin });
  const itemCount = cartRes?.data?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    // Hard navigation on purpose: logging out while on a protected route (e.g. /orders)
    // races ProtectedRoute's own client-side redirect against ours, occasionally
    // landing on /login instead of home. A full reload sidesteps that class of bug
    // entirely and is cheap for an infrequent, security-sensitive action.
    dispatch(logout());
    window.location.href = '/';
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="text-lg font-bold text-slate-900">
          Merch<span className="text-indigo-600">Store</span>
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
          {user && !isAdmin && (
            <NavLink to="/orders" className={navLinkClass}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <LayoutDashboard size={16} /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {!isAdmin && (
            <Link to="/cart" className="relative text-slate-600 hover:text-slate-900" aria-label="Cart">
              <ShoppingCart size={22} />
              {itemCount > 0 && (
                <span
                  key={itemCount}
                  className="animate-cart-badge-pop absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white"
                >
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <button
              onClick={handleLogout}
              className="hidden items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 sm:flex"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 sm:flex"
            >
              <User size={16} />
              <span>Login</span>
            </Link>
          )}

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="text-slate-600 hover:text-slate-900 sm:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 sm:hidden">
          <NavLink to="/products" className={mobileNavLinkClass}>
            Shop
          </NavLink>
          {user && !isAdmin && (
            <NavLink to="/orders" className={mobileNavLinkClass}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={mobileNavLinkClass}>
              Admin
            </NavLink>
          )}
          <div className="mt-2 border-t border-slate-100 pt-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-1.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <LogOut size={16} /> Logout
              </button>
            ) : (
              <NavLink to="/login" className={mobileNavLinkClass}>
                <span className="flex items-center gap-1.5">
                  <User size={16} /> Login
                </span>
              </NavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
