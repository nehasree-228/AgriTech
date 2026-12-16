import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import MarketplacePage from './pages/MarketplacePage.jsx';
import LandLeasingPage from './pages/LandLeasingPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import FarmerStudioPage from './pages/FarmerStudioPage.jsx';
import LandownerDeskPage from './pages/LandownerDeskPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import ComplaintsPage from './pages/ComplaintsPage.jsx';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 text-sm text-[#526358]">
        Verifying session...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppShell() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenCart={() => setCartOpen(true)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<MarketplacePage />} />
          <Route path="/lands" element={<LandLeasingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer"
            element={
              <ProtectedRoute roles={['farmer', 'admin']}>
                <FarmerStudioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/landowner"
            element={
              <ProtectedRoute roles={['landowner', 'admin']}>
                <LandownerDeskPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute>
                <ComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-[#DDE4DE] bg-white py-5 text-xs text-[#526358]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AgriTech — Empowering Farmers Through Digital Technology</span>
          <span>MERN Stack · JWT · Tailwind CSS · Three.js</span>
        </div>
      </footer>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
