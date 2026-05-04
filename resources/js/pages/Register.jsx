import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Music, User, Mail, Lock, Eye, EyeOff, Phone, MapPin, Calendar, ChevronDown, ArrowRight, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const PROVINCES = ['Metro Manila', 'Abra', 'Agusan del Norte', 'Agusan del Sur', 'Aklan', 'Albay', 'Antique', 'Apayao', 'Aurora', 'Basilan', 'Bataan', 'Batanes', 'Batangas', 'Benguet', 'Biliran', 'Bohol', 'Bukidnon', 'Bulacan', 'Cagayan', 'Camarines Norte', 'Camarines Sur', 'Camiguin', 'Capiz', 'Catanduanes', 'Cavite', 'Cebu', 'Compostela Valley', 'Cotabato', 'Davao del Norte', 'Davao del Sur', 'Davao Oriental', 'Dinagat Islands', 'Eastern Samar', 'Guimaras', 'Ifugao', 'Ilocos Norte', 'Ilocos Sur', 'Iloilo', 'Isabela', 'Kalinga', 'La Union', 'Laguna', 'Lanao del Norte', 'Lanao del Sur', 'Leyte', 'Maguindanao', 'Marinduque', 'Masbate', 'Misamis Occidental', 'Misamis Oriental', 'Mountain Province', 'Negros Occidental', 'Negros Oriental', 'Northern Samar', 'Nueva Ecija', 'Nueva Vizcaya', 'Occidental Mindoro', 'Oriental Mindoro', 'Palawan', 'Pampanga', 'Pangasinan', 'Quezon', 'Quirino', 'Rizal', 'Romblon', 'Samar', 'Sarangani', 'Siquijor', 'Sorsogon', 'South Cotabato', 'Southern Leyte', 'Sultan Kudarat', 'Sulu', 'Surigao del Norte', 'Surigao del Sur', 'Tarlac', 'Tawi-Tawi', 'Zambales', 'Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay'];

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({
        first_name: '', last_name: '', middle_initial: '', email: '',
        phone: '', password: '', password_confirmation: '', city: '',
        province: '', address: '', gender: '', birthdate: '',
    });
    const [errors, setErrors] = useState({});

    const set = (key, val) => {
        setForm(f => ({ ...f, [key]: val }));
        if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
    };

    const validateStep1 = () => {
        const e = {};
        if (!form.first_name.trim()) e.first_name = 'First name is required';
        if (!form.last_name.trim()) e.last_name = 'Last name is required';
        if (!form.email.trim()) e.email = 'Email is required';
        if (!form.phone.trim()) e.phone = 'Phone number is required';
        if (!form.password) e.password = 'Password is required';
        if (form.password !== form.password_confirmation) e.password_confirmation = 'Passwords do not match';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step === 1) { if (validateStep1()) setStep(2); return; }
        const e2 = {};
        if (!form.city.trim()) e2.city = 'City is required';
        if (!form.province) e2.province = 'Province is required';
        setErrors(e2);
        if (Object.keys(e2).length > 0) return;

        setLoading(true);
        try {
            await register(form);
            toast.success('Account created successfully!');
            navigate('/');
        } catch (err) {
            const data = err?.response?.data;
            if (data?.errors) setErrors(data.errors);
            else toast.error(data?.message ?? 'Registration failed');
            if (step === 2) setStep(1);
        } finally {
            setLoading(false);
        }
    };

    const InputField = ({ label, icon: Icon, error, ...props }) => (
        <div>
            <label className="text-sm text-gray-400 mb-2 block">{label}</label>
            <div className="relative">
                {Icon && <Icon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />}
                <input {...props} className={`w-full bg-black/5 border ${error ? 'border-red-500' : 'border-black/10'} rounded-xl ${Icon ? 'pl-11' : 'pl-4'} pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors`} />
            </div>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-16 pb-12">
            <div className="w-full max-w-lg">
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center glow">
                            <Music size={22} className="text-gray-900" />
                        </div>
                        <span className="text-2xl font-bold text-gray-900">Music<span className="gradient-text">Zone</span></span>
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
                    <p className="text-gray-400">Join MusicZone today</p>
                </div>

                {/* Steps */}
                <div className="flex items-center gap-4 mb-8">
                    {[1, 2].map(s => (
                        <React.Fragment key={s}>
                            <div className={`flex items-center gap-2 ${step >= s ? 'text-gray-700' : 'text-gray-600'}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s ? 'bg-black text-white' : 'bg-black/10 text-gray-500'}`}>{s}</div>
                                <span className="text-sm">{s === 1 ? 'Personal Info' : 'Location'}</span>
                            </div>
                            {s === 1 && <div className={`flex-1 h-0.5 ${step > 1 ? 'bg-black' : 'bg-black/10'}`} />}
                        </React.Fragment>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 space-y-5">
                    {step === 1 ? (
                        <>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-1">
                                    <InputField label="First Name *" type="text" placeholder="Juan" value={form.first_name} onChange={e => set('first_name', e.target.value)} error={errors.first_name} />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-2 block">M.I.</label>
                                    <input type="text" maxLength={5} placeholder="D." value={form.middle_initial} onChange={e => set('middle_initial', e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl px-3 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                                </div>
                                <div className="col-span-1">
                                    <InputField label="Last Name *" type="text" placeholder="Dela Cruz" value={form.last_name} onChange={e => set('last_name', e.target.value)} error={errors.last_name} />
                                </div>
                            </div>
                            <InputField label="Email Address *" icon={Mail} type="email" placeholder="juan@example.com" value={form.email} onChange={e => set('email', e.target.value)} error={errors.email} />
                            <InputField label="Phone Number *" icon={Phone} type="tel" placeholder="09XX XXX XXXX" value={form.phone} onChange={e => set('phone', e.target.value)} error={errors.phone} />
                            <div>
                                <label className="text-sm text-gray-400 mb-2 block">Password *</label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                    <input type={showPass ? 'text' : 'password'} placeholder="Minimum 8 characters" value={form.password} onChange={e => set('password', e.target.value)} className={`w-full bg-black/5 border ${errors.password ? 'border-red-500' : 'border-black/10'} rounded-xl pl-11 pr-12 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors`} />
                                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black">
                                        {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                            </div>
                            <InputField label="Confirm Password *" icon={Lock} type="password" placeholder="Repeat password" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} error={errors.password_confirmation} />
                        </>
                    ) : (
                        <>
                            <div>
                                <label className="text-sm text-gray-400 mb-2 block">Province *</label>
                                <select value={form.province} onChange={e => set('province', e.target.value)} className={`w-full bg-gray-100 border ${errors.province ? 'border-red-500' : 'border-black/10'} rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-black transition-colors`}>
                                    <option value="">Select Province</option>
                                    {PROVINCES.map(p => <option key={p} value={p} className="bg-gray-100">{p}</option>)}
                                </select>
                                {errors.province && <p className="text-red-400 text-xs mt-1">{errors.province}</p>}
                            </div>
                            <InputField label="City / Municipality *" icon={MapPin} type="text" placeholder="Your city" value={form.city} onChange={e => set('city', e.target.value)} error={errors.city} />
                            <div>
                                <label className="text-sm text-gray-400 mb-2 block">Street Address</label>
                                <input type="text" placeholder="House / Unit no., Street" value={form.address} onChange={e => set('address', e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-400 mb-2 block">Gender</label>
                                    <select value={form.gender} onChange={e => set('gender', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-black transition-colors">
                                        <option value="">Select Gender</option>
                                        {GENDERS.map(g => <option key={g} value={g} className="bg-gray-100">{g}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-2 block flex items-center gap-1"><Calendar size={14} /> Birthdate</label>
                                    <input type="date" value={form.birthdate} onChange={e => set('birthdate', e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-black transition-colors" />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="flex gap-3">
                        {step === 2 && <button type="button" onClick={() => setStep(1)} className="px-6 py-4 glass text-gray-900 rounded-xl font-medium hover:bg-black/5 transition-colors">Back</button>}
                        <button type="submit" disabled={loading} className="flex-1 flex items-center justify-center gap-2 py-4 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-all disabled:opacity-60 glow">
                            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>{step === 1 ? 'Continue' : 'Create Account'}</span><ArrowRight size={18} /></>}
                        </button>
                    </div>
                    <div className="text-center text-sm">
                        <span className="text-gray-400">Already have an account? </span>
                        <Link to="/login" className="text-gray-700 hover:text-black font-medium transition-colors">Sign In</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
