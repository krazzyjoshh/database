import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, Boxes, Bell, FolderTree, LogOut, MessageSquare, PackageCheck, Settings, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/axios';

const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: BarChart3 },
    { to: '/admin/orders', label: 'Orders', icon: PackageCheck },
    { to: '/admin/products', label: 'Product List', icon: Boxes },
    { to: '/admin/categories', label: 'Category', icon: FolderTree },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [notifCount, setNotifCount] = useState(0);

    useEffect(() => {
        api.get('/notifications/unread-count').then(({ data }) => setNotifCount(data.count)).catch(() => {});
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            <aside className="fixed left-0 top-0 z-40 flex h-screen w-72 flex-col border-r border-black/10 bg-white px-4 py-5">
                <div className="px-3 pb-6">
                    <div className="text-2xl font-black">Music<span className="gradient-text">Zone</span></div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-widest text-gray-500">Admin Panel</div>
                </div>

                <nav className="flex-1 space-y-1">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-black text-white' : 'text-gray-500 hover:bg-black/5 hover:text-black'}`}
                        >
                            <Icon size={18} />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <button onClick={handleLogout} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 hover:bg-red-50">
                    <LogOut size={18} />
                    Log out
                </button>
            </aside>

            <div className="ml-72 min-h-screen">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/10 bg-white/90 px-8 backdrop-blur">
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-widest text-gray-500">Store Management</div>
                        <div className="text-sm text-gray-500">Manage orders, catalog, customers, and campaigns.</div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative rounded-xl p-2 text-gray-500">
                            <Bell size={20} />
                            {notifCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">{notifCount > 9 ? '9+' : notifCount}</span>}
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white px-3 py-2">
                            {user?.profile_picture ? (
                                <img src={`/storage/${user.profile_picture}`} alt="Admin profile" className="h-9 w-9 rounded-xl object-cover" />
                            ) : (
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-sm font-bold text-white">
                                    {(user?.first_name?.[0] ?? user?.name?.[0] ?? 'A').toUpperCase()}
                                </div>
                            )}
                            <div className="leading-tight">
                                <div className="text-sm font-bold">{user?.first_name ? `${user.first_name} ${user.last_name ?? ''}` : user?.name}</div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Admin</div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
