import React from 'react';
import { Link } from 'react-router-dom';
import { Music, Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-black/10 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center">
                                <Music size={18} className="text-gray-900" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">Music<span className="gradient-text">Zone</span></span>
                        </Link>
                        <p className="text-gray-500 text-sm leading-relaxed mb-6">
                            Premium electronics and audio gear. Studio-grade sound, designed for every beat. Cash on delivery across the Philippines.
                        </p>
                        <div className="flex items-center gap-3">
                            {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-black/5 flex items-center justify-center text-gray-400 hover:text-black hover:bg-black/10 transition-colors">
                                    <Icon size={16} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-gray-900 font-semibold mb-4">Quick Links</h4>
                        <div className="space-y-3">
                            {[['Home', '/'], ['Products', '/products'], ['Categories', '/categories'], ['My Orders', '/orders'], ['Cart', '/cart']].map(([label, to]) => (
                                <Link key={to} to={to} className="block text-gray-500 hover:text-black text-sm transition-colors">{label}</Link>
                            ))}
                        </div>
                    </div>

                    {/* Categories */}
                    <div>
                        <h4 className="text-gray-900 font-semibold mb-4">Categories</h4>
                        <div className="space-y-3">
                            {['Headphones', 'Earphones', 'Earbuds', 'Speakers', 'Amplifiers', 'Accessories'].map(cat => (
                                <Link key={cat} to={`/products?category=${cat.toLowerCase()}`} className="block text-gray-500 hover:text-black text-sm transition-colors">{cat}</Link>
                            ))}
                        </div>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-gray-900 font-semibold mb-4">Contact</h4>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-gray-500 text-sm">
                                <Mail size={14} className="text-black shrink-0" />
                                support@musiczone.ph
                            </div>
                            <div className="flex items-center gap-3 text-gray-500 text-sm">
                                <Phone size={14} className="text-black shrink-0" />
                                +63 900 123 4567
                            </div>
                            <div className="flex items-center gap-3 text-gray-500 text-sm">
                                <MapPin size={14} className="text-black shrink-0" />
                                Makati City, Metro Manila, PH
                            </div>
                        </div>
                        <div className="mt-6 p-4 bg-black/10 border border-black/20 rounded-xl">
                            <div className="text-sm text-gray-700 font-medium">Free Shipping</div>
                            <div className="text-xs text-gray-500 mt-1">On orders over ₱2,000</div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 pt-6 border-t border-black/10 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-gray-600 text-sm">© 2026 MusicZone · All rights reserved.</div>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-gray-600 hover:text-gray-400 text-sm transition-colors">Privacy Policy</a>
                        <a href="#" className="text-gray-600 hover:text-gray-400 text-sm transition-colors">Terms of Service</a>
                        <a href="#" className="text-gray-600 hover:text-gray-400 text-sm transition-colors">Returns</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
