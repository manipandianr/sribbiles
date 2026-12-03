import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';
import { useSettings } from './SettingsContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'scribbiles_guest_cart';

function getItemUnitPrice(item) {
  const basePrice = Number(item.product?.price || 0);
  if (!item.variantLabel || !Array.isArray(item.product?.variants)) return basePrice;
  const matched = item.product.variants.find((v) => v.label === item.variantLabel);
  if (matched && matched.priceAdjustment) {
    return Math.max(0, basePrice + Number(matched.priceAdjustment));
  }
  return basePrice;
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [items, setItems] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (user) {
      setCartLoading(true);
      try {
        const guestRaw = localStorage.getItem(GUEST_CART_KEY);
        if (guestRaw) {
          const guestItems = JSON.parse(guestRaw);
          if (Array.isArray(guestItems) && guestItems.length > 0) {
            const { data } = await api.post('/cart/merge', { items: guestItems });
            localStorage.removeItem(GUEST_CART_KEY);
            setItems(data.items || []);
            setCartLoading(false);
            return;
          }
          localStorage.removeItem(GUEST_CART_KEY);
        }
        const { data } = await api.get('/cart');
        setItems(data.items || []);
      } catch {
        setItems([]);
      } finally {
        setCartLoading(false);
      }
    } else {
      try {
        const raw = localStorage.getItem(GUEST_CART_KEY);
        setItems(raw ? JSON.parse(raw) : []);
      } catch {
        setItems([]);
      }
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const persistGuest = (nextItems) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(nextItems));
  };

  const addToCart = async (product, quantity = 1, variantLabel = '') => {
    const chosenVariant =
      variantLabel || (Array.isArray(product.variants) && product.variants[0]?.label) || '';

    if (user) {
      const { data } = await api.post('/cart', {
        productId: product._id,
        variantLabel: chosenVariant,
        quantity,
      });
      setItems(data.items || []);
    } else {
      setItems((prev) => {
        const copy = [...prev];
        const idx = copy.findIndex(
          (i) => (i.product?._id || i.productId) === product._id && (i.variantLabel || '') === chosenVariant
        );
        if (idx > -1) {
          copy[idx] = {
            ...copy[idx],
            quantity: Math.min(product.stock || 99, copy[idx].quantity + quantity),
          };
        } else {
          copy.push({
            product,
            productId: product._id,
            variantLabel: chosenVariant,
            quantity: Math.min(product.stock || 99, Math.max(1, quantity)),
          });
        }
        persistGuest(copy);
        return copy;
      });
    }
  };

  const updateQuantity = async (productId, variantLabel, quantity) => {
    if (user) {
      const { data } = await api.put('/cart/item', { productId, variantLabel, quantity });
      setItems(data.items || []);
    } else {
      setItems((prev) => {
        let next;
        if (quantity <= 0) {
          next = prev.filter(
            (i) => !((i.product?._id || i.productId) === productId && (i.variantLabel || '') === (variantLabel || ''))
          );
        } else {
          next = prev.map((i) =>
            (i.product?._id || i.productId) === productId && (i.variantLabel || '') === (variantLabel || '')
              ? { ...i, quantity }
              : i
          );
        }
        persistGuest(next);
        return next;
      });
    }
  };

  const removeFromCart = (productId, variantLabel = '') =>
    updateQuantity(productId, variantLabel, 0);

  const clearCart = async () => {
    if (user) {
      await api.delete('/cart/clear');
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setItems([]);
    setCoupon(null);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + getItemUnitPrice(item) * (Number(item.quantity) || 1),
    0
  );

  const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const shippingCfg = settings?.shipping || {
    shippingCharge: 79,
    freeShippingThreshold: 1499,
  };

  const shippingCharge =
    items.length === 0
      ? 0
      : subtotal >= (shippingCfg.freeShippingThreshold ?? 1499)
      ? 0
      : shippingCfg.shippingCharge ?? 79;

  const discountAmount = coupon ? Math.min(subtotal, coupon.discount || 0) : 0;
  const totalAmount = Math.max(0, subtotal + shippingCharge - discountAmount);

  const applyCoupon = async (code) => {
    const { data } = await api.post('/coupons/validate', { code, subtotal });
    setCoupon(data);
    return data;
  };

  const removeCoupon = () => setCoupon(null);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shippingCharge,
        discountAmount,
        totalAmount,
        coupon,
        cartLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        loadCart,
        getItemUnitPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
