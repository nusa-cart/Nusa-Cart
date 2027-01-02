import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_VARIANT_WEIGHTS } from '../data/shipping';
import { useSiteSettings } from './SiteContext';
import { CartItem, MaterialType } from '../types/nuscart';

const CART_STORAGE_KEY = 'nuscart_cart_v1';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  totalWeightKg: number;
  addItem: (item: Omit<CartItem, 'key'>) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  totalCount: 0,
  subtotal: 0,
  totalWeightKg: 0,
  addItem: () => {},
  updateQuantity: () => {},
  removeItem: () => {},
  clearCart: () => {},
});

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeItemKey(item: Omit<CartItem, 'key'>): string {
  return [
    item.productId,
    item.material,
    item.carBrand.trim().toLowerCase(),
    item.carModel.trim().toLowerCase(),
    item.carYear.trim().toLowerCase(),
  ].join('|');
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => loadInitialCart());
  const { settings } = useSiteSettings();

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((incoming: Omit<CartItem, 'key'>) => {
    const key = makeItemKey(incoming);
    setItems((prev) => {
      const existing = prev.find((it) => it.key === key);
      if (existing) {
        return prev.map((it) =>
          it.key === key
            ? {
                ...it,
                quantity: Math.min(20, it.quantity + incoming.quantity),
                unitPrice: incoming.unitPrice,
                kodeSeri: incoming.kodeSeri ?? it.kodeSeri,
              }
            : it
        );
      }
      return [...prev.slice(0, 19), { ...incoming, key }];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((it) => it.key !== key);
      }
      return prev.map((it) =>
        it.key === key ? { ...it, quantity: Math.min(20, Math.round(quantity)) } : it
      );
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const weightForMaterial = useCallback(
    (material: MaterialType): number => {
      if (material === 'Taslan') {
        return settings.weightTaslan || DEFAULT_VARIANT_WEIGHTS.Taslan;
      }
      if (material === 'Polyester Premium') {
        return (
          settings.weightPolyesterPremium ||
          DEFAULT_VARIANT_WEIGHTS['Polyester Premium']
        );
      }
      return (
        settings.weightPolyesterStandar ||
        DEFAULT_VARIANT_WEIGHTS['Polyester Standar']
      );
    },
    [
      settings.weightPolyesterPremium,
      settings.weightPolyesterStandar,
      settings.weightTaslan,
    ]
  );

  const totalCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0),
    [items]
  );

  const totalWeightKg = useMemo(
    () =>
      Math.round(
        items.reduce(
          (sum, it) => sum + weightForMaterial(it.material) * it.quantity,
          0
        ) * 10
      ) / 10,
    [items, weightForMaterial]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        totalWeightKg,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  return useContext(CartContext);
}
