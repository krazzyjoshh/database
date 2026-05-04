import React, { useEffect, useState } from 'react';
import { Mail, Phone, Search, UserRound } from 'lucide-react';
import api from '../../lib/axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ search: '', type: '' });

    useEffect(() => {
        setLoading(true);
        api.get('/admin/users', { params: filters })
            .then(({ data }) => {
                setUsers(data.data);
                setMeta(data);
            })
            .finally(() => setLoading(false));
    }, [filters]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black">Users</h1>
                <p className="mt-1 text-sm text-gray-500">View customers and admin accounts.</p>
            </div>

            <section className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="relative md:col-span-2">
                        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} placeholder="Search name, email, phone..." className="w-full rounded-xl border border-black/10 bg-gray-50 py-2.5 pl-10 pr-3 text-sm focus:border-black focus:outline-none" />
                    </div>
                    <select value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))} className="rounded-xl border border-black/10 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none">
                        <option value="">All users</option>
                        <option value="customer">Customers</option>
                        <option value="admin">Admins</option>
                    </select>
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
                {loading ? <LoadingSpinner className="py-20" /> : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-4 py-3">User</th>
                                <th className="px-4 py-3">Contact</th>
                                <th className="px-4 py-3">Location</th>
                                <th className="px-4 py-3">Orders</th>
                                <th className="px-4 py-3">Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-t border-black/5">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            {user.profile_picture ? (
                                                <img src={`/storage/${user.profile_picture}`} alt={user.name} className="h-10 w-10 rounded-xl object-cover" />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-sm font-bold text-white">
                                                    {(user.first_name?.[0] ?? user.name?.[0] ?? 'U').toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-bold">{user.first_name ? `${user.first_name} ${user.last_name ?? ''}` : user.name}</div>
                                                <div className="text-xs text-gray-500">Joined {new Date(user.created_at).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">
                                        <div className="flex items-center gap-2"><Mail size={13} />{user.email}</div>
                                        <div className="mt-1 flex items-center gap-2"><Phone size={13} />{user.phone ?? 'No phone'}</div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">{[user.city, user.province].filter(Boolean).join(', ') || 'Not set'}</td>
                                    <td className="px-4 py-3 font-semibold">{user.orders_count}</td>
                                    <td className="px-4 py-3">
                                        <span className={`rounded-lg px-2 py-1 text-xs font-bold uppercase ${user.type === 'admin' ? 'bg-black text-white' : 'bg-gray-100 text-gray-600'}`}>
                                            {user.type}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
            {meta && <div className="text-sm text-gray-500">Showing {users.length} of {meta.total} users</div>}
        </div>
    );
}
