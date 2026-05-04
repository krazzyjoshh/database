import React, { useEffect, useState } from 'react';
import { AlertTriangle, Boxes, DollarSign, PackageCheck, TrendingUp, Users } from 'lucide-react';
import api from '../../lib/axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const money = (value) => `PHP ${Number(value ?? 0).toLocaleString()}`;

export default function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/dashboard').then(({ data }) => setData(data)).finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner size="lg" className="py-32" />;

    const stats = [
        { label: 'Revenue', value: money(data.stats.revenue), icon: DollarSign },
        { label: 'Orders', value: data.stats.orders, icon: PackageCheck },
        { label: 'Pending Orders', value: data.stats.pending_orders, icon: TrendingUp },
        { label: 'Products', value: data.stats.products, icon: Boxes },
        { label: 'Customers', value: data.stats.customers, icon: Users },
        { label: 'Low Stock', value: data.stats.low_stock, icon: AlertTriangle },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-black">Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">Quick view of sales, orders, products, and inventory.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {stats.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm text-gray-500">{label}</div>
                                <div className="mt-2 text-2xl font-black">{value}</div>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black text-white">
                                <Icon size={20} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-bold">Recent Orders</h2>
                    <div className="mt-4 overflow-hidden rounded-xl border border-black/10">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-4 py-3">Order</th>
                                    <th className="px-4 py-3">Customer</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recent_orders.map(order => (
                                    <tr key={order.id} className="border-t border-black/5">
                                        <td className="px-4 py-3 font-semibold">{order.order_number}</td>
                                        <td className="px-4 py-3 text-gray-500">{order.user?.name ?? order.shipping_name}</td>
                                        <td className="px-4 py-3 capitalize">{order.status.replaceAll('_', ' ')}</td>
                                        <td className="px-4 py-3 text-right font-semibold">{money(order.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-bold">Low Stock Products</h2>
                    <div className="mt-4 space-y-3">
                        {data.low_stock_products.length === 0 ? (
                            <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">No low-stock products right now.</div>
                        ) : data.low_stock_products.map(product => (
                            <div key={product.id} className="flex items-center justify-between rounded-xl border border-black/10 p-3">
                                <div>
                                    <div className="font-semibold">{product.name}</div>
                                    <div className="text-xs text-gray-500">{product.category?.name} / {product.sku}</div>
                                </div>
                                <div className="rounded-lg bg-red-50 px-3 py-1 text-sm font-bold text-red-500">{product.stock} left</div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
