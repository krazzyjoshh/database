import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Layout from './components/Layout/Layout';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Categories from './pages/Categories';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import ProtectedRoute from './components/ProtectedRoute';
import '../css/app.css';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: { background: '#ffffff', color: '#111111', border: '1px solid #e5e5e5' },
                            success: { iconTheme: { primary: '#000000', secondary: '#fff' } },
                        }}
                    />
                    <Routes>
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Home />} />
                            <Route path="products" element={<Products />} />
                            <Route path="products/:slug" element={<ProductDetail />} />
                            <Route path="categories" element={<Categories />} />
                            <Route path="login" element={<Login />} />
                            <Route path="register" element={<Register />} />
                            <Route path="cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                            <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                            <Route path="orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                            <Route path="orders/:orderNumber" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
                            <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                            <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                            <Route path="notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                        </Route>
                    </Routes>
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

const container = document.getElementById('app');
if (container) {
    createRoot(container).render(<App />);
}
