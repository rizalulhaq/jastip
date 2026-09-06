'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { CartItem } from '@/types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateQty: (menuId: string, levelPedas: number, qty: number) => void;
  removeItem: (menuId: string, levelPedas: number) => void;
  clearCart: () => void;
  totalItems: number;
}

const CartContext = createContext<CartContextType>({
  cart: [],
  addToCart: () => {},
  updateQty: () => {},
  removeItem: () => {},
  clearCart: () => {},
  totalItems: 0,
});

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('jasprek-cart');
      if (saved) setCart(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem('jasprek-cart', JSON.stringify(cart));
    }
  }, [cart, loaded]);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.menuId === item.menuId && c.levelPedas === item.levelPedas
      );
      if (existing) {
        return prev.map((c) =>
          c.menuId === item.menuId && c.levelPedas === item.levelPedas
            ? { ...c, qty: c.qty + item.qty }
            : c
        );
      }
      return [...prev, item];
    });
  }, []);

  const updateQty = useCallback((menuId: string, levelPedas: number, qty: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.menuId === menuId && item.levelPedas === levelPedas
          ? { ...item, qty }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((menuId: string, levelPedas: number) => {
    setCart((prev) =>
      prev.filter((item) => !(item.menuId === menuId && item.levelPedas === levelPedas))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQty, removeItem, clearCart, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}
