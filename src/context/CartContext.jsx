'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { calculateCartTotals, resolveCoupon } from '../lib/catalogUtils';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [crossStoreConflict, setCrossStoreConflict] = useState(null); // { pendingProduct, pendingOptions, currentStoreName, newStoreName }

  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('celstore_cart') : null;
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // fallback
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded && typeof window !== 'undefined') {
      try {
        localStorage.setItem('celstore_cart', JSON.stringify(items));
      } catch {
        // fallback
      }
    }
  }, [items, isLoaded]);

  // Current active store in cart
  const cartStoreId = items.length > 0 ? items[0].storeId : null;

  const addToCart = (product, options = {}, forceOverride = false) => {
    const {
      color = product.colors?.[0]?.name || 'Estándar',
      storage = product.storageOptions?.[0] || 'Base',
      quantity = 1,
      bundleDiscount = 0
    } = options;

    // Multi-Tenant Isolation Check: Prevent mixing items from different stores
    if (items.length > 0 && product.storeId && cartStoreId && product.storeId !== cartStoreId && !forceOverride) {
      setCrossStoreConflict({
        pendingProduct: product,
        pendingOptions: options,
        currentStoreId: cartStoreId,
        newStoreId: product.storeId
      });
      return false;
    }

    const cartItemId = `${product.id}-${color}-${storage}`;

    setItems(prev => {
      const existing = prev.find(item => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map(item =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          product,
          productId: product.id,
          name: product.name,
          image: product.images?.[0] || '',
          brand: product.brand,
          type: product.type,
          price: product.price,
          originalPrice: product.originalPrice,
          storeId: product.storeId,
          color,
          storage,
          quantity,
          bundleDiscount
        }
      ];
    });

    setIsCartOpen(true);
    return true;
  };

  const resolveCrossStoreConflict = (acceptNewStore) => {
    if (acceptNewStore && crossStoreConflict) {
      // Clear previous store items and add new store product
      setItems([]);
      addToCart(crossStoreConflict.pendingProduct, crossStoreConflict.pendingOptions, true);
    }
    setCrossStoreConflict(null);
  };

  const removeFromCart = (cartItemId) => {
    setItems(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId, delta) => {
    setItems(prev =>
      prev
        .map(item => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const applyCoupon = (code) => {
    const resolved = resolveCoupon(code);
    if (resolved) {
      setAppliedCoupon(resolved);
      return {
        success: true,
        message: `Cupón ${resolved.code} aplicado: ${resolved.label}`,
      };
    }
    return { success: false, message: 'Código de cupón no reconocido' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  // Calculations (delegated to pure domain module)
  const {
    itemCount,
    subtotal,
    discountTotal,
    couponDiscount,
    shippingCost,
    total,
  } = calculateCartTotals(items, appliedCoupon);

  return (
    <CartContext.Provider
      value={{
        items,
        cartStoreId,
        itemCount,
        subtotal,
        discountTotal,
        couponDiscount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        shippingCost,
        total,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        crossStoreConflict,
        resolveCrossStoreConflict,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
