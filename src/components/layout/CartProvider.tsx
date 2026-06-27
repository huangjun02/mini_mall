'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthProvider';

/** 购物车商品 */
export type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    images: string;
    isActive: boolean;
  };
};

/** 游客购物车（localStorage 存储） */
type GuestCartItem = {
  productId: string;
  quantity: number;
  product: CartItem['product'];
};

/** Cart Context 类型 */
type CartContextType = {
  items: CartItem[];
  loading: boolean;
  addItem: (product: CartItem['product'], quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => void;
  totalCount: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextType | null>(null);

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart 必须在 CartProvider 内部使用');
  }
  return ctx;
}

const GUEST_CART_KEY = 'mini_mall_guest_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [merged, setMerged] = useState(false);

  // --- 登录后加载购物车 ---
  useEffect(() => {
    if (!user) {
      // 游客：从 localStorage 读取
      const saved = localStorage.getItem(GUEST_CART_KEY);
      if (saved) {
        try {
          const guestItems: GuestCartItem[] = JSON.parse(saved);
          setItems(
            guestItems.map((g) => ({
              id: `guest-${g.productId}`,
              quantity: g.quantity,
              product: g.product,
            }))
          );
        } catch { /* ignore corrupt data */ }
      }
      setLoading(false);
      return;
    }

    // 已登录：从 API 加载
    fetch('/api/cart')
      .then((res) => res.json())
      .then((data) => {
        if (data.items) setItems(data.items);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  // --- 登录后合并游客购物车 ---
  useEffect(() => {
    if (user && !merged) {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      if (!saved) {
        setMerged(true);
        return;
      }
      try {
        const guestItems: GuestCartItem[] = JSON.parse(saved);
        if (guestItems.length === 0) {
          setMerged(true);
          return;
        }
        // 逐条 POST 到 API
        Promise.all(
          guestItems.map((g) =>
            fetch('/api/cart', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ productId: g.productId, quantity: g.quantity }),
            })
          )
        )
          .then(() => {
            localStorage.removeItem(GUEST_CART_KEY);
            // 重新加载合并后的购物车
            return fetch('/api/cart');
          })
          .then((res) => res.json())
          .then((data) => {
            if (data.items) setItems(data.items);
            setMerged(true);
          })
          .catch(() => {
            // 合并失败时保留 localStorage，下次登录重试
            setMerged(true);
          });
      } catch {
        setMerged(true);
      }
    }
  }, [user, merged]);

  // --- 持久化游客购物车 ---
  const persistGuest = useCallback(
    (cartItems: CartItem[]) => {
      if (!user) {
        const guestItems: GuestCartItem[] = cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          product: item.product,
        }));
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      }
    },
    [user]
  );

  // --- 添加商品 ---
  const addItem = useCallback(
    async (product: CartItem['product'], quantity = 1) => {
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: product.id, quantity }),
        });
        if (res.ok) {
          const data = await res.json();
          setItems((prev) => {
            const idx = prev.findIndex((i) => i.id === data.item.id);
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = data.item;
              return next;
            }
            return [data.item, ...prev];
          });
        }
      } else {
        // 游客：直接操作本地状态
        setItems((prev) => {
          const idx = prev.findIndex(
            (i) => i.product.id === product.id
          );
          let next: CartItem[];
          if (idx >= 0) {
            next = [...prev];
            next[idx] = {
              ...next[idx],
              quantity: Math.min(next[idx].quantity + quantity, product.stock),
            };
          } else {
            next = [
              {
                id: `guest-${product.id}`,
                quantity: Math.min(quantity, product.stock),
                product,
              },
              ...prev,
            ];
          }
          persistGuest(next);
          return next;
        });
      }
    },
    [user, persistGuest]
  );

  // --- 更新数量 ---
  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        // 直接内联删除逻辑，避免闭包陈旧问题
        if (user) {
          await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
        }
        setItems((prev) => {
          const next = prev.filter((i) => i.id !== itemId);
          persistGuest(next);
          return next;
        });
        return;
      }
      if (user) {
        await fetch(`/api/cart/${itemId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity }),
        });
      }
      setItems((prev) => {
        const next = prev.map((i) =>
          i.id === itemId ? { ...i, quantity: Math.min(quantity, i.product.stock) } : i
        );
        persistGuest(next);
        return next;
      });
    },
    [user, persistGuest]
  );

  // --- 移除商品 ---
  const removeItem = useCallback(
    async (itemId: string) => {
      if (user) {
        await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
      }
      setItems((prev) => {
        const next = prev.filter((i) => i.id !== itemId);
        persistGuest(next);
        return next;
      });
    },
    [user, persistGuest]
  );

  // --- 清空购物车 ---
  const clearCart = useCallback(() => {
    setItems([]);
    if (!user) localStorage.removeItem(GUEST_CART_KEY);
  }, [user]);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
