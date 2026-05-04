import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../lib/axios';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const categoryIcons = { headphones: '🎧', earphones: '🎵', earbuds: '🎶', speakers: '🔊', amplifiers: '⚡', accessories: '🔌' };
const categoryBgs = {
    headphones: 'from-purple-900/40 to-purple-800/20',
    earphones: 'from-blue-900/40 to-blue-800/20',
    earbuds: 'from-pink-900/40 to-pink-800/20',
    speakers: 'from-green-900/40 to-green-800/20',
    amplifiers: 'from-yellow-900/40 to-yellow-800/20',
    accessories: 'from-gray-900/40 to-gray-800/20',
};

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/categories').then(({ data }) => setCategories(data.categories)).finally(() => setLoading(false));
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <div className="mb-12">
                <div className="text-sm text-gray-700 font-medium uppercase tracking-widest mb-3">BROWSE BY</div>
                <h1 className="text-4xl font-bold text-gray-900">All Categories</h1>
                <p className="text-gray-400 mt-2">Explore our wide range of premium audio products.</p>
            </div>

            {loading ? <LoadingSpinner size="lg" className="py-32" /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categories.map(cat => (
                        <Link key={cat.id} to={`/products?category=${cat.slug}`} className={`group glass rounded-3xl p-8 bg-gradient-to-br ${categoryBgs[cat.slug] ?? 'from-gray-900/40 to-gray-800/20'} hover:border-black/20 transition-all duration-300 hover:shadow-xl hover:shadow-black/10`}>
                            <div className="flex items-start justify-between mb-6">
                                <div className="text-6xl">{categoryIcons[cat.slug] ?? '🎵'}</div>
                                <div className="flex items-center gap-1 text-gray-700 group-hover:gap-3 transition-all">
                                    <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">Shop Now</span>
                                    <ArrowRight size={20} />
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-gray-700 transition-colors">{cat.name}</h2>
                            <p className="text-gray-400 text-sm leading-relaxed mb-4">{cat.description}</p>
                            <div className="text-sm text-gray-500">{cat.products_count} products available</div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
