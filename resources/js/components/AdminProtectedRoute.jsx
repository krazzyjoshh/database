import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminProtectedRoute({ children }) {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
    if (user.type !== 'admin') return <Navigate to="/" replace />;

    return children;
}
