import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Check, CheckCheck, Trash2, Package, Tag, Info } from 'lucide-react';
import api from '../lib/axios';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const typeConfig = {
    order: { icon: Package, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    promo: { icon: Tag, color: 'text-gray-700', bg: 'bg-black/10' },
    system: { icon: Info, color: 'text-gray-400', bg: 'bg-gray-400/10' },
    info: { icon: Info, color: 'text-gray-400', bg: 'bg-gray-400/10' },
};

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = () => {
        api.get('/notifications').then(({ data }) => setNotifications(data.data)).finally(() => setLoading(false));
    };

    useEffect(() => { fetchNotifications(); }, []);

    const markRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(ns => ns.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch { toast.error('Failed to mark as read'); }
    };

    const markAllRead = async () => {
        try {
            await api.put('/notifications/mark-all-read');
            setNotifications(ns => ns.map(n => ({ ...n, is_read: true })));
            toast.success('All notifications marked as read');
        } catch { toast.error('Failed to update notifications'); }
    };

    const deleteNotif = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications(ns => ns.filter(n => n.id !== id));
        } catch { toast.error('Failed to delete'); }
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    if (loading) return <LoadingSpinner size="lg" className="min-h-screen" />;

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
                    {unreadCount > 0 && <p className="text-sm text-gray-400 mt-1">{unreadCount} unread</p>}
                </div>
                {unreadCount > 0 && (
                    <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 glass text-sm text-gray-700 rounded-xl hover:bg-black/5 transition-colors">
                        <CheckCheck size={15} /> Mark all read
                    </button>
                )}
            </div>

            {notifications.length === 0 ? (
                <div className="text-center py-32">
                    <div className="text-7xl mb-6">🔔</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">No notifications</h2>
                    <p className="text-gray-400">You're all caught up!</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {notifications.map(notif => {
                        const cfg = typeConfig[notif.type] ?? typeConfig.info;
                        const Icon = cfg.icon;
                        return (
                            <div key={notif.id} className={`glass rounded-2xl p-4 flex gap-4 transition-all ${!notif.is_read ? 'border-black/20' : 'opacity-70'}`}>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cfg.bg}`}>
                                    <Icon size={18} className={cfg.color} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className={`font-semibold text-sm ${!notif.is_read ? 'text-gray-900' : 'text-gray-300'}`}>{notif.title}</div>
                                            <div className="text-gray-400 text-sm mt-0.5">{notif.message}</div>
                                        </div>
                                        {!notif.is_read && <div className="w-2 h-2 rounded-full bg-black mt-1.5 shrink-0" />}
                                    </div>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-xs text-gray-600">
                                            {new Date(notif.created_at).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        {notif.link && <Link to={notif.link} className="text-xs text-gray-700 hover:text-black transition-colors">View →</Link>}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 shrink-0">
                                    {!notif.is_read && (
                                        <button onClick={() => markRead(notif.id)} title="Mark as read" className="text-gray-500 hover:text-gray-700 transition-colors">
                                            <Check size={15} />
                                        </button>
                                    )}
                                    <button onClick={() => deleteNotif(notif.id)} title="Delete" className="text-gray-500 hover:text-red-400 transition-colors">
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
