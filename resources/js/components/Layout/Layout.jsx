import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
    const { pathname } = useLocation();
    const isAuthPage = pathname === '/login' || pathname === '/register';

    return (
        <div className="min-h-screen flex flex-col bg-white">
            {!isAuthPage && <Navbar />}
            <main className="flex-1">
                <Outlet />
            </main>
            {!isAuthPage && <Footer />}
        </div>
    );
}
