import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/UI/LoadingSpinner';

export default function Cart() {
    const { cart, updateItem, removeItem, clearCart } = useCart();
    const navigate = useNavigate();

    if (!cart) return <LoadingSpinner size="lg" className="min-h-screen" />;

    const items = cart.items ?? [];
    const subtotal = items.reduce((s, item) => s + Number(item.product?.price ?? 0) * item.quantity, 0);
    const shippingFee = subtotal > 0 && subtotal < 2000 ? 99 : 0;
    const total = subtotal + shippingFee;

    const handleUpdate = async (itemId, qty) => {
        try { await updateItem(itemId, qty); }
        catch (err) { toast.error(err?.response?.data?.message ?? 'Update failed'); }
    };

    const handleRemove = async (itemId) => {
        try { await removeItem(itemId); toast.success('Item removed'); }
        catch { toast.error('Failed to remove item'); }
    };

    if (items.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
                <div className="text-center py-32">
                    <div className="text-8xl mb-6">🛒</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">Your cart is empty</h2>
                    <p className="text-gray-400 mb-8">Add some amazing products to your cart</p>
                    <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-semibold hover:bg-gray-800 transition-colors glow">
                        <ShoppingBag size={20} /> Browse Products
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Shopping Cart <span className="text-gray-700 ml-2">({items.length})</span></h1>
                <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors">
                    <Trash2 size={14} /> Clear All
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Items */}
                <div className="lg:col-span-2 space-y-4">
                    {items.map(item => (
                        <div key={item.id} className="glass rounded-2xl p-4 flex gap-4 hover:border-black/20 transition-colors">
                            <Link to={`/products/${item.product?.slug}`} className="shrink-0">
                                <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                                    {item.product?.thumbnail ? (
                                        <img src={`/storage/${item.product.thumbnail}`} alt={item.product?.name} className="w-full h-full object-cover" />
                                    ) : <div className="text-4xl">🎧</div>}
                                </div>
                            </Link>
                            <div className="flex-1 min-w-0">
                                <Link to={`/products/${item.product?.slug}`} className="font-semibold text-gray-900 hover:text-gray-700 transition-colors line-clamp-1">{item.product?.name}</Link>
                                <div className="text-xs text-gray-500 mt-1">{item.product?.brand} · {item.product?.connectivity}</div>
                                <div className="text-lg font-bold text-gray-900 mt-2">₱{Number(item.product?.price ?? 0).toLocaleString()}</div>
                            </div>
                            <div className="flex flex-col items-end justify-between shrink-0">
                                <button onClick={() => handleRemove(item.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                                <div>
                                    <div className="text-xs text-gray-400 text-right mb-1">Subtotal</div>
                                    <div className="font-bold text-gray-700 text-right">₱{(Number(item.product?.price ?? 0) * item.quantity).toLocaleString()}</div>
                                </div>
                                <div className="flex items-center glass rounded-xl overflow-hidden mt-2">
                                    <button onClick={() => item.quantity > 1 ? handleUpdate(item.id, item.quantity - 1) : handleRemove(item.id)} className="px-3 py-1.5 text-gray-400 hover:text-black hover:bg-black/5 transition-colors">
                                        <Minus size={14} />
                                    </button>
                                    <span className="px-3 text-gray-900 font-bold text-sm min-w-[2rem] text-center">{item.quantity}</span>
                                    <button onClick={() => handleUpdate(item.id, item.quantity + 1)} className="px-3 py-1.5 text-gray-400 hover:text-black hover:bg-black/5 transition-colors">
                                        <Plus size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Summary */}
                <div>
                    <div className="glass rounded-3xl p-6 sticky top-24">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h3>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-400 text-sm">
                                <span>Subtotal ({items.length} items)</span>
                                <span>₱{subtotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-gray-400 text-sm">
                                <span>Shipping</span>
                                <span className={shippingFee === 0 ? 'text-green-400' : ''}>{shippingFee === 0 ? 'FREE ✓' : `₱${shippingFee}`}</span>
                            </div>
                            {subtotal < 2000 && subtotal > 0 && (
                                <div className="text-xs text-gray-500 bg-black/10 border border-black/20 rounded-xl p-3">
                                    Add ₱{(2000 - subtotal).toLocaleString()} more for free shipping!
                                </div>
                            )}
                            <div className="border-t border-black/10 pt-3 flex justify-between font-bold text-gray-900">
                                <span>Total</span>
                                <span className="text-xl">₱{total.toLocaleString()}</span>
                            </div>
                        </div>
                        <button onClick={() => navigate('/checkout')} className="w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition-all glow">
                            Proceed to Checkout <ArrowRight size={18} />
                        </button>
                        <Link to="/products" className="block text-center mt-3 text-sm text-gray-400 hover:text-black transition-colors">Continue Shopping</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
