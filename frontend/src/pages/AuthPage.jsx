import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sprout, KeyRound, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const SHOW_DEMO_ACCOUNTS =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';

const DEMO_ACCOUNTS = [
  { label: 'Farmer', email: 'farmer@agritech.in', desc: 'List produce, deals & lease land' },
  { label: 'Customer', email: 'customer@agritech.in', desc: 'Browse & buy fresh produce' },
  { label: 'Retail Shop', email: 'shop@agritech.in', desc: 'Bulk produce procurement' },
  { label: 'Juice Business', email: 'juice@agritech.in', desc: 'Orchard fruit lots' },
  { label: 'Goshala', email: 'goshala@agritech.in', desc: 'Fodder & Vedic dairy' },
  { label: 'Landowner', email: 'landowner@agritech.in', desc: 'List land & approve leases' },
  { label: 'Admin', email: 'admin@agritech.in', desc: 'Platform analytics & governance' },
];

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'farmer',
    phone: '',
    location: '',
    businessName: '',
    farmName: '',
    acreage: '',
  });

  function routeAfterAuth(role) {
    if (role === 'farmer') navigate('/farmer');
    else if (role === 'landowner') navigate('/landowner');
    else if (role === 'admin') navigate('/admin');
    else navigate('/');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let user;
      if (mode === 'login') {
        user = await login(form.email, form.password);
      } else {
        user = await register({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          phone: form.phone,
          location: form.location,
          businessName: form.businessName,
          farmerProfile:
            form.role === 'farmer'
              ? { farmName: form.farmName, acreage: Number(form.acreage || 0) }
              : undefined,
        });
      }
      routeAfterAuth(user.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(email) {
    setError('');
    setLoading(true);
    try {
      const user = await login(email, 'password123');
      routeAfterAuth(user.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`mx-auto px-4 sm:px-6 py-10 ${
        SHOW_DEMO_ACCOUNTS
          ? 'max-w-5xl grid lg:grid-cols-12 gap-8 items-start'
          : 'max-w-lg'
      }`}
    >
      <div
        className={`${
          SHOW_DEMO_ACCOUNTS ? 'lg:col-span-7' : ''
        } bg-white rounded-xl border border-[#DDE4DE] p-6 sm:p-8 shadow-xs`}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#14241B]">
              {mode === 'login' ? 'Sign in to AgriTech' : 'Create an AgriTech Account'}
            </h1>
            <p className="text-sm text-[#526358] mt-1">
              Role-based access for farmers, buyers, businesses, landowners, and administrators.
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#E9F3ED] text-[#1B6B42] flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#F4F6F4] border border-[#DDE4DE] mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#14241B] shadow-xs' : 'text-[#526358]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#14241B] shadow-xs' : 'text-[#526358]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-sm text-[#B84A2D]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Ramesh Kulkarni"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm focus:outline-none focus:border-[#1B6B42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    Account Role
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm bg-white focus:outline-none focus:border-[#1B6B42]"
                  >
                    <option value="farmer">Farmer</option>
                    <option value="customer">Customer</option>
                    <option value="shop">Shop / Retailer</option>
                    <option value="juice_business">Juice Business</option>
                    <option value="goshala">Goshala</option>
                    <option value="landowner">Landowner</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm focus:outline-none focus:border-[#1B6B42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    City / District &amp; State
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g., Nashik, Maharashtra"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm focus:outline-none focus:border-[#1B6B42]"
                  />
                </div>
              </div>

              {form.role === 'farmer' && (
                <div className="grid sm:grid-cols-2 gap-4 p-3.5 rounded-lg bg-[#F4F6F4] border border-[#DDE4DE]">
                  <div>
                    <label className="block text-xs font-semibold text-[#425449] mb-1">
                      Farm Name
                    </label>
                    <input
                      type="text"
                      value={form.farmName}
                      onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                      placeholder="e.g., Sahyadri Organic Farms"
                      className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#425449] mb-1">
                      Farm Acreage
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={form.acreage}
                      onChange={(e) => setForm({ ...form, acreage: e.target.value })}
                      placeholder="e.g., 12"
                      className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] bg-white text-sm"
                    />
                  </div>
                </div>
              )}

              {['shop', 'juice_business', 'goshala'].includes(form.role) && (
                <div>
                  <label className="block text-xs font-semibold text-[#425449] mb-1">
                    Business / Trust Name
                  </label>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Registered shop or organization name"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@agritech.in"
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm focus:outline-none focus:border-[#1B6B42]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#425449] mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] text-sm focus:outline-none focus:border-[#1B6B42]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1B6B42] hover:bg-[#155534] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {mode === 'login' ? <KeyRound className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>

      {SHOW_DEMO_ACCOUNTS && (
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#DDE4DE] p-6">
          <h2 className="font-bold text-base text-[#14241B]">Quick Role Switcher (Demo)</h2>
          <p className="text-xs text-[#526358] mt-1 mb-4">
            Explore every stakeholder workflow instantly with seeded credentials (password:{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#F4F6F4] text-[#14241B]">password123</code>).
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(acc.email)}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#DDE4DE] hover:border-[#1B6B42] hover:bg-[#F7FAF8] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-[#14241B]">{acc.label}</div>
                  <div className="text-xs text-[#526358]">{acc.desc}</div>
                </div>
                <span className="text-xs font-semibold text-[#1B6B42] shrink-0">Enter →</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
