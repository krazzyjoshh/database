import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Music, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    if (user) {
        navigate(location.state?.from ?? '/');
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(form.email, form.password);
            toast.success('Welcome back!');
            navigate(location.state?.from ?? '/');
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-16">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center glow">
                            <Music size={22} className="text-gray-900" />
                        </div>
                        <span className="text-2xl font-bold text-gray-900">Music<span className="gradient-text">Zone</span></span>
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h1>
                    <p className="text-gray-400">Sign in to continue shopping</p>
                </div>

                <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 space-y-5">
                    <div>
                        <label className="text-sm text-gray-400 mb-2 block">Email Address</label>
                        <div className="relative">
                            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" className="w-full bg-black/5 border border-black/10 rounded-xl pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 mb-2 block">Password</label>
                        <div className="relative">
                            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" className="w-full bg-black/5 border border-black/10 rounded-xl pl-11 pr-12 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black transition-colors">
                                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-4 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-all disabled:opacity-60 glow">
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Sign In</span><ArrowRight size={18} /></>}
                    </button>
                    <div className="text-center text-sm">
                        <span className="text-gray-400">Don't have an account? </span>
                        <Link to="/register" className="text-gray-700 hover:text-black font-medium transition-colors">Sign Up</Link>
                    </div>
                </form>

                {/* Demo credentials */}
                <div className="mt-4 glass rounded-2xl p-4 text-center">
                    <div className="text-xs text-gray-500 mb-1">Demo credentials</div>
                    <div className="text-xs text-gray-400">juan@example.com / password</div>
                </div>
            </div>
        </div>
    );
}
