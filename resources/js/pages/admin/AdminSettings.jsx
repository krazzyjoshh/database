import React from 'react';
import { BellRing, CreditCard, MapPin, ShieldCheck, Store, Truck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const settings = [
    {
        title: 'Store Profile',
        icon: Store,
        items: ['Store name and public contact details', 'Support email and hotline', 'Store address for receipts and returns'],
    },
    {
        title: 'Order Workflow',
        icon: Truck,
        items: ['Default order statuses: pending, processing, shipped, delivered', 'Tracking note templates', 'Auto-notify customer after each status change'],
    },
    {
        title: 'Payments',
        icon: CreditCard,
        items: ['Enable COD, GCash, or card checkout', 'Payment verification reminders', 'Refund status handling'],
    },
    {
        title: 'Notifications',
        icon: BellRing,
        items: ['New order alert for admin', 'Low-stock alert threshold', 'Promo message templates for customers'],
    },
    {
        title: 'Shipping',
        icon: MapPin,
        items: ['Free shipping minimum', 'Default shipping fee', 'Serviceable provinces and delivery estimate'],
    },
    {
        title: 'Security',
        icon: ShieldCheck,
        items: ['Admin account roles', 'Password policy', 'Activity log for product and order changes'],
    },
];

export default function AdminSettings() {
    const { user } = useAuth();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black">Settings</h1>
                <p className="mt-1 text-sm text-gray-500">Suggested admin settings for this ecommerce store.</p>
            </div>

            <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                    {user?.profile_picture ? (
                        <img src={`/storage/${user.profile_picture}`} alt="Admin profile" className="h-16 w-16 rounded-2xl object-cover" />
                    ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black text-2xl font-black text-white">
                            {(user?.first_name?.[0] ?? 'A').toUpperCase()}
                        </div>
                    )}
                    <div>
                        <div className="text-2xl font-black">{user?.first_name ? `${user.first_name} ${user.last_name ?? ''}` : user?.name}</div>
                        <div className="mt-1 inline-flex rounded-lg bg-black px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">Admin</div>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {settings.map(({ title, icon: Icon, items }) => (
                    <section key={title} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white">
                                <Icon size={18} />
                            </div>
                            <h2 className="text-lg font-bold">{title}</h2>
                        </div>
                        <div className="space-y-3">
                            {items.map(item => (
                                <div key={item} className="rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-600">{item}</div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
}
