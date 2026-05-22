import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { user } = useAuth(); 

  // Guest-to-Backend Sync Effect
  useEffect(() => {
    const syncCart = async () => {
      if (user && cartItems.length > 0) {
        try {
          console.log("Syncing guest cart to backend...");
          for (const item of cartItems) {
            await api.addToCartApi({
              productId: item.id || item._id,
              quantity: item.quantity
            });
          }
          console.log("Cart sync successful!");
          // Optional: clear local and fetch fresh from server if you have a getCart API
          // For now, we'll just keep the local items so the user doesn't see a flicker
        } catch (err) {
          console.error("Failed to sync cart:", err);
        }
      }
    };
    syncCart();
  }, [user]); // Fires when user object changes (login)

  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });

    // Only call backend if logged in
    if (user) {
      api.addToCartApi({
        productId: product.id || product._id,
        quantity: 1
      }).then(res => console.log("Backend response:", res)).catch(console.error);
    }
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));

    // Only call backend if logged in
    if (user) {
      api.updateCartApi({
        productId: id,
        quantity: 0
      }).then(res => console.log("Backend response:", res)).catch(console.error);
    }
  };

  const updateQuantity = (id, delta) => {
    setCartItems(prev => {
      const item = prev.find(i => i.id === id);
      if (!item) return prev;
      
      const newQuantity = item.quantity + delta;
      const finalQuantity = newQuantity > 0 ? newQuantity : 0;

      // Only call backend if logged in
      if (user) {
        api.updateCartApi({
          productId: id,
          quantity: finalQuantity
        }).then(res => console.log("Backend response:", res)).catch(console.error);
      }

      return prev.map(i => {
        if (i.id === id) {
          return { ...i, quantity: finalQuantity };
        }
        return i;
      }).filter(i => i.quantity > 0);
    }); 
  };

  const getQuantity = (id) => {
    const item = cartItems.find(item => item.id === id);
    return item ? item.quantity : 0;
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, cartCount, isCartOpen, setIsCartOpen, addToCart, removeFromCart, updateQuantity, getQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
