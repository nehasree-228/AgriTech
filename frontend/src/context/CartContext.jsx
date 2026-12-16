import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  function addItem(product, qty = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        const nextQty = Math.min(product.quantity, existing.quantity + qty);
        return prev.map((i) => (i.product._id === product._id ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, { product, quantity: Math.min(product.quantity, qty) }];
    });
  }

  function updateQty(productId, quantity) {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.product._id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.product._id === productId
          ? { ...i, quantity: Math.min(i.product.quantity, quantity) }
          : i
      )
    );
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.product._id !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce(
    (sum, i) => sum + (i.product.effectivePrice ?? i.product.price) * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, totalCount, totalAmount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
