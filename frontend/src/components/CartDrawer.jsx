import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest, formatINR } from '../lib/api.js';

export default function CartDrawer({ open, onClose }) {
  const { items, updateQty, removeItem, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user?.location || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAddress(user?.location || '');
  }, [user?._id, user?.location]);

  if (!open) return null;

  async function handleCheckout(e) {
    e.preventDefault();
    if (!user) {
      onClose();
      navigate('/auth');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: {
          items: items.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
          deliveryAddress: address || user.location || 'Standard Farm Pickup',
          notes,
        },
      });
      clearCart();
      onClose();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#DDE4DE] shadow-xl">
        <div className="px-5 py-4 border-b border-[#DDE4DE] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1B6B42]" />
            <h2 className="font-bold text-base text-[#14241B]">Order Basket</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-1.5 rounded-lg hover:bg-[#F4F6F4] text-[#526358] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <ShoppingBag className="w-10 h-10 text-[#9FB0A5] mx-auto mb-3" />
              <p className="font-semibold text-[#14241B]">Your basket is empty</p>
              <p className="text-sm text-[#526358] mt-1">
                Add fresh produce, grains, or bulk lots from the Marketplace.
              </p>
            </div>
          ) : (
            items.map(({ product, quantity }) => {
              const unitPrice = product.effectivePrice ?? product.price;
              return (
                <div
                  key={product._id}
                  className="p-3.5 rounded-lg border border-[#DDE4DE] bg-[#FAFBF9] flex gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#14241B] truncate">{product.name}</p>
                    <p className="text-xs text-[#526358] mt-0.5">
                      {formatINR(unitPrice)} / {product.unit} · Stock: {product.quantity}
                    </p>
                    <div className="flex items-center gap-2 mt-2.5">
                      <button
                        type="button"
                        onClick={() => updateQty(product._id, quantity - 1)}
                        className="w-7 h-7 rounded border border-[#DDE4DE] bg-white flex items-center justify-center hover:bg-[#F4F6F4] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-semibold tabular-nums w-8 text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(product._id, quantity + 1)}
                        className="w-7 h-7 rounded border border-[#DDE4DE] bg-white flex items-center justify-center hover:bg-[#F4F6F4] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="ml-auto text-sm font-bold text-[#14241B] tabular-nums">
                        {formatINR(unitPrice * quantity)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(product._id)}
                    className="self-start p-1 text-[#7B8B81] hover:text-[#B84A2D] cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <form onSubmit={handleCheckout} className="p-5 border-t border-[#DDE4DE] bg-[#FAFBF9] space-y-3">
            {error && (
              <div className="p-2.5 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-xs text-[#B84A2D]">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">
                Delivery Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop, warehouse, or home address"
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] bg-white text-sm focus:outline-none focus:border-[#1B6B42]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#425449] mb-1">
                Order Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Morning dock delivery, packaging preference"
                className="w-full px-3 py-2 rounded-lg border border-[#DDE4DE] bg-white text-sm focus:outline-none focus:border-[#1B6B42]"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium text-[#526358]">Order Total</span>
              <span className="text-lg font-extrabold text-[#14241B] tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1B6B42] hover:bg-[#155534] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {submitting ? 'Placing Order...' : user ? 'Place Order' : 'Sign In to Checkout'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
