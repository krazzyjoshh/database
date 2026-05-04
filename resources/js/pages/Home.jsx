import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Headphones, Volume2, Zap, Star, ArrowRight, Music, Wifi, Battery } from 'lucide-react';
import api from '../lib/axios';
import ProductCard from '../components/UI/ProductCard';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const HERO_HEADPHONES_PHOTO = 'https://commons.wikimedia.org/wiki/Special:FilePath/Music%20Headphones%20%28Unsplash%29.jpg?width=900';

export default function Home() {
    const [featured, setFeatured] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([api.get('/products/featured'), api.get('/categories')])
            .then(([fp, cp]) => {
                setFeatured(fp.data.products);
                setCategories(cp.data.categories);
            })
            .finally(() => setLoading(false));
    }, []);

    const features = [
        { icon: Headphones, title: 'Studio-grade Sound', desc: 'Tuned by audio engineers for clarity at any volume.' },
        { icon: Battery, title: '30+ Hour Battery', desc: 'All-day listening with rapid USB-C charging.' },
        { icon: Wifi, title: 'Active Noise Cancel', desc: 'Silence the world. Focus on the beat.' },
    ];

    const categoryIcons = { headphones: '🎧', earphones: '🎵', earbuds: '🎶', speakers: '🔊', amplifiers: '⚡', accessories: '🔌' };

    return (
        <div>
            {/* Hero */}
            <section className="relative min-h-screen flex items-center hero-gradient pt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8 animate-slide-up">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-black/10 border border-black/20 rounded-full text-sm text-gray-700">
                                <Zap size={14} className="text-black" />
                                New: MusicZone Hybrid ANC — Now Available
                            </div>
                            <h1 className="text-5xl sm:text-7xl font-black text-gray-900 leading-tight">
                                Listen,<br />
                                <span className="gradient-text">feel,</span><br />
                                and move.
                            </h1>
                            <p className="text-gray-400 text-xl leading-relaxed max-w-md">
                                Premium electronics and audio gear. Studio-grade sound, designed for every beat.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <Link to="/products" className="flex items-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-semibold hover:bg-gray-800 transition-all duration-300 glow hover:scale-105">
                                    <ShoppingBag size={20} />
                                    Shop the Collection
                                </Link>
                                <Link to="/categories" className="flex items-center gap-2 px-8 py-4 glass text-gray-900 rounded-2xl font-semibold hover:border-black/40 transition-all duration-300">
                                    Explore Categories
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                            <div className="flex items-center gap-6 pt-4">
                                {[['10K+', 'Happy Customers'], ['50+', 'Products'], ['Free', 'Shipping ₱2k+']].map(([val, label]) => (
                                    <div key={label}>
                                        <div className="text-2xl font-bold text-gray-900">{val}</div>
                                        <div className="text-xs text-gray-500">{label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative hidden lg:flex items-center justify-center">
                            <div
                                role="img"
                                aria-label="Premium headphones"
                                style={{ backgroundImage: `url(${HERO_HEADPHONES_PHOTO})` }}
                                className="w-96 h-96 rounded-full flex items-center justify-center bg-gray-100 bg-cover bg-center text-transparent overflow-hidden shadow-2xl shadow-black/10"
                            >
                            </div>
                            <div className="absolute -top-8 -right-8 glass rounded-2xl p-4 shadow-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
                                        <Music size={20} className="text-gray-900" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400">Now Playing</div>
                                        <div className="text-sm font-semibold text-gray-900">Spatial Midnight</div>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute -bottom-4 -left-4 glass rounded-2xl p-4 shadow-xl">
                                <div className="flex items-center gap-2 mb-1">
                                    <Star size={14} className="text-yellow-400 fill-yellow-400" />
                                    <span className="text-sm font-bold text-gray-900">4.9</span>
                                </div>
                                <div className="text-xs text-gray-400">234 reviews</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <div className="text-sm text-gray-700 font-medium uppercase tracking-widest mb-3">WHY MUSICZONE</div>
                        <h2 className="text-4xl font-bold text-gray-900">Built for the way you listen.</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="glass rounded-2xl p-8 text-center hover:border-black/20 transition-all duration-300 group">
                                <div className="w-16 h-16 bg-black/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-black/10 transition-colors">
                                    <Icon size={28} className="text-black" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                                <p className="text-gray-400 leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <div className="text-sm text-gray-700 font-medium uppercase tracking-widest mb-3">COLLECTIONS</div>
                            <h2 className="text-4xl font-bold text-gray-900">Find your sound.</h2>
                        </div>
                        <Link to="/categories" className="flex items-center gap-2 text-black hover:text-gray-700 transition-colors font-medium">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>
                    {loading ? <LoadingSpinner className="py-20" /> : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {categories.map(cat => (
                                <Link key={cat.id} to={`/products?category=${cat.slug}`} className="glass rounded-2xl p-6 text-center hover:border-black/20 transition-all duration-300 group hover:shadow-lg hover:shadow-black/10">
                                    <div className="text-4xl mb-3">{categoryIcons[cat.slug] ?? '🎵'}</div>
                                    <div className="font-semibold text-gray-900 text-sm group-hover:text-gray-700 transition-colors">{cat.name}</div>
                                    <div className="text-xs text-gray-500 mt-1">{cat.products_count} items</div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <div className="text-sm text-gray-700 font-medium uppercase tracking-widest mb-3">FEATURED</div>
                            <h2 className="text-4xl font-bold text-gray-900">Top Picks.</h2>
                        </div>
                        <Link to="/products" className="flex items-center gap-2 text-black hover:text-gray-700 transition-colors font-medium">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>
                    {loading ? <LoadingSpinner className="py-20" /> : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {featured.slice(0, 8).map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="glass rounded-3xl p-12 md:p-20 text-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-black/5 to-transparent rounded-3xl" />
                        <div className="relative">
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
                                Sound you'll feel.<br />
                                <span className="gradient-text">Style you'll love.</span>
                            </h2>
                            <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
                                Cash on delivery across the Philippines. Free shipping on orders over ₱2,000.
                            </p>
                            <Link to="/products" className="inline-flex items-center gap-3 px-10 py-5 bg-black text-white rounded-2xl font-bold text-lg hover:bg-gray-800 transition-all duration-300 glow hover:scale-105">
                                <ShoppingBag size={22} />
                                Shop the Collection
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
