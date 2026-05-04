import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Layout from './components/Layout/Layout';
import AdminLayout from './components/Layout/AdminLayout';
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
import AdminProtectedRoute from './components/AdminProtectedRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMessages from './pages/admin/AdminMessages';
import AdminSettings from './pages/admin/AdminSettings';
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
                            <Route path="products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
                            <Route path="products/:slug" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
                            <Route path="categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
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
                        <Route path="/admin" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
                            <Route index element={<Navigate to="/admin/dashboard" replace />} />
                            <Route path="dashboard" element={<AdminDashboard />} />
                            <Route path="orders" element={<AdminOrders />} />
                            <Route path="products" element={<AdminProducts />} />
                            <Route path="categories" element={<AdminCategories />} />
                            <Route path="users" element={<AdminUsers />} />
                            <Route path="messages" element={<AdminMessages />} />
                            <Route path="settings" element={<AdminSettings />} />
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
