import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, Clock, CheckCircle, Truck, XCircle, RefreshCw } from 'lucide-react';
import api from '../lib/axios';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const statusConfig = {
    pending: { color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20', icon: Clock, label: 'Pending' },
    confirmed: { color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', icon: CheckCircle, label: 'Confirmed' },
    processing: { color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20', icon: RefreshCw, label: 'Processing' },
    shipped: { color: 'text-indigo-400', bg: 'bg-indigo-400/10 border-indigo-400/20', icon: Truck, label: 'Shipped' },
    out_for_delivery: { color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20', icon: Truck, label: 'Out for Delivery' },
    delivered: { color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20', icon: CheckCircle, label: 'Delivered' },
    cancelled: { color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20', icon: XCircle, label: 'Cancelled' },
    refunded: { color: 'text-gray-400', bg: 'bg-gray-400/10 border-gray-400/20', icon: RefreshCw, label: 'Refunded' },
};

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [meta, setMeta] = useState(null);

    useEffect(() => {
        api.get('/orders').then(({ data }) => { setOrders(data.data); setMeta(data.meta); }).finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner size="lg" className="min-h-screen" />;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

            {orders.length === 0 ? (
                <div className="text-center py-32">
                    <div className="text-7xl mb-6">📦</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">No orders yet</h2>
                    <p className="text-gray-400 mb-8">Start shopping to place your first order!</p>
                    <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-semibold hover:bg-gray-800 transition-colors glow">
                        <Package size={20} /> Shop Now
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map(order => {
                        const status = statusConfig[order.status] ?? statusConfig.pending;
                        const StatusIcon = status.icon;
                        return (
                            <Link key={order.id} to={`/orders/${order.order_number}`} className="glass rounded-2xl p-5 flex items-center gap-5 hover:border-black/20 transition-all group">
                                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${status.bg}`}>
                                    <StatusIcon size={20} className={status.color} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className="font-bold text-gray-900 text-sm">{order.order_number}</span>
                                        <span className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${status.bg} ${status.color}`}>{status.label}</span>
                                    </div>
                                    <div className="text-gray-400 text-sm mt-1">{order.items?.length ?? 0} items · {new Date(order.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="font-bold text-gray-900 text-lg">₱{Number(order.total).toLocaleString()}</div>
                                    <div className="text-xs text-gray-500 capitalize">{order.payment_method}</div>
                                </div>
                                <ChevronRight size={18} className="text-gray-500 group-hover:text-black transition-colors" />
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
