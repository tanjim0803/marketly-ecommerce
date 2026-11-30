"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@/context/auth-context";
import {
  addCartItem,
  decreaseCartItem,
  deleteCartItem,
  getCart,
  increaseCartItem,
} from "@/lib/cart-api";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CartItem, CartSummary } from "@/lib/types/cart";

interface CartContextValue {
  cart: CartSummary | null;
  itemCount: number;
  isLoading: boolean;
  error: string | null;
  addItem: (productId: string, quantity?: number) => Promise<boolean>;
  increaseItem: (productId: string) => Promise<void>;
  decreaseItem: (productId: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  clearError: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function recalculate(items: CartItem[]): CartSummary {
  return {
    items,
    total_quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    total_price: roundMoney(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    ),
  };
}

function withQuantityDelta(
  cart: CartSummary,
  productId: string,
  delta: number,
): CartSummary {
  const items = cart.items.flatMap((item) => {
    if (item.product_id !== productId) return [item];

    const quantity = item.quantity + delta;
    if (quantity <= 0) return [];

    return [
      {
        ...item,
        quantity,
        total: roundMoney(item.price * quantity),
      },
    ];
  });

  return recalculate(items);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCart = useCallback(async () => {
    try {
      const data = await getCart();
      setCart(data);
      setError(null);
    } catch (fetchError) {
      setError(
        getApiErrorMessage(fetchError, "We could not load your shopping cart."),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      // The cart belongs to a session, so drop it when the session ends.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCart(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    void refreshCart();
  }, [authLoading, user, refreshCart]);

  const addItem = useCallback(
    async (productId: string, quantity = 1) => {
      setError(null);

      try {
        await addCartItem(productId, quantity);
        await refreshCart();
        return true;
      } catch (addError) {
        setError(
          getApiErrorMessage(addError, "We could not add this item to your cart."),
        );
        return false;
      }
    },
    [refreshCart],
  );

  const increaseItem = useCallback(
    async (productId: string) => {
      if (!cart) return;

      const snapshot = cart;
      setCart(withQuantityDelta(cart, productId, 1));
      setError(null);

      try {
        await increaseCartItem(productId);
        await refreshCart();
      } catch (increaseError) {
        setCart(snapshot);
        setError(
          getApiErrorMessage(
            increaseError,
            "We could not update that quantity. It may be out of stock.",
          ),
        );
      }
    },
    [cart, refreshCart],
  );

  const decreaseItem = useCallback(
    async (productId: string) => {
      if (!cart) return;

      const snapshot = cart;
      setCart(withQuantityDelta(cart, productId, -1));
      setError(null);

      try {
        await decreaseCartItem(productId);
        await refreshCart();
      } catch (decreaseError) {
        setCart(snapshot);
        setError(
          getApiErrorMessage(
            decreaseError,
            "We could not update that quantity.",
          ),
        );
      }
    },
    [cart, refreshCart],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (!cart) return;

      const snapshot = cart;
      setCart(recalculate(cart.items.filter((item) => item.id !== itemId)));
      setError(null);

      try {
        await deleteCartItem(itemId);
        await refreshCart();
      } catch (removeError) {
        setCart(snapshot);
        setError(
          getApiErrorMessage(removeError, "We could not remove that item."),
        );
      }
    },
    [cart, refreshCart],
  );

  const clearCart = useCallback(async () => {
    if (!cart || cart.items.length === 0) return;

    const snapshot = cart;
    setCart(recalculate([]));
    setError(null);

    try {
      await Promise.all(snapshot.items.map((item) => deleteCartItem(item.id)));
      await refreshCart();
    } catch (clearError) {
      setCart(snapshot);
      setError(getApiErrorMessage(clearError, "We could not clear your cart."));
    }
  }, [cart, refreshCart]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      itemCount: cart?.total_quantity ?? 0,
      isLoading,
      error,
      addItem,
      increaseItem,
      decreaseItem,
      removeItem,
      clearCart,
      refreshCart,
      clearError,
    }),
    [
      cart,
      isLoading,
      error,
      addItem,
      increaseItem,
      decreaseItem,
      removeItem,
      clearCart,
      refreshCart,
      clearError,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
