import React, { useEffect, useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import api from '../../lib/axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const emptyForm = {
    target_type: 'all_customers',
    user_id: '',
    title: '',
    message: '',
    type: 'promo',
    link: '/products',
};

export default function AdminMessages() {
    const [messages, setMessages] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [form, setForm] = useState(emptyForm);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/messages');
            setMessages(data.messages.data);
            setCustomers(data.customers);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMessages(); }, []);

    const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    const submit = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            await api.post('/admin/messages', form);
            toast.success('Message sent to user notifications');
            setForm(emptyForm);
            fetchMessages();
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black">Messages</h1>
                <p className="mt-1 text-sm text-gray-500">Send sale, promo, and store updates directly to user notifications.</p>
            </div>

            <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <h2 className="mb-5 flex items-center gap-2 text-xl font-bold"><Megaphone size={20} /> New Message</h2>
                <form onSubmit={submit} className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-gray-500">Send To</span>
                        <select value={form.target_type} onChange={e => set('target_type', e.target.value)} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none">
                            <option value="all_customers">All customers</option>
                            <option value="all_users">All users</option>
                            <option value="single_user">One user</option>
                        </select>
                    </label>
                    {form.target_type === 'single_user' && (
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-gray-500">Customer</span>
                            <select value={form.user_id} onChange={e => set('user_id', e.target.value)} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none">
                                <option value="">Select customer</option>
                                {customers.map(customer => (
                                    <option key={customer.id} value={customer.id}>{customer.first_name} {customer.last_name} / {customer.email}</option>
                                ))}
                            </select>
                        </label>
                    )}
                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-gray-500">Notification Type</span>
                        <select value={form.type} onChange={e => set('type', e.target.value)} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none">
                            <option value="promo">Promo</option>
                            <option value="info">Info</option>
                            <option value="success">Success</option>
                            <option value="warning">Warning</option>
                            <option value="system">System</option>
                        </select>
                    </label>
                    <label className="block lg:col-span-2">
                        <span className="mb-2 block text-sm font-medium text-gray-500">Title</span>
                        <input required value={form.title} onChange={e => set('title', e.target.value)} placeholder="Example: Weekend Headphone Sale" className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" />
                    </label>
                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-gray-500">Link</span>
                        <input value={form.link} onChange={e => set('link', e.target.value)} placeholder="/products" className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" />
                    </label>
                    <label className="block lg:col-span-3">
                        <span className="mb-2 block text-sm font-medium text-gray-500">Message</span>
                        <textarea required value={form.message} onChange={e => set('message', e.target.value)} rows={4} placeholder="Tell customers about a sale, restock, or store update." className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" />
                    </label>
                    <div className="flex justify-end lg:col-span-3">
                        <button disabled={sending} className="flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
                            <Send size={16} />
                            {sending ? 'Sending...' : 'Send Message'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-xl font-bold">Recent Sent Messages</h2>
                {loading ? <LoadingSpinner className="py-16" /> : (
                    <div className="space-y-3">
                        {messages.map(message => (
                            <div key={message.id} className="rounded-xl border border-black/10 p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="font-bold">{message.title}</div>
                                        <div className="mt-1 text-sm text-gray-500">{message.message}</div>
                                    </div>
                                    <div className="shrink-0 rounded-lg bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">{message.sent_count} sent</div>
                                </div>
                                <div className="mt-3 text-xs text-gray-500">
                                    Target: {message.target_type.replaceAll('_', ' ')} / Type: {message.type} / {new Date(message.created_at).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
