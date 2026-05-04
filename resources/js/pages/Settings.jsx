import React, { useState } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Palette, Globe, Trash2, LogOut, ChevronRight, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Toggle = ({ checked, onChange }) => (
    <button onClick={() => onChange(!checked)} className={`relative w-12 h-6 rounded-full transition-colors ${checked ? 'bg-black' : 'bg-gray-300'}`}>
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow-md ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
);

export default function Settings() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [prefs, setPrefs] = useState({
        emailNotifications: true,
        orderUpdates: true,
        promotions: false,
        newsletter: false,
    });

    const set = (key, val) => setPrefs(f => ({ ...f, [key]: val }));

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
            toast.success('Logged out successfully');
        } catch (err) {
            toast.error('Logout failed');
        }
    };

    const sections = [
        {
            title: 'Notifications',
            icon: Bell,
            color: 'text-blue-400',
            bg: 'bg-blue-400/10',
            items: [
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive notifications via email' },
                { key: 'orderUpdates', label: 'Order Status Updates', desc: 'Get notified when your order status changes' },
                { key: 'promotions', label: 'Promotions & Deals', desc: 'Receive exclusive offers and discounts' },
                { key: 'newsletter', label: 'Newsletter', desc: 'Subscribe to our weekly newsletter' },
            ],
        },
    ];

    const quickLinks = [
        { label: 'My Profile', icon: SettingsIcon, path: '/profile' },
        { label: 'My Orders', icon: Globe, path: '/orders' },
        { label: 'My Notifications', icon: Bell, path: '/notifications' },
    ];

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

            {/* Account section */}
            <div className="glass rounded-3xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Shield size={18} className="text-black" /> Account
                </h2>
                <div className="space-y-2">
                    {quickLinks.map(({ label, icon: Icon, path }) => (
                        <button key={path} onClick={() => navigate(path)} className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-black/5 transition-colors text-left">
                            <div className="w-9 h-9 bg-black/10 rounded-xl flex items-center justify-center">
                                <Icon size={16} className="text-gray-700" />
                            </div>
                            <span className="flex-1 text-gray-900 text-sm">{label}</span>
                            <ChevronRight size={15} className="text-gray-500" />
                        </button>
                    ))}
                </div>
            </div>

            {/* Notification Preferences */}
            {sections.map(({ title, icon: Icon, color, bg, items }) => (
                <div key={title} className="glass rounded-3xl p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Icon size={18} className="text-black" /> {title}
                    </h2>
                    <div className="space-y-4">
                        {items.map(({ key, label, desc }) => (
                            <div key={key} className="flex items-center justify-between">
                                <div>
                                    <div className="text-sm font-medium text-gray-900">{label}</div>
                                    <div className="text-xs text-gray-500">{desc}</div>
                                </div>
                                <Toggle checked={prefs[key]} onChange={val => set(key, val)} />
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {/* Account Info */}
            <div className="glass rounded-3xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Account Information</h2>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-400">Email</span>
                        <span className="text-gray-900">{user?.email}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Account Type</span>
                        <span className="text-gray-900 capitalize">{user?.type ?? 'Customer'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Member Since</span>
                        <span className="text-gray-900">{user?.created_at ? new Date(user.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long' }) : 'N/A'}</span>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="glass rounded-3xl p-6 border border-red-500/10">
                <h2 className="text-xl font-bold text-gray-900 mb-4 text-red-400">Danger Zone</h2>
                <div className="space-y-3">
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium border border-red-500/20">
                        <LogOut size={16} /> Sign Out of Account
                    </button>
                </div>
            </div>
        </div>
    );
}
