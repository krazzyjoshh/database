import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, CheckCircle, Truck, Clock, XCircle, MapPin, Phone, AlertCircle } from 'lucide-react';
import api from '../lib/axios';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const statusConfig = {
    pending: { color: 'text-yellow-400', icon: Clock, label: 'Order Placed' },
    confirmed: { color: 'text-blue-400', icon: CheckCircle, label: 'Confirmed' },
    processing: { color: 'text-purple-400', icon: Package, label: 'Processing' },
    shipped: { color: 'text-indigo-400', icon: Truck, label: 'Shipped' },
    out_for_delivery: { color: 'text-orange-400', icon: Truck, label: 'Out for Delivery' },
    delivered: { color: 'text-green-400', icon: CheckCircle, label: 'Delivered' },
    cancelled: { color: 'text-red-400', icon: XCircle, label: 'Cancelled' },
};

const allSteps = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];

export default function OrderDetail() {
    const { orderNumber } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        api.get(`/orders/${orderNumber}`).then(({ data }) => setOrder(data.order)).finally(() => setLoading(false));
    }, [orderNumber]);

    const handleCancel = async () => {
        if (!confirm('Cancel this order?')) return;
        setCancelling(true);
        try {
            const { data } = await api.put(`/orders/${orderNumber}/cancel`);
            setOrder(data.order);
            toast.success('Order cancelled');
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Cannot cancel order');
        } finally {
            setCancelling(false);
        }
    };

    if (loading) return <LoadingSpinner size="lg" className="min-h-screen" />;
    if (!order) return null;

    const currentStepIdx = allSteps.indexOf(order.status);
    const isCancelled = order.status === 'cancelled';

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <div className="flex items-center gap-3 mb-8">
                <Link to="/orders" className="flex items-center gap-1 text-gray-400 hover:text-black text-sm transition-colors">
                    <ArrowLeft size={14} /> My Orders
                </Link>
                <span className="text-gray-600">/</span>
                <span className="text-gray-900 font-medium">{order.order_number}</span>
            </div>

            {/* Header */}
            <div className="glass rounded-3xl p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{order.order_number}</h1>
                        <div className="text-gray-400 text-sm mt-1">
                            Placed on {new Date(order.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                    {['pending', 'confirmed'].includes(order.status) && (
                        <button onClick={handleCancel} disabled={cancelling} className="flex items-center gap-2 px-5 py-2.5 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/10 transition-colors text-sm disabled:opacity-50">
                            <XCircle size={16} /> {cancelling ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                    )}
                </div>
            </div>

            {/* Order Tracking */}
            <div className="glass rounded-3xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Truck size={20} className="text-black" /> Order Tracking
                </h2>
                {isCancelled ? (
                    <div className="flex items-center gap-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                        <XCircle size={24} className="text-red-400 shrink-0" />
                        <div>
                            <div className="font-semibold text-red-400">Order Cancelled</div>
                            <div className="text-sm text-gray-400">This order has been cancelled.</div>
                        </div>
                    </div>
                ) : (
                    <div className="relative">
                        <div className="flex items-center justify-between">
                            {allSteps.map((step, idx) => {
                                const config = statusConfig[step];
                                const Icon = config.icon;
                                const done = idx <= currentStepIdx;
                                const active = idx === currentStepIdx;
                                return (
                                    <React.Fragment key={step}>
                                        <div className="flex flex-col items-center gap-2">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${active ? 'border-black bg-black' : done ? 'border-black bg-black/10' : 'border-gray-700 bg-transparent'}`}>
                                                <Icon size={16} className={done ? 'text-gray-700' : 'text-gray-600'} />
                                            </div>
                                            <div className={`text-xs text-center ${active ? 'text-gray-700 font-semibold' : done ? 'text-gray-400' : 'text-gray-600'}`} style={{ maxWidth: 64 }}>{config.label}</div>
                                        </div>
                                        {idx < allSteps.length - 1 && (
                                            <div className={`flex-1 h-0.5 mx-1 mb-5 ${idx < currentStepIdx ? 'bg-black' : 'bg-gray-300'}`} />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Tracking History */}
                {order.tracking?.length > 0 && (
                    <div className="mt-8 space-y-3">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">History</h3>
                        {order.tracking.map((t, i) => (
                            <div key={t.id} className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-2.5 h-2.5 rounded-full bg-black mt-1.5" />
                                    {i < order.tracking.length - 1 && <div className="w-0.5 flex-1 bg-black/10 my-1" />}
                                </div>
                                <div className="pb-3">
                                    <div className="font-medium text-gray-900 text-sm capitalize">{t.status.replace(/_/g, ' ')}</div>
                                    <div className="text-gray-400 text-sm">{t.description}</div>
                                    {t.location && <div className="text-xs text-gray-500 flex items-center gap-1 mt-1"><MapPin size={10} />{t.location}</div>}
                                    <div className="text-xs text-gray-600 mt-1">{new Date(t.occurred_at).toLocaleString('en-PH')}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Order Items */}
                <div className="glass rounded-3xl p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Order Items</h2>
                    <div className="space-y-3">
                        {order.items?.map(item => (
                            <div key={item.id} className="flex gap-3">
                                <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                                    {item.thumbnail ? <img src={`/storage/${item.thumbnail}`} alt={item.product_name} className="w-full h-full object-cover" /> : <div className="text-2xl">🎧</div>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-gray-900 line-clamp-1">{item.product_name}</div>
                                    <div className="text-xs text-gray-500">₱{Number(item.price).toLocaleString()} × {item.quantity}</div>
                                    <div className="text-sm font-bold text-gray-700">₱{(Number(item.price) * item.quantity).toLocaleString()}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-black/10 mt-4 pt-4 space-y-2">
                        <div className="flex justify-between text-sm text-gray-400">
                            <span>Subtotal</span><span>₱{Number(order.subtotal).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-400">
                            <span>Shipping</span><span>{Number(order.shipping_fee) === 0 ? 'FREE' : `₱${Number(order.shipping_fee).toLocaleString()}`}</span>
                        </div>
                        <div className="flex justify-between font-bold text-gray-900">
                            <span>Total</span><span className="text-xl">₱{Number(order.total).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Shipping & Payment */}
                <div className="glass rounded-3xl p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Shipping Details</h2>
                    <div className="space-y-3 text-sm">
                        <div className="flex items-center gap-2 text-gray-300"><Package size={14} className="text-black" /> {order.shipping_name}</div>
                        <div className="flex items-center gap-2 text-gray-300"><Phone size={14} className="text-black" /> {order.shipping_phone}</div>
                        <div className="flex items-start gap-2 text-gray-300"><MapPin size={14} className="text-black mt-0.5 shrink-0" /> {order.shipping_address}, {order.shipping_city}, {order.shipping_province}</div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-black/10">
                        <div className="text-sm text-gray-400 mb-2">Payment Method</div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">{order.payment_method === 'cod' ? '💵' : order.payment_method === 'gcash' ? '📱' : '💳'}</span>
                            <div>
                                <div className="text-gray-900 font-medium capitalize">{order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method}</div>
                                <div className={`text-xs capitalize ${order.payment_status === 'paid' ? 'text-green-400' : 'text-yellow-400'}`}>{order.payment_status}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
