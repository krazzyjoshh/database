import React, { useEffect, useState } from 'react';
import { PackageCheck, Save, Search, Truck } from 'lucide-react';
import api from '../../lib/axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'];
const paymentStatuses = ['pending', 'paid', 'failed', 'refunded'];
const money = (value) => `PHP ${Number(value ?? 0).toLocaleString()}`;

export default function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [meta, setMeta] = useState(null);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [filters, setFilters] = useState({ search: new URLSearchParams(window.location.search).get('search') ?? '', status: '' });
    const [trackingForm, setTrackingForm] = useState({ status: 'pending', payment_status: 'pending', location: '', description: '' });

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/orders', { params: filters });
            setOrders(data.data);
            setMeta(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, [filters]);

    const openOrder = async (order) => {
        const { data } = await api.get(`/admin/orders/${order.id}`);
        setSelected(data.order);
        setTrackingForm({
            status: data.order.status,
            payment_status: data.order.payment_status,
            location: '',
            description: '',
        });
    };

    const updateOrder = async (e) => {
        e.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            const { data } = await api.put(`/admin/orders/${selected.id}`, trackingForm);
            setSelected(data.order);
            toast.success('Order tracking updated');
            fetchOrders();
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to update order');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black">Orders</h1>
                <p className="mt-1 text-sm text-gray-500">Track order progress from pending to delivered.</p>
            </div>

            <section className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="relative md:col-span-2">
                        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} placeholder="Search order number, customer, email..." className="w-full rounded-xl border border-black/10 bg-gray-50 py-2.5 pl-10 pr-3 text-sm focus:border-black focus:outline-none" />
                    </div>
                    <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))} className="rounded-xl border border-black/10 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none">
                        <option value="">All status</option>
                        {statuses.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                    </select>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                <section className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm xl:col-span-3">
                    {loading ? <LoadingSpinner className="py-20" /> : (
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
                                {orders.map(order => (
                                    <tr key={order.id} onClick={() => openOrder(order)} className={`cursor-pointer border-t border-black/5 hover:bg-gray-50 ${selected?.id === order.id ? 'bg-gray-50' : ''}`}>
                                        <td className="px-4 py-3">
                                            <div className="font-bold">{order.order_number}</div>
                                            <div className="text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-500">{order.user?.name ?? order.shipping_name}</td>
                                        <td className="px-4 py-3 capitalize">{order.status.replaceAll('_', ' ')}</td>
                                        <td className="px-4 py-3 text-right font-semibold">{money(order.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </section>

                <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm xl:col-span-2">
                    {!selected ? (
                        <div className="flex min-h-80 flex-col items-center justify-center text-center text-gray-500">
                            <PackageCheck size={44} />
                            <div className="mt-3 font-semibold">Select an order</div>
                            <div className="text-sm">Order details and tracking controls will appear here.</div>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            <div>
                                <h2 className="text-xl font-black">{selected.order_number}</h2>
                                <p className="text-sm text-gray-500">{selected.shipping_name} / {selected.shipping_phone}</p>
                                <p className="mt-1 text-sm text-gray-500">{selected.shipping_address}, {selected.shipping_city}, {selected.shipping_province}</p>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-4">
                                <div className="text-sm font-bold">Items</div>
                                <div className="mt-3 space-y-2">
                                    {selected.items.map(item => (
                                        <div key={item.id} className="flex justify-between text-sm">
                                            <span>{item.product_name} x {item.quantity}</span>
                                            <span className="font-semibold">{money(item.price * item.quantity)}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-3 flex justify-between border-t border-black/10 pt-3 font-black">
                                    <span>Total</span>
                                    <span>{money(selected.total)}</span>
                                </div>
                            </div>

                            <form onSubmit={updateOrder} className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <Select label="Order Status" value={trackingForm.status} onChange={e => setTrackingForm(f => ({ ...f, status: e.target.value }))}>
                                        {statuses.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                                    </Select>
                                    <Select label="Payment" value={trackingForm.payment_status} onChange={e => setTrackingForm(f => ({ ...f, payment_status: e.target.value }))}>
                                        {paymentStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                                    </Select>
                                </div>
                                <Input label="Location" value={trackingForm.location} onChange={e => setTrackingForm(f => ({ ...f, location: e.target.value }))} placeholder="Warehouse, Hub, City..." />
                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-gray-500">Tracking Note</span>
                                    <textarea value={trackingForm.description} onChange={e => setTrackingForm(f => ({ ...f, description: e.target.value }))} rows={3} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" placeholder="Example: Parcel left sorting facility." />
                                </label>
                                <button disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-bold text-white disabled:opacity-60">
                                    <Truck size={16} />
                                    {saving ? 'Updating...' : 'Update Tracking'}
                                </button>
                            </form>

                            <div>
                                <h3 className="mb-3 text-sm font-bold">Tracking Timeline</h3>
                                <div className="space-y-3">
                                    {selected.tracking.map(track => (
                                        <div key={track.id} className="rounded-xl border border-black/10 p-3">
                                            <div className="flex items-center justify-between">
                                                <div className="font-semibold capitalize">{track.status.replaceAll('_', ' ')}</div>
                                                <div className="text-xs text-gray-500">{new Date(track.occurred_at).toLocaleString()}</div>
                                            </div>
                                            <div className="mt-1 text-sm text-gray-500">{track.description}</div>
                                            {track.location && <div className="mt-1 text-xs font-semibold text-gray-500">{track.location}</div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            </div>
            {meta && <div className="text-sm text-gray-500">Showing {orders.length} of {meta.total} orders</div>}
        </div>
    );
}

function Input({ label, ...props }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-500">{label}</span>
            <input {...props} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" />
        </label>
    );
}

function Select({ label, children, ...props }) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-500">{label}</span>
            <select {...props} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm capitalize focus:border-black focus:outline-none">
                {children}
            </select>
        </label>
    );
}
