import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export const FREE_SHIPPING_ABOVE = 500;
export const SHIPPING_FEE = 49;
export const TAX_RATE = 0.05;

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopez_cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('shopez_cart', JSON.stringify(items));
  }, [items]);

  const add = (p, qty = 1) =>
    setItems((prev) => {
      const found = prev.find((i) => i.id === p._id);
      if (found) {
        return prev.map((i) => (i.id === p._id ? { ...i, qty: Math.min(i.qty + qty, p.stock) } : i));
      }
      return [...prev, { id: p._id, name: p.name, price: p.price, icon: p.icon, stock: p.stock, qty }];
    });
  const setQty = (id, qty) =>
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i))
    );
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + shipping + tax;

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, subtotal, shipping, tax, total }}>
      {children}
    </CartContext.Provider>
  );
}
