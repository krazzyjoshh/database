import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, Package, Truck, Shield, ArrowLeft, Heart, Zap, Wifi, Battery } from 'lucide-react';
import api from '../lib/axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

export default function ProductDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);

    useEffect(() => {
        api.get(`/products/${slug}`)
            .then(({ data }) => setProduct(data.product))
            .catch(() => navigate('/products'))
            .finally(() => setLoading(false));
    }, [slug]);

    const handleAddToCart = async () => {
        if (!user) { navigate('/login'); return; }
        setAddingToCart(true);
        try {
            await addToCart(product.id, qty);
            toast.success(`${product.name} added to cart!`);
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to add to cart');
        } finally {
            setAddingToCart(false);
        }
    };

    const handleBuyNow = async () => {
        if (!user) { navigate('/login'); return; }
        setAddingToCart(true);
        try {
            await addToCart(product.id, qty);
            navigate('/checkout');
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed');
            setAddingToCart(false);
        }
    };

    if (loading) return <LoadingSpinner size="lg" className="min-h-screen" />;
    if (!product) return null;

    const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-8">
                <Link to="/products" className="flex items-center gap-1 hover:text-black transition-colors">
                    <ArrowLeft size={14} /> Products
                </Link>
                <span>/</span>
                <span className="text-gray-700">{product.category?.name}</span>
                <span>/</span>
                <span className="text-gray-900 truncate">{product.name}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Image */}
                <div className="space-y-4">
                    <div className="aspect-square glass rounded-3xl flex items-center justify-center overflow-hidden relative">
                        {product.thumbnail ? (
                            <img src={`/storage/${product.thumbnail}`} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-[120px] opacity-20">🎧</div>
                        )}
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                            {product.is_featured && <span className="px-3 py-1.5 bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1"><Zap size={10} /> Featured</span>}
                            {discount > 0 && <span className="px-3 py-1.5 bg-red-500 text-gray-900 text-xs font-bold rounded-xl">-{discount}% OFF</span>}
                        </div>
                    </div>
                </div>

                {/* Info */}
                <div className="space-y-6">
                    <div>
                        <div className="text-sm text-gray-700 mb-2">{product.category?.name} · {product.brand}</div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={16} className={i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
                                ))}
                            </div>
                            <span className="text-gray-400 text-sm">{product.rating} ({product.reviews_count} reviews)</span>
                        </div>
                    </div>

                    {/* Price */}
                    <div className="glass rounded-2xl p-6">
                        <div className="flex items-end gap-3">
                            <div className="text-4xl font-black text-gray-900">₱{Number(product.price).toLocaleString()}</div>
                            {product.original_price && <div className="text-xl text-gray-500 line-through mb-1">₱{Number(product.original_price).toLocaleString()}</div>}
                            {discount > 0 && <div className="text-sm font-bold text-green-400 mb-1">Save ₱{(Number(product.original_price) - Number(product.price)).toLocaleString()}</div>}
                        </div>
                        <div className="mt-3 text-sm text-gray-400">Free shipping on orders over ₱2,000</div>
                    </div>

                    {/* Specs */}
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { label: 'Brand', value: product.brand },
                            { label: 'Model', value: product.model ?? 'N/A' },
                            { label: 'Color', value: product.color ?? 'N/A' },
                            { label: 'Connectivity', value: product.connectivity },
                        ].map(({ label, value }) => (
                            <div key={label} className="glass rounded-xl p-3">
                                <div className="text-xs text-gray-500 mb-1">{label}</div>
                                <div className="text-sm font-medium text-gray-900 capitalize">{value}</div>
                            </div>
                        ))}
                    </div>

                    {/* Stock */}
                    <div className={`text-sm font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {product.stock > 0 ? `✓ In Stock (${product.stock} available)` : '✗ Out of Stock'}
                    </div>

                    {/* Quantity */}
                    {product.stock > 0 && (
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-400 font-medium">Quantity:</div>
                            <div className="flex items-center glass rounded-xl overflow-hidden">
                                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-2 text-gray-400 hover:text-black hover:bg-black/5 transition-colors font-bold">−</button>
                                <span className="px-5 py-2 text-gray-900 font-bold min-w-[3rem] text-center">{qty}</span>
                                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-4 py-2 text-gray-400 hover:text-black hover:bg-black/5 transition-colors font-bold">+</button>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock === 0 || addingToCart}
                            className="flex-1 flex items-center justify-center gap-2 py-4 glass border border-black/20 text-gray-900 rounded-2xl font-semibold hover:bg-black/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ShoppingCart size={20} />
                            Add to Cart
                        </button>
                        <button
                            onClick={handleBuyNow}
                            disabled={product.stock === 0 || addingToCart}
                            className="flex-1 flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl font-semibold hover:bg-gray-800 transition-all glow disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Zap size={20} />
                            Buy Now
                        </button>
                    </div>

                    {/* Guarantees */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { icon: Truck, label: 'Free Shipping', sub: 'Orders ₱2k+' },
                            { icon: Shield, label: 'Warranty', sub: '1 Year' },
                            { icon: Package, label: 'Easy Returns', sub: '7 Days' },
                        ].map(({ icon: Icon, label, sub }) => (
                            <div key={label} className="glass rounded-xl p-3 text-center">
                                <Icon size={18} className="text-black mx-auto mb-2" />
                                <div className="text-xs font-medium text-gray-900">{label}</div>
                                <div className="text-xs text-gray-500">{sub}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="mt-12 glass rounded-3xl p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Product Description</h2>
                <p className="text-gray-400 leading-relaxed">{product.description}</p>
            </div>
        </div>
    );
}
