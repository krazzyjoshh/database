import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Truck, Package, MapPin, Phone, User, ArrowRight, ChevronDown } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const PROVINCES = ['Metro Manila', 'Cebu', 'Davao', 'Laguna', 'Cavite', 'Rizal', 'Bulacan', 'Pampanga', 'Batangas', 'Iloilo', 'Negros Occidental', 'Pampanga', 'Pangasinan', 'Quezon', 'Zambales'];

export default function Checkout() {
    const { cart, fetchCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        payment_method: 'cod',
        shipping_name: user ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() : '',
        shipping_phone: user?.phone ?? '',
        shipping_address: user?.address ?? '',
        shipping_city: user?.city ?? '',
        shipping_province: user?.province ?? '',
        notes: '',
    });

    if (!cart) return <LoadingSpinner size="lg" className="min-h-screen" />;
    const items = cart.items ?? [];
    if (items.length === 0) { navigate('/cart'); return null; }

    const subtotal = items.reduce((s, item) => s + Number(item.product?.price ?? 0) * item.quantity, 0);
    const shippingFee = subtotal >= 2000 ? 0 : 99;
    const total = subtotal + shippingFee;

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/orders', form);
            await fetchCart();
            toast.success('Order placed successfully! 🎉');
            navigate(`/orders/${data.order.order_number}`);
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    const paymentMethods = [
        { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
        { value: 'gcash', label: 'GCash', icon: '📱', desc: 'Pay via GCash digital wallet' },
        { value: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, etc.' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Shipping Info */}
                        <div className="glass rounded-3xl p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                                <MapPin size={20} className="text-black" /> Shipping Information
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-400 block mb-2">Full Name *</label>
                                    <input required type="text" value={form.shipping_name} onChange={e => set('shipping_name', e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-black transition-colors" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 block mb-2">Phone Number *</label>
                                    <input required type="tel" value={form.shipping_phone} onChange={e => set('shipping_phone', e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-black transition-colors" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 block mb-2">Province *</label>
                                    <select required value={form.shipping_province} onChange={e => set('shipping_province', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-black transition-colors">
                                        <option value="">Select Province</option>
                                        {PROVINCES.map(p => <option key={p} value={p} className="bg-gray-100">{p}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 block mb-2">City / Municipality *</label>
                                    <input required type="text" value={form.shipping_city} onChange={e => set('shipping_city', e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-black transition-colors" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="text-sm text-gray-400 block mb-2">Street Address *</label>
                                    <input required type="text" value={form.shipping_address} onChange={e => set('shipping_address', e.target.value)} placeholder="House no., Street, Barangay" className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="text-sm text-gray-400 block mb-2">Order Notes (optional)</label>
                                    <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Special instructions for delivery..." rows={3} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors resize-none" />
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="glass rounded-3xl p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                                <CreditCard size={20} className="text-black" /> Payment Method
                            </h2>
                            <div className="space-y-3">
                                {paymentMethods.map(({ value, label, icon, desc }) => (
                                    <label key={value} className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${form.payment_method === value ? 'border-black bg-black/10' : 'border-black/10 hover:border-black/20'}`}>
                                        <input type="radio" name="payment_method" value={value} checked={form.payment_method === value} onChange={e => set('payment_method', e.target.value)} className="sr-only" />
                                        <div className="text-2xl">{icon}</div>
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{label}</div>
                                            <div className="text-xs text-gray-400">{desc}</div>
                                        </div>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${form.payment_method === value ? 'border-black' : 'border-gray-500'}`}>
                                            {form.payment_method === value && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div>
                        <div className="glass rounded-3xl p-6 sticky top-24">
                            <h3 className="text-xl font-bold text-gray-900 mb-5">Order Summary</h3>
                            <div className="space-y-3 mb-5 max-h-64 overflow-y-auto">
                                {items.map(item => (
                                    <div key={item.id} className="flex gap-3">
                                        <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                                            {item.product?.thumbnail ? <img src={`/storage/${item.product.thumbnail}`} alt={item.product?.name} className="w-full h-full object-cover" /> : <div className="text-2xl">🎧</div>}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-gray-900 line-clamp-1">{item.product?.name}</div>
                                            <div className="text-xs text-gray-500">Qty: {item.quantity}</div>
                                            <div className="text-sm font-bold text-gray-700">₱{(Number(item.product?.price ?? 0) * item.quantity).toLocaleString()}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-black/10 pt-4 space-y-2">
                                <div className="flex justify-between text-sm text-gray-400">
                                    <span>Subtotal</span><span>₱{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-400">
                                    <span>Shipping</span><span className={shippingFee === 0 ? 'text-green-400' : ''}>{shippingFee === 0 ? 'FREE' : `₱${shippingFee}`}</span>
                                </div>
                                <div className="flex justify-between font-bold text-gray-900 text-lg pt-2 border-t border-black/10">
                                    <span>Total</span><span>₱{total.toLocaleString()}</span>
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="mt-5 w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition-all glow disabled:opacity-60">
                                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Package size={18} />Place Order</>}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
