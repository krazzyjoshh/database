import React, { useEffect, useState } from 'react';
import { Edit3, Filter, ImagePlus, Plus, Save, Search, X } from 'lucide-react';
import api from '../../lib/axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const emptyForm = {
    id: null,
    category_id: '',
    name: '',
    short_description: '',
    description: '',
    price: '',
    original_price: '',
    stock: '',
    sku: '',
    brand: '',
    model: '',
    color: '',
    connectivity: '',
    is_featured: false,
    is_active: true,
    thumbnail: null,
};

const money = (value) => `PHP ${Number(value ?? 0).toLocaleString()}`;

export default function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [filters, setFilters] = useState({ search: '', category_id: '', status: '', stock: '', brand: '' });

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/products', { params: filters });
            setProducts(data.data);
            setMeta(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        api.get('/admin/categories').then(({ data }) => setCategories(data.categories));
    }, []);

    useEffect(() => { fetchProducts(); }, [filters]);

    const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
    const setFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

    const openCreate = () => {
        setForm(emptyForm);
        setFormOpen(true);
    };

    const openEdit = (product) => {
        setForm({
            id: product.id,
            category_id: product.category_id ?? '',
            name: product.name ?? '',
            short_description: product.short_description ?? '',
            description: product.description ?? '',
            price: product.price ?? '',
            original_price: product.original_price ?? '',
            stock: product.stock ?? '',
            sku: product.sku ?? '',
            brand: product.brand ?? '',
            model: product.model ?? '',
            color: product.color ?? '',
            connectivity: product.connectivity ?? '',
            is_featured: Boolean(product.is_featured),
            is_active: Boolean(product.is_active),
            thumbnail: null,
        });
        setFormOpen(true);
    };

    const submitProduct = async (e) => {
        e.preventDefault();
        setSaving(true);

        const body = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (key === 'id' || value === null) return;
            body.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value);
        });

        try {
            const url = form.id ? `/admin/products/${form.id}` : '/admin/products';
            await api.post(url, body, { headers: { 'Content-Type': 'multipart/form-data' } });
            toast.success(form.id ? 'Product updated' : 'Product added');
            setFormOpen(false);
            fetchProducts();
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-black">Product List</h1>
                    <p className="mt-1 text-sm text-gray-500">Search, filter, add products, edit details, and upload product photos.</p>
                </div>
                <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-bold text-white hover:bg-gray-800">
                    <Plus size={16} />
                    Add Product
                </button>
            </div>

            <section className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                    <div className="relative md:col-span-2">
                        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input value={filters.search} onChange={e => setFilter('search', e.target.value)} placeholder="Search name, SKU, brand..." className="w-full rounded-xl border border-black/10 bg-gray-50 py-2.5 pl-10 pr-3 text-sm focus:border-black focus:outline-none" />
                    </div>
                    <select value={filters.category_id} onChange={e => setFilter('category_id', e.target.value)} className="rounded-xl border border-black/10 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none">
                        <option value="">All categories</option>
                        {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                    <select value={filters.status} onChange={e => setFilter('status', e.target.value)} className="rounded-xl border border-black/10 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none">
                        <option value="">All status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <select value={filters.stock} onChange={e => setFilter('stock', e.target.value)} className="rounded-xl border border-black/10 bg-gray-50 px-3 py-2.5 text-sm focus:outline-none">
                        <option value="">All stock</option>
                        <option value="low">Low stock</option>
                    </select>
                </div>
            </section>

            {formOpen && (
                <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-bold">{form.id ? 'Edit Product' : 'Add Product'}</h2>
                        <button onClick={() => setFormOpen(false)} className="rounded-lg p-2 text-gray-500 hover:bg-black/5"><X size={18} /></button>
                    </div>
                    <form onSubmit={submitProduct} className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <Input label="Product Name" value={form.name} onChange={e => set('name', e.target.value)} required />
                        <Select label="Category" value={form.category_id} onChange={e => set('category_id', e.target.value)} required>
                            <option value="">Select category</option>
                            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </Select>
                        <Input label="SKU" value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="Auto if blank" />
                        <Input label="Price" type="number" value={form.price} onChange={e => set('price', e.target.value)} required />
                        <Input label="Original Price" type="number" value={form.original_price} onChange={e => set('original_price', e.target.value)} />
                        <Input label="Stock" type="number" value={form.stock} onChange={e => set('stock', e.target.value)} required />
                        <Input label="Brand" value={form.brand} onChange={e => set('brand', e.target.value)} />
                        <Input label="Model" value={form.model} onChange={e => set('model', e.target.value)} />
                        <Input label="Color" value={form.color} onChange={e => set('color', e.target.value)} />
                        <Input label="Connectivity" value={form.connectivity} onChange={e => set('connectivity', e.target.value)} placeholder="wired, wireless, bluetooth" />
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-black/20 bg-gray-50 px-4 py-3 text-sm text-gray-500">
                            <ImagePlus size={18} />
                            <span>{form.thumbnail?.name ?? 'Import product photo'}</span>
                            <input type="file" accept="image/*" className="hidden" onChange={e => set('thumbnail', e.target.files?.[0] ?? null)} />
                        </label>
                        <div className="flex items-center gap-5 rounded-xl bg-gray-50 px-4 py-3">
                            <Checkbox label="Featured" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)} />
                            <Checkbox label="Active" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} />
                        </div>
                        <div className="lg:col-span-3">
                            <Input label="Short Description" value={form.short_description} onChange={e => set('short_description', e.target.value)} />
                        </div>
                        <div className="lg:col-span-3">
                            <label className="mb-2 block text-sm font-medium text-gray-500">Description</label>
                            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none" />
                        </div>
                        <div className="flex justify-end lg:col-span-3">
                            <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
                                <Save size={16} />
                                {saving ? 'Saving...' : 'Save Product'}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
                {loading ? <LoadingSpinner className="py-20" /> : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-4 py-3">Product</th>
                                <th className="px-4 py-3">Category</th>
                                <th className="px-4 py-3">Price</th>
                                <th className="px-4 py-3">Stock</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product.id} className="border-t border-black/5">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 overflow-hidden rounded-xl bg-gray-100">
                                                {product.thumbnail && <img src={`/storage/${product.thumbnail}`} alt={product.name} className="h-full w-full object-cover" />}
                                            </div>
                                            <div>
                                                <div className="font-bold">{product.name}</div>
                                                <div className="text-xs text-gray-500">{product.brand} / {product.sku}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">{product.category?.name}</td>
                                    <td className="px-4 py-3 font-semibold">{money(product.price)}</td>
                                    <td className="px-4 py-3">{product.stock}</td>
                                    <td className="px-4 py-3">{product.is_active ? 'Active' : 'Inactive'}</td>
                                    <td className="px-4 py-3 text-right">
                                        <button onClick={() => openEdit(product)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-black/5 hover:text-black">
                                            <Edit3 size={14} />
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
            {meta && <div className="text-sm text-gray-500">Showing {products.length} of {meta.total} products</div>}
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
            <select {...props} className="w-full rounded-xl border border-black/10 bg-gray-50 px-3 py-3 text-sm focus:border-black focus:outline-none">
                {children}
            </select>
        </label>
    );
}

function Checkbox({ label, ...props }) {
    return (
        <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <input type="checkbox" className="h-4 w-4 rounded border-black/20" {...props} />
            {label}
        </label>
    );
}
