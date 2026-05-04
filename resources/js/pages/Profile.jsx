import React, { useState, useRef } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Camera, Lock, Eye, EyeOff, Save, Edit3, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/axios';
import toast from 'react-hot-toast';

const PROVINCES = ['Metro Manila', 'Abra', 'Agusan del Norte', 'Agusan del Sur', 'Aklan', 'Albay', 'Antique', 'Apayao', 'Aurora', 'Basilan', 'Bataan', 'Batanes', 'Batangas', 'Benguet', 'Biliran', 'Bohol', 'Bukidnon', 'Bulacan', 'Cagayan', 'Camarines Norte', 'Camarines Sur', 'Camiguin', 'Capiz', 'Catanduanes', 'Cavite', 'Cebu', 'Compostela Valley', 'Cotabato', 'Davao del Norte', 'Davao del Sur', 'Davao Oriental', 'Dinagat Islands', 'Eastern Samar', 'Guimaras', 'Ifugao', 'Ilocos Norte', 'Ilocos Sur', 'Iloilo', 'Isabela', 'Kalinga', 'La Union', 'Laguna', 'Lanao del Norte', 'Lanao del Sur', 'Leyte', 'Maguindanao', 'Marinduque', 'Masbate', 'Misamis Occidental', 'Misamis Oriental', 'Mountain Province', 'Negros Occidental', 'Negros Oriental', 'Northern Samar', 'Nueva Ecija', 'Nueva Vizcaya', 'Occidental Mindoro', 'Oriental Mindoro', 'Palawan', 'Pampanga', 'Pangasinan', 'Quezon', 'Quirino', 'Rizal', 'Romblon', 'Samar', 'Sarangani', 'Siquijor', 'Sorsogon', 'South Cotabato', 'Southern Leyte', 'Sultan Kudarat', 'Sulu', 'Surigao del Norte', 'Surigao del Sur', 'Tarlac', 'Tawi-Tawi', 'Zambales', 'Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay'];

export default function Profile() {
    const { user, updateUser } = useAuth();
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [avatarLoading, setAvatarLoading] = useState(false);
    const [showCurrentPass, setShowCurrentPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const fileRef = useRef();

    const [form, setForm] = useState({
        first_name: user?.first_name ?? '',
        last_name: user?.last_name ?? '',
        middle_initial: user?.middle_initial ?? '',
        phone: user?.phone ?? '',
        city: user?.city ?? '',
        province: user?.province ?? '',
        address: user?.address ?? '',
        gender: user?.gender ?? '',
        birthdate: user?.birthdate ?? '',
    });

    const [passForm, setPassForm] = useState({ current_password: '', password: '', password_confirmation: '' });

    const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
    const setPass = (key, val) => setPassForm(f => ({ ...f, [key]: val }));

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.put('/profile', form);
            updateUser(data.user);
            setEditing(false);
            toast.success('Profile updated successfully!');
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('profile_picture', file);
        setAvatarLoading(true);
        try {
            const { data } = await api.post('/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            updateUser(data.user);
            toast.success('Profile picture updated!');
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to upload photo');
        } finally {
            setAvatarLoading(false);
            e.target.value = '';
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passForm.password !== passForm.password_confirmation) {
            toast.error('Passwords do not match'); return;
        }
        setLoading(true);
        try {
            await api.put('/password', passForm);
            setPassForm({ current_password: '', password: '', password_confirmation: '' });
            toast.success('Password changed successfully!');
        } catch (err) {
            toast.error(err?.response?.data?.message ?? 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const InputField = ({ label, value, onChange, type = 'text', disabled, placeholder }) => (
        <div>
            <label className="text-xs text-gray-500 uppercase tracking-wide block mb-2">{label}</label>
            {disabled ? (
                <div className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-300 text-sm">{value || <span className="text-gray-600">Not set</span>}</div>
            ) : (
                <input type={type} value={value} onChange={onChange} placeholder={placeholder} className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-black transition-colors" />
            )}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

            {/* Avatar + Basic Info */}
            <div className="glass rounded-3xl p-6 mb-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                    <div className="relative shrink-0">
                        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-black flex items-center justify-center">
                            {user?.profile_picture ? (
                                <img src={`/storage/${user.profile_picture}`} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-4xl font-bold text-gray-900">
                                    {(user?.first_name?.[0] ?? user?.name?.[0] ?? '?').toUpperCase()}
                                </span>
                            )}
                        </div>
                        <button onClick={() => fileRef.current?.click()} disabled={avatarLoading} className="absolute -bottom-2 -right-2 w-8 h-8 bg-black rounded-lg flex items-center justify-center hover:bg-gray-800 transition-colors shadow-lg">
                            {avatarLoading ? <div className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" /> : <Camera size={14} className="text-gray-900" />}
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-xl font-bold text-gray-900">
                            {user?.first_name ? `${user.first_name} ${user.middle_initial ? user.middle_initial + ' ' : ''}${user.last_name}` : user?.name}
                        </h2>
                        <div className="text-gray-400 text-sm flex items-center gap-2 mt-1"><Mail size={13} />{user?.email}</div>
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                            <span className="px-2 py-1 bg-black/10 text-gray-700 rounded-lg capitalize">{user?.type ?? 'customer'}</span>
                        </div>
                    </div>
                    <button onClick={() => setEditing(!editing)} className="flex items-center gap-2 px-4 py-2 glass text-sm text-gray-700 rounded-xl hover:bg-black/5 transition-colors">
                        <Edit3 size={14} /> {editing ? 'Cancel' : 'Edit Profile'}
                    </button>
                </div>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSaveProfile} className="glass rounded-3xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                    <User size={18} className="text-black" /> Personal Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="First Name" value={form.first_name} onChange={e => set('first_name', e.target.value)} disabled={!editing} />
                    <InputField label="Last Name" value={form.last_name} onChange={e => set('last_name', e.target.value)} disabled={!editing} />
                    <InputField label="Middle Initial" value={form.middle_initial} onChange={e => set('middle_initial', e.target.value)} disabled={!editing} />
                    <InputField label="Phone Number" value={form.phone} onChange={e => set('phone', e.target.value)} disabled={!editing} />
                    <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide block mb-2">Gender</label>
                        {editing ? (
                            <select value={form.gender} onChange={e => set('gender', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-black transition-colors">
                                <option value="">Not specified</option>
                                {['Male', 'Female', 'Non-binary', 'Prefer not to say'].map(g => <option key={g} value={g} className="bg-gray-100">{g}</option>)}
                            </select>
                        ) : (
                            <div className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-300 text-sm">{form.gender || <span className="text-gray-600">Not set</span>}</div>
                        )}
                    </div>
                    <InputField label="Birthdate" value={form.birthdate} onChange={e => set('birthdate', e.target.value)} type="date" disabled={!editing} />
                    <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wide block mb-2">Province</label>
                        {editing ? (
                            <select value={form.province} onChange={e => set('province', e.target.value)} className="w-full bg-gray-100 border border-black/10 rounded-xl px-4 py-3 text-gray-900 text-sm focus:outline-none focus:border-black transition-colors">
                                <option value="">Select Province</option>
                                {PROVINCES.map(p => <option key={p} value={p} className="bg-gray-100">{p}</option>)}
                            </select>
                        ) : (
                            <div className="w-full bg-black/5 border border-black/10 rounded-xl px-4 py-3 text-gray-300 text-sm">{form.province || <span className="text-gray-600">Not set</span>}</div>
                        )}
                    </div>
                    <InputField label="City / Municipality" value={form.city} onChange={e => set('city', e.target.value)} disabled={!editing} />
                    <div className="sm:col-span-2">
                        <InputField label="Street Address" value={form.address} onChange={e => set('address', e.target.value)} disabled={!editing} placeholder="House no., Street, Barangay" />
                    </div>
                </div>
                {editing && (
                    <div className="mt-5 flex gap-3 justify-end">
                        <button type="button" onClick={() => setEditing(false)} className="px-5 py-2.5 glass text-gray-400 rounded-xl text-sm hover:bg-black/5 transition-colors">Cancel</button>
                        <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all disabled:opacity-60">
                            {loading ? <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
                            Save Changes
                        </button>
                    </div>
                )}
            </form>

            {/* Password */}
            <form onSubmit={handlePasswordChange} className="glass rounded-3xl p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                    <Lock size={18} className="text-black" /> Change Password
                </h2>
                <div className="space-y-4 max-w-md">
                    {[
                        { key: 'current_password', label: 'Current Password', show: showCurrentPass, toggle: () => setShowCurrentPass(!showCurrentPass) },
                        { key: 'password', label: 'New Password', show: showNewPass, toggle: () => setShowNewPass(!showNewPass) },
                        { key: 'password_confirmation', label: 'Confirm New Password', show: showNewPass },
                    ].map(({ key, label, show, toggle }) => (
                        <div key={key}>
                            <label className="text-xs text-gray-500 uppercase tracking-wide block mb-2">{label}</label>
                            <div className="relative">
                                <input type={show ? 'text' : 'password'} value={passForm[key]} onChange={e => setPass(key, e.target.value)} className="w-full bg-black/5 border border-black/10 rounded-xl pl-4 pr-12 py-3 text-gray-900 text-sm focus:outline-none focus:border-black transition-colors" />
                                {toggle && (
                                    <button type="button" onClick={toggle} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black">
                                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all disabled:opacity-60">
                        {loading ? <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" /> : <Lock size={15} />}
                        Update Password
                    </button>
                </div>
            </form>
        </div>
    );
}
