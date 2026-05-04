import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Bell, User, Search, Menu, X, Music, ChevronDown, LogOut, Settings, Package } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import api from '../../lib/axios';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notifCount, setNotifCount] = useState(0);
    const [scrolled, setScrolled] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const userMenuRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (user) {
            api.get('/notifications/unread-count').then(({ data }) => setNotifCount(data.count)).catch(() => {});
        }
    }, [user, location]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setUserMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchOpen(false);
            setSearchQuery('');
        }
    };

    const navLinks = [
        { to: '/', label: 'Home' },
        { to: '/products', label: 'Products' },
        { to: '/categories', label: 'Categories' },
    ];

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg' : 'bg-transparent'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center glow group-hover:scale-110 transition-transform">
                            <Music size={18} className="text-gray-900" />
                        </div>
                        <span className="text-xl font-bold text-gray-900">Music<span className="gradient-text">Zone</span></span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-6">
                        {navLinks.map(({ to, label }) => (
                            <Link key={to} to={to} className={`text-sm font-medium transition-colors ${location.pathname === to ? 'text-black' : 'text-gray-400 hover:text-black'}`}>
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2">
                        {/* Search */}
                        <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 text-gray-400 hover:text-black transition-colors rounded-lg hover:bg-black/5">
                            <Search size={20} />
                        </button>

                        {/* Cart */}
                        <Link to="/cart" className="relative p-2 text-gray-400 hover:text-black transition-colors rounded-lg hover:bg-black/5">
                            <ShoppingCart size={20} />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-bold">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <>
                                {/* Notifications */}
                                <Link to="/notifications" className="relative p-2 text-gray-400 hover:text-black transition-colors rounded-lg hover:bg-black/5">
                                    <Bell size={20} />
                                    {notifCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-gray-900 text-xs rounded-full flex items-center justify-center font-bold">
                                            {notifCount > 9 ? '9+' : notifCount}
                                        </span>
                                    )}
                                </Link>

                                {/* User Menu */}
                                <div className="relative" ref={userMenuRef}>
                                    <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 p-2 rounded-xl hover:bg-black/5 transition-colors">
                                        {user.profile_picture ? (
                                            <img src={`/storage/${user.profile_picture}`} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
                                        ) : (
                                            <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-gray-900 text-sm font-bold">
                                                {user.first_name?.[0] ?? user.name?.[0] ?? 'U'}
                                            </div>
                                        )}
                                        <ChevronDown size={14} className="text-gray-400" />
                                    </button>

                                    {userMenuOpen && (
                                        <div className="absolute right-0 top-full mt-2 w-56 glass rounded-xl overflow-hidden shadow-2xl z-50">
                                            <div className="px-4 py-3 border-b border-black/10">
                                                <div className="font-medium text-gray-900 text-sm">{user.first_name} {user.last_name}</div>
                                                <div className="text-xs text-gray-400 truncate">{user.email}</div>
                                            </div>
                                            {[
                                                { to: '/profile', icon: User, label: 'My Profile' },
                                                { to: '/orders', icon: Package, label: 'My Orders' },
                                                { to: '/notifications', icon: Bell, label: 'Notifications' },
                                                { to: '/settings', icon: Settings, label: 'Settings' },
                                            ].map(({ to, icon: Icon, label }) => (
                                                <Link key={to} to={to} onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-black hover:bg-black/5 transition-colors text-sm">
                                                    <Icon size={16} />
                                                    {label}
                                                </Link>
                                            ))}
                                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-black/5 transition-colors text-sm border-t border-black/10">
                                                <LogOut size={16} />
                                                Sign Out
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="hidden md:flex items-center gap-2">
                                <Link to="/login" className="px-4 py-2 text-sm text-gray-300 hover:text-black transition-colors">Sign In</Link>
                                <Link to="/register" className="px-4 py-2 text-sm bg-black text-white rounded-xl hover:bg-gray-800 transition-colors font-medium">Sign Up</Link>
                            </div>
                        )}

                        {/* Mobile Menu */}
                        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-400 hover:text-black transition-colors">
                            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                {searchOpen && (
                    <div className="pb-4">
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                autoFocus
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search products, brands..."
                                className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 pr-12 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-black"
                            />
                            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
                                <Search size={18} />
                            </button>
                        </form>
                    </div>
                )}

                {/* Mobile Menu */}
                {mobileOpen && (
                    <div className="md:hidden pb-4 border-t border-black/10 pt-4 space-y-1">
                        {navLinks.map(({ to, label }) => (
                            <Link key={to} to={to} onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-300 hover:text-black hover:bg-black/5 rounded-lg transition-colors">
                                {label}
                            </Link>
                        ))}
                        {!user && (
                            <div className="flex gap-2 pt-2">
                                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-4 py-2 text-sm border border-black/20 text-gray-300 rounded-xl hover:border-black transition-colors">Sign In</Link>
                                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center px-4 py-2 text-sm bg-black text-white rounded-xl hover:bg-gray-800 transition-colors">Sign Up</Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}
