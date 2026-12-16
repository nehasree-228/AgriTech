import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Sprout,
  MapPin,
  ClipboardList,
  ShieldCheck,
  MessageSquareWarning,
  Menu,
  X,
  LogOut,
  UserCheck,
  Tractor,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ROLE_LABELS } from '../lib/api.js';

export default function Navbar({ onOpenCart }) {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Marketplace', icon: Sprout, show: true },
    { to: '/lands', label: 'Land Leasing', icon: MapPin, show: true },
    { to: '/orders', label: 'Orders', icon: ClipboardList, show: Boolean(user) },
    {
      to: '/farmer',
      label: 'Farmer Studio',
      icon: Tractor,
      show: user?.role === 'farmer',
    },
    {
      to: '/landowner',
      label: 'Landowner Desk',
      icon: MapPin,
      show: user?.role === 'landowner',
    },
    {
      to: '/admin',
      label: 'Admin Console',
      icon: ShieldCheck,
      show: user?.role === 'admin',
    },
    {
      to: '/complaints',
      label: 'Support',
      icon: MessageSquareWarning,
      show: Boolean(user),
    },
  ].filter((item) => item.show);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DDE4DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#1B6B42] text-white flex items-center justify-center shadow-xs">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3C7.5 3 4 6.8 4 11.5C4 16.2 7.5 20 12 20C16.5 20 20 16.2 20 11.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M12 20V8M12 8C12 5 15 3 19 3C19 7 17 10 12 10"
                stroke="#FBBF24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-[#14241B]">AgriTech</span>
            <span className="hidden sm:block text-[11px] font-medium text-[#526358] -mt-1">
              Farm-to-Market &amp; Land Exchange
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E9F3ED] text-[#1B6B42]'
                    : 'text-[#425449] hover:bg-[#F4F6F4] hover:text-[#14241B]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping cart"
            className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#DDE4DE] bg-white hover:bg-[#F4F6F4] text-sm font-medium text-[#14241B] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#1B6B42]" />
            <span className="hidden sm:inline">Cart</span>
            {totalCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-md bg-[#C97A16] text-white text-xs font-bold tabular-nums">
                {totalCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#DDE4DE]">
              <div className="text-right leading-tight">
                <div className="text-sm font-semibold text-[#14241B] max-w-[140px] truncate">
                  {user.businessName || user.name}
                </div>
                <div className="text-[11px] font-medium text-[#1B6B42]">
                  {ROLE_LABELS[user.role] || user.role}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-lg border border-[#DDE4DE] text-[#526358] hover:text-[#B84A2D] hover:border-[#E5C6BE] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B6B42] hover:bg-[#155534] text-white text-sm font-semibold transition-colors"
            >
              <UserCheck className="w-4 h-4" />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg border border-[#DDE4DE] text-[#14241B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DDE4DE] bg-white px-4 py-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#E9F3ED] text-[#1B6B42]' : 'text-[#425449] hover:bg-[#F4F6F4]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
          {user && (
            <button
              type="button"
              onClick={() => {
                logout();
                setMobileOpen(false);
                navigate('/');
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B84A2D] hover:bg-[#FDF3F1]"
            >
              <LogOut className="w-4 h-4" />
              Sign Out ({user.name})
            </button>
          )}
        </div>
      )}
    </header>
  );
}
