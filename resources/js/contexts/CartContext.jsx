import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { user } = useAuth();
    const [cart, setCart] = useState(null);
    const [cartCount, setCartCount] = useState(0);

    const fetchCart = useCallback(async () => {
        if (!user) { setCart(null); setCartCount(0); return; }
        try {
            const { data } = await api.get('/cart');
            setCart(data.cart);
            setCartCount(data.cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0);
        } catch {}
    }, [user]);

    useEffect(() => { fetchCart(); }, [fetchCart]);

    const addToCart = async (productId, quantity = 1) => {
        const { data } = await api.post('/cart', { product_id: productId, quantity });
        setCart(data.cart);
        setCartCount(data.cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0);
        return data;
    };

    const updateItem = async (itemId, quantity) => {
        const { data } = await api.put(`/cart/${itemId}`, { quantity });
        setCart(data.cart);
        setCartCount(data.cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0);
    };

    const removeItem = async (itemId) => {
        const { data } = await api.delete(`/cart/${itemId}`);
        setCart(data.cart);
        setCartCount(data.cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0);
    };

    const clearCart = async () => {
        await api.delete('/cart');
        setCart(null);
        setCartCount(0);
    };

    return (
        <CartContext.Provider value={{ cart, cartCount, fetchCart, addToCart, updateItem, removeItem, clearCart }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
}
