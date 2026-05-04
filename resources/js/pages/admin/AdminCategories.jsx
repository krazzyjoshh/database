import React, { useEffect, useState } from 'react';
import { Edit3, FolderPlus, Save, Search, X } from 'lucide-react';
import api from '../../lib/axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const emptyForm = { id: null, name: '', description: '', is_active: true };

export default function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(emptyForm);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/categories', { params: { search } });
            setCategories(data.categories);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCategories(); }, [search]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, is_active: form.is_active ? 1 : 0 };
            if (form.id) await api.put(`/admin/categories/${form.id}`, payload);
            else await api.post('/admin/categories', payload);
            toast.success(form.id ? 'Category updated' : 'Category added');
            setForm(emptyForm);
            fetchCategories();
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to save category');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black">Category</h1>
                <p className="mt-1 text-sm text-gray-500">Create and organize product categories.</p>
            </div>

            <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-xl font-bold"><FolderPlus size={20} /> {form.id ? 'Edit Category' : 'Add Category'}</h2>
                    {form.id && <button onClick={() => setForm(emptyForm)} className="rounded-lg p-2 text-gray-500 hover:bg-black/5"><X size={18} /></button>}
                </div>
                <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Category name" className="rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" />
                    <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" className="rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none md:col-span-2" />
                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 text-sm text-gray-600">
                            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                            Active
                        </label>
                        <button disabled={saving} className="ml-auto flex items-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-bold text-white disabled:opacity-60">
                            <Save size={15} />
                            Save
                        </button>
                    </div>
                </form>
            </section>

            <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold">Categories</h2>
                    <div className="relative w-80">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search categories..." className="w-full rounded-xl border border-black/10 bg-gray-50 py-2.5 pl-10 pr-3 text-sm focus:border-black focus:outline-none" />
                    </div>
                </div>
                {loading ? <LoadingSpinner className="py-16" /> : (
                    <div className="overflow-hidden rounded-xl border border-black/10">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Slug</th>
                                    <th className="px-4 py-3">Products</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map(category => (
                                    <tr key={category.id} className="border-t border-black/5">
                                        <td className="px-4 py-3 font-semibold">{category.name}</td>
                                        <td className="px-4 py-3 text-gray-500">{category.slug}</td>
                                        <td className="px-4 py-3">{category.products_count}</td>
                                        <td className="px-4 py-3">{category.is_active ? 'Active' : 'Inactive'}</td>
                                        <td className="px-4 py-3 text-right">
                                            <button onClick={() => setForm({ id: category.id, name: category.name, description: category.description ?? '', is_active: Boolean(category.is_active) })} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-black/5 hover:text-black">
                                                <Edit3 size={14} />
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
