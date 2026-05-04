import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart, Zap } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
    const { addToCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleAddToCart = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }
        try {
            await addToCart(product.id);
            toast.success(`${product.name} added to cart!`);
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to add to cart');
        }
    };

    const discount = product.original_price
        ? Math.round((1 - product.price / product.original_price) * 100)
        : 0;

    return (
        <Link to={`/products/${product.slug}`} className="product-card group block glass rounded-2xl overflow-hidden hover:border-black/20 transition-all duration-300 hover:shadow-lg hover:shadow-black/10">
            {/* Image */}
            <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-100 overflow-hidden">
                {product.thumbnail ? (
                    <img src={`/storage/${product.thumbnail}`} alt={product.name} className="product-image w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="text-6xl opacity-20">🎧</div>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1">
                    {product.is_featured && (
                        <span className="px-2 py-1 bg-black text-white text-xs font-bold rounded-lg flex items-center gap-1">
                            <Zap size={10} /> Featured
                        </span>
                    )}
                    {discount > 0 && (
                        <span className="px-2 py-1 bg-red-500 text-gray-900 text-xs font-bold rounded-lg">-{discount}%</span>
                    )}
                    {product.stock === 0 && (
                        <span className="px-2 py-1 bg-gray-600 text-gray-900 text-xs rounded-lg">Out of Stock</span>
                    )}
                </div>

                {/* Quick Add Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                    <button
                        onClick={handleAddToCart}
                        disabled={product.stock === 0}
                        className="flex items-center gap-2 px-5 py-2.5 bg-black text-white rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ShoppingCart size={16} />
                        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>

            {/* Info */}
            <div className="p-4">
                <div className="text-xs text-gray-700 mb-1">{product.category?.name} · {product.brand}</div>
                <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 group-hover:text-gray-700 transition-colors line-clamp-2">
                    {product.name}
                </h3>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-3">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-gray-400">{product.rating} ({product.reviews_count})</span>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="font-bold text-gray-900 text-lg">₱{Number(product.price).toLocaleString()}</div>
                        {product.original_price && (
                            <div className="text-xs text-gray-500 line-through">₱{Number(product.original_price).toLocaleString()}</div>
                        )}
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-lg ${product.connectivity === 'wireless' || product.connectivity === 'bluetooth' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                        {product.connectivity}
                    </div>
                </div>
            </div>
        </Link>
    );
}
