import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiGet, apiSend } from '@/constants/api';
import { useAuth } from './AuthContext';

export type CartSummary = { id: number; items: Array<{ id: number; qty: number; product: any; lineTotal: number }>; subtotal: number; discount: number; total: number };

const CartContext = createContext<{
  cart: CartSummary | null;
  currentCoupon: string;
  refresh: (coupon?: string) => Promise<void>;
  addItem: (product_id: number, qty?: number) => Promise<void>;
  updateItem: (id: number, patch: Partial<{ qty: number }>) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
} | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { accessToken, user } = useAuth();
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [currentCoupon, setCurrentCoupon] = useState<string>('');

  async function refresh(coupon?: string) {
    if (!accessToken || !user) { setCart(null); return; }
    if (coupon !== undefined) {
      setCurrentCoupon(coupon);
    }
    // Use the passed coupon or the current one
    const couponToUse = coupon !== undefined ? coupon : currentCoupon;
    const q = couponToUse ? `?coupon=${encodeURIComponent(couponToUse)}` : '';
    const res = await apiGet(`/cart/${q}`, {}, accessToken);
    setCart(res);
  }

  async function addItem(product_id: number, qty: number = 1) {
    if (!accessToken) return;
    await apiSend('POST', '/cart/items', { product_id, qty }, accessToken);
    await refresh();
  }

  async function updateItem(id: number, patch: Partial<{ qty: number }>) {
    if (!accessToken) return;
    await apiSend('PATCH', `/cart/items/${id}`, patch, accessToken);
    await refresh();
  }

  async function removeItem(id: number) {
    if (!accessToken) return;
    await apiSend('DELETE', `/cart/items/${id}`, undefined, accessToken);
    await refresh();
  }

  useEffect(() => { refresh().catch(() => { }); }, [accessToken, user?.id]);

  return (
    <CartContext.Provider value={{ cart, currentCoupon, refresh, addItem, updateItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

