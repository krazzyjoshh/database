import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import api from '../lib/axios';
import ProductCard from '../components/UI/ProductCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const PROVINCES = ['Metro Manila', 'Cebu', 'Davao', 'Laguna', 'Cavite', 'Rizal', 'Bulacan', 'Pampanga', 'Batangas', 'Iloilo'];
const BRANDS = ['MusicZone', 'Sony', 'JBL', 'Bose', 'Audio-Technica', 'Sennheiser', 'Apple', 'Samsung'];
const CONNECTIVITY = ['wireless', 'wired', 'bluetooth'];
const SORTS = [
    { value: 'created_at:desc', label: 'Newest First' },
    { value: 'price:asc', label: 'Price: Low to High' },
    { value: 'price:desc', label: 'Price: High to Low' },
    { value: 'rating:desc', label: 'Top Rated' },
    { value: 'reviews_count:desc', label: 'Most Reviews' },
];

export default function Products() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [filterOpen, setFilterOpen] = useState(false);
    const [filters, setFilters] = useState({
        category: searchParams.get('category') ?? '',
        brand: searchParams.get('brand') ?? '',
        connectivity: searchParams.get('connectivity') ?? '',
        min_price: searchParams.get('min_price') ?? '',
        max_price: searchParams.get('max_price') ?? '',
        search: searchParams.get('search') ?? '',
        sort: 'created_at:desc',
        page: 1,
    });

    useEffect(() => {
        api.get('/categories').then(({ data }) => setCategories(data.categories));
    }, []);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const [sortField, sortDir] = filters.sort.split(':');
            const params = { ...filters, sort: sortField, dir: sortDir, per_page: 12 };
            const { data } = await api.get('/products', { params });
            setProducts(data.data);
            setMeta(data.meta ?? data);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    };

    const clearFilters = () => {
        setFilters({ category: '', brand: '', connectivity: '', min_price: '', max_price: '', search: '', sort: 'created_at:desc', page: 1 });
    };

    const activeFilterCount = [filters.category, filters.brand, filters.connectivity, filters.min_price, filters.max_price, filters.search].filter(Boolean).length;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                    <p className="text-gray-400 mt-1">{meta?.total ?? 0} products found</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setFilterOpen(!filterOpen)} className="flex items-center gap-2 px-4 py-2.5 glass text-gray-900 rounded-xl hover:border-black/40 transition-colors text-sm font-medium">
                        <SlidersHorizontal size={16} />
                        Filters
                        {activeFilterCount > 0 && <span className="w-5 h-5 bg-black rounded-full text-xs flex items-center justify-center">{activeFilterCount}</span>}
                    </button>
                    <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className="px-4 py-2.5 glass text-gray-900 rounded-xl text-sm bg-transparent focus:outline-none focus:border-black border border-black/10">
                        {SORTS.map(s => <option key={s.value} value={s.value} className="bg-gray-100">{s.label}</option>)}
                    </select>
                </div>
            </div>

            {/* Search Bar */}
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="Search products, brands, models..."
                    value={filters.search}
                    onChange={e => updateFilter('search', e.target.value)}
                    className="w-full glass border border-black/10 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-black transition-colors"
                />
            </div>

            {/* Filters Panel */}
            {filterOpen && (
                <div className="glass rounded-2xl p-6 mb-8 border border-black/10">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-gray-900 font-semibold flex items-center gap-2"><Filter size={16} />Filters</h3>
                        <div className="flex gap-3">
                            {activeFilterCount > 0 && <button onClick={clearFilters} className="text-sm text-gray-400 hover:text-red-400 transition-colors">Clear All</button>}
                            <button onClick={() => setFilterOpen(false)}><X size={18} className="text-gray-400 hover:text-black" /></button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {/* Category */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Category</label>
                            <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-black">
                                <option value="">All Categories</option>
                                {categories.map(c => <option key={c.id} value={c.slug} className="bg-gray-100">{c.name}</option>)}
                            </select>
                        </div>
                        {/* Brand */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Brand</label>
                            <select value={filters.brand} onChange={e => updateFilter('brand', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-black">
                                <option value="">All Brands</option>
                                {BRANDS.map(b => <option key={b} value={b} className="bg-gray-100">{b}</option>)}
                            </select>
                        </div>
                        {/* Connectivity */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Connectivity</label>
                            <select value={filters.connectivity} onChange={e => updateFilter('connectivity', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-black">
                                <option value="">All Types</option>
                                {CONNECTIVITY.map(c => <option key={c} value={c} className="bg-gray-100">{c}</option>)}
                            </select>
                        </div>
                        {/* Min Price */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Min Price (₱)</label>
                            <input type="number" placeholder="0" value={filters.min_price} onChange={e => updateFilter('min_price', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-black" />
                        </div>
                        {/* Max Price */}
                        <div>
                            <label className="text-xs text-gray-400 mb-2 block">Max Price (₱)</label>
                            <input type="number" placeholder="99999" value={filters.max_price} onChange={e => updateFilter('max_price', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-3 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-black" />
                        </div>
                    </div>
                </div>
            )}

            {/* Active Filter Tags */}
            {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                    {filters.category && <FilterTag label={`Category: ${filters.category}`} onRemove={() => updateFilter('category', '')} />}
                    {filters.brand && <FilterTag label={`Brand: ${filters.brand}`} onRemove={() => updateFilter('brand', '')} />}
                    {filters.connectivity && <FilterTag label={`Type: ${filters.connectivity}`} onRemove={() => updateFilter('connectivity', '')} />}
                    {filters.min_price && <FilterTag label={`Min: ₱${filters.min_price}`} onRemove={() => updateFilter('min_price', '')} />}
                    {filters.max_price && <FilterTag label={`Max: ₱${filters.max_price}`} onRemove={() => updateFilter('max_price', '')} />}
                    {filters.search && <FilterTag label={`"${filters.search}"`} onRemove={() => updateFilter('search', '')} />}
                </div>
            )}

            {/* Products Grid */}
            {loading ? <LoadingSpinner size="lg" className="py-32" /> : products.length === 0 ? (
                <div className="text-center py-32">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                    <p className="text-gray-400 mb-6">Try adjusting your filters or search query</p>
                    <button onClick={clearFilters} className="px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors">Clear Filters</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map(product => <ProductCard key={product.id} product={product} />)}
                </div>
            )}

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                    {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(page => (
                        <button
                            key={page}
                            onClick={() => setFilters(prev => ({ ...prev, page }))}
                            className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${filters.page === page ? 'bg-black text-white' : 'glass text-gray-400 hover:text-black'}`}
                        >
                            {page}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function FilterTag({ label, onRemove }) {
    return (
        <span className="flex items-center gap-2 px-3 py-1.5 bg-black/10 border border-black/20 rounded-lg text-sm text-gray-700">
            {label}
            <button onClick={onRemove} className="hover:text-black transition-colors"><X size={12} /></button>
        </span>
    );
}
