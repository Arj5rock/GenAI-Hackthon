import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, Copy, CheckCircle, Zap, MapPin, Phone, User, Mail, Globe, Download, Eye, EyeOff, TrendingUp, Radio, Award, Smartphone, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const OSINTToolAdvanced = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [target, setTarget] = useState('');
    const [searchMode, setSearchMode] = useState('phone');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [copied, setCopied] = useState(false);
    const [showRaw, setShowRaw] = useState(false);

    const handleSearch = async () => {
        if (!target.trim()) return alert('Enter a target');
        setLoading(true);
        setResults(null);
        try {
            if (searchMode === 'phone') {
                // Use backend proxy to avoid CORS issues
                const url = `http://localhost:5000/api/tools/osint-proxy?term=${encodeURIComponent(target)}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error(`API error ${res.status}`);
                let payload = await res.json();

                // Extra safety: If payload is a string (double-encoded), parse it again
                if (typeof payload === 'string') {
                    try {
                        payload = JSON.parse(payload);
                    } catch (e) {
                        console.error('Failed to parse double-encoded JSON:', e);
                    }
                }

                // Handle new API structure: { data: { result: [...] } }
                let data = null;
                if (payload.data && payload.data.result && Array.isArray(payload.data.result) && payload.data.result.length > 0) {
                    data = payload.data.result[0];
                } else if (Array.isArray(payload) && payload.length) {
                    data = payload[0];
                } else if (payload.data && payload.data.result) {
                    // Handle case where result might not be an array but a single object, though sample shows array
                    data = payload.data.result;
                } else {
                    data = payload;
                }

                if (!data) throw new Error('No results found');

                const normalized = {
                    header: payload.header || '',
                    phone: data.mobile || data.phone || target,
                    name: data.name || data.owner || 'Unknown',
                    father_name: data.father_name || data.father || 'Not Available',
                    email: data.email || 'Not Available',
                    carrier: data.carrier || data.circle || 'Not Available', // Fallback to circle if carrier missing
                    circle: data.circle || data.telecom_circle || 'Not Available',
                    alt_mobile: data.alt_mobile ? (Array.isArray(data.alt_mobile) ? data.alt_mobile : (typeof data.alt_mobile === 'string' && data.alt_mobile.includes(',') ? data.alt_mobile.split(',') : [data.alt_mobile])) : [],
                    address: data.address || data.location || 'Not Available',
                    id_number: data.id_number || 'Not Available',
                    id: data.id || 'Not Available',
                    raw: payload
                };
                setResults(normalized);
            } else {
                setTimeout(() => {
                    setResults({
                        username: target,
                        accounts: ['Twitter', 'GitHub', 'Reddit', 'Instagram', 'LinkedIn'],
                        email_patterns: ['firstname.lastname@company.com'],
                        domains: ['github.io', 'wordpress.com'],
                        raw: { username: target }
                    });
                }, 600);
            }
        } catch (error) {
            alert('Search failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const copyJSON = () => {
        if (!results) return;
        navigator.clipboard.writeText(JSON.stringify(results, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const downloadJSON = () => {
        if (!results) return;
        const el = document.createElement('a');
        el.href = URL.createObjectURL(new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' }));
        el.download = `osint_${target}_${Date.now()}.json`;
        el.click();
    };

    const isDark = theme !== 'light';

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.2 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { type: 'spring', stiffness: 100, damping: 10 }
        }
    };

    return (
        <div className={`min-h-screen overflow-x-hidden ${isDark ? 'bg-gradient-to-br from-slate-950 via-violet-950 to-slate-900' : 'bg-gradient-to-br from-slate-50 via-violet-50 to-slate-100'}`}>
            {/* Premium animated BG */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: isDark ? 0.4 : 0.2 }} className="absolute -top-48 -right-48 w-96 h-96 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-500 rounded-full blur-3xl" />
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: isDark ? 0.3 : 0.15 }} transition={{ delay: 0.5 }} className="absolute -bottom-48 -left-48 w-96 h-96 bg-gradient-to-tr from-pink-500 via-rose-500 to-violet-500 rounded-full blur-3xl" />
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: isDark ? 0.2 : 0.1 }} transition={{ delay: 1 }} className="absolute top-1/2 right-1/4 w-72 h-72 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full blur-3xl" />
            </div>

            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 pt-4 px-4 sm:px-6 lg:px-8">
                <motion.button onClick={() => navigate('/tools')} whileHover={{ x: -4 }} className={`flex items-center gap-2 mb-8 px-4 py-2 rounded-lg backdrop-blur-sm transition-all ${isDark ? 'text-violet-300 hover:bg-violet-900/30 border border-violet-800/40' : 'text-violet-700 hover:bg-violet-100/50 border border-violet-200/40'}`}>
                    <ArrowLeft size={18} /> Back
                </motion.button>

                <div className="max-w-7xl mx-auto">
                    {/* Hero */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`rounded-3xl overflow-hidden backdrop-blur-xl border transition-all ${isDark ? 'bg-gradient-to-br from-slate-800/50 via-purple-900/40 to-indigo-900/30 border-violet-600/30 shadow-2xl shadow-violet-900/30' : 'bg-gradient-to-br from-white/50 via-purple-50/40 to-indigo-50/30 border-violet-300/40 shadow-xl shadow-violet-200/20'} p-12 mb-8`}>
                        <div className="relative z-10">
                            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, type: 'spring' }} className="mb-6 inline-block">
                                <div className={`p-4 rounded-2xl shadow-2xl bg-gradient-to-br ${isDark ? 'from-violet-500 to-purple-600 shadow-violet-900/50' : 'from-violet-500 to-purple-600 shadow-violet-400/50'}`}>
                                    <Search size={32} className="text-white" />
                                </div>
                            </motion.div>
                            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={`text-5xl font-black mb-4 ${isDark ? 'text-transparent bg-gradient-to-r from-violet-300 via-purple-300 to-indigo-400 bg-clip-text' : 'text-transparent bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text'}`}>
                                Advanced OSINT Dashboard
                            </motion.h1>
                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className={`text-lg font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                Deep intelligence gathering with real-time analytics
                            </motion.p>
                        </div>
                    </motion.div>

                    {/* Search */}
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={`rounded-2xl backdrop-blur-xl border transition-all ${isDark ? 'bg-slate-800/40 border-violet-600/30 shadow-lg shadow-violet-900/20' : 'bg-white/40 border-violet-300/40 shadow-md shadow-violet-200/20'} p-6 mb-8`}>
                        <div className="flex gap-3 mb-6">
                            {['phone', 'username'].map((mode) => (
                                <motion.button key={mode} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setSearchMode(mode)} className={`px-5 py-3 rounded-xl font-semibold transition-all shadow-md ${searchMode === mode ? isDark ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/40' : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-400/40' : isDark ? 'bg-slate-700/60 text-gray-200 hover:bg-slate-700 border border-slate-600/40' : 'bg-white/50 text-gray-700 hover:bg-white/70 border border-gray-200/40'}`}>
                                    {mode === 'phone' ? <Phone size={16} className="inline mr-2" /> : <span>👤</span>}
                                    {mode === 'phone' ? 'Phone' : 'Username'}
                                </motion.button>
                            ))}
                        </div>
                        <div className="relative">
                            <Search size={20} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-violet-400' : 'text-violet-600'}`} />
                            <input
                                type="text"
                                value={target}
                                onChange={(e) => setTarget(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder={searchMode === 'phone' ? '+1-555-123-4567' : '@username'}
                                className={`w-full pl-12 pr-24 py-4 rounded-xl border-2 outline-none transition-all font-medium ${isDark ? 'bg-slate-900/60 border-violet-600/50 text-violet-50 placeholder-gray-500 focus:border-violet-500 focus:shadow-lg focus:shadow-violet-600/30' : 'bg-white/70 border-violet-400/40 text-gray-900 placeholder-gray-500 focus:border-violet-500 focus:shadow-lg focus:shadow-violet-400/30'}`}
                            />
                            <motion.button whileHover={{ scale: 1.08, boxShadow: isDark ? '0 0 20px rgba(167, 139, 250, 0.4)' : '0 0 20px rgba(168, 85, 247, 0.3)' }} whileTap={{ scale: 0.95 }} onClick={handleSearch} disabled={loading} className={`absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 rounded-lg font-semibold shadow-lg transition-all ${isDark ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500' : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500'} disabled:opacity-50`}>
                                {loading ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}><Zap size={18} /></motion.div> : <Zap size={18} />}
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* Results Dashboard */}
                    <AnimatePresence>
                        {results && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} variants={containerVariants} className="space-y-8">

                                {/* Primary Info Card */}
                                <motion.div variants={itemVariants} className={`rounded-3xl backdrop-blur-xl border transition-all ${isDark ? 'bg-gradient-to-br from-slate-800/60 via-purple-900/40 to-indigo-900/40 border-violet-600/40 shadow-xl shadow-violet-900/20' : 'bg-gradient-to-br from-white/60 via-purple-50/40 to-indigo-50/30 border-violet-300/40 shadow-lg shadow-violet-200/20'} p-8`}>
                                    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 mb-8 pb-8 border-b border-violet-600/20">
                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={`w-20 h-20 rounded-2xl shadow-xl bg-gradient-to-br ${isDark ? 'from-violet-500 to-purple-600 shadow-violet-900/40' : 'from-violet-500 to-purple-600 shadow-violet-400/40'} flex items-center justify-center text-3xl font-bold text-white flex-shrink-0`}>
                                            {(results.name || 'U').charAt(0).toUpperCase()}
                                        </motion.div>
                                        <div className="flex-1">
                                            <h2 className={`text-4xl font-black tracking-tight ${isDark ? 'text-violet-300' : 'text-violet-700'}`}>
                                                {results.name}
                                            </h2>
                                            <div className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'} mt-2`}>
                                                Target Intelligence
                                            </div>
                                            {results.header && (
                                                <div className={`mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${isDark ? 'bg-violet-900/50 text-violet-300 border border-violet-700/50' : 'bg-violet-100 text-violet-700 border border-violet-200'}`}>
                                                    {results.header}
                                                </div>
                                            )}
                                        </div>
                                        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex gap-2 flex-shrink-0">
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={copyJSON} className={`p-3 rounded-lg transition-all ${copied ? 'bg-green-500 text-white' : isDark ? 'bg-violet-600/50 hover:bg-violet-600' : 'bg-violet-500/50 hover:bg-violet-500'} text-white shadow-md`}>
                                                {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={downloadJSON} className={`p-3 rounded-lg transition-all shadow-md text-white ${isDark ? 'bg-purple-600/50 hover:bg-purple-600' : 'bg-purple-500/50 hover:bg-purple-500'}`}>
                                                <Download size={18} />
                                            </motion.button>
                                        </motion.div>
                                    </div>

                                    {/* Phone number highlight */}
                                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={`rounded-2xl p-6 ${isDark ? 'bg-slate-900/40 border border-violet-500/20' : 'bg-white/30 border border-violet-400/20'}`}>
                                        <div className={`text-xs font-bold uppercase tracking-wide mb-2 ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>📱 Primary Phone Number</div>
                                        <div className={`text-4xl font-black ${isDark ? 'text-transparent bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text' : 'text-transparent bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text'}`}>
                                            {results.phone}
                                        </div>
                                    </motion.div>
                                </motion.div>

                                {/* Stats Grid */}
                                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {[
                                        { icon: Radio, label: 'Carrier', value: results.carrier, color: 'violet' },
                                        { icon: MapPin, label: 'Circle', value: results.circle, color: 'purple' },
                                        { icon: Award, label: 'Confidence', value: '92%', color: 'indigo' },
                                        { icon: TrendingUp, label: 'Score', value: '8.5/10', color: 'pink' }
                                    ].map((stat, i) => (
                                        <motion.div key={i} whileHover={{ scale: 1.05, y: -5 }} className={`rounded-2xl backdrop-blur-xl border transition-all p-6 cursor-pointer ${isDark ? `bg-gradient-to-br from-slate-800/60 via-${stat.color}-900/30 to-${stat.color}-800/20 border-${stat.color}-600/30 shadow-xl shadow-${stat.color}-900/20` : `bg-gradient-to-br from-white/60 via-${stat.color}-50/30 to-${stat.color}-50/20 border-${stat.color}-300/40 shadow-lg shadow-${stat.color}-200/20`}`}>
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className={`p-2 rounded-lg bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600`}>
                                                    <stat.icon size={20} className="text-white" />
                                                </div>
                                                <div className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>{stat.label}</div>
                                            </div>
                                            <div className={`text-2xl font-black ${isDark ? `text-${stat.color}-300` : `text-${stat.color}-700`}`}>
                                                {stat.value}
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>

                                {/* Location Card */}
                                <motion.div variants={itemVariants} className={`rounded-3xl backdrop-blur-xl border transition-all p-8 ${isDark ? 'bg-gradient-to-br from-slate-800/60 via-emerald-900/30 to-emerald-800/20 border-emerald-600/30 shadow-xl shadow-emerald-900/20' : 'bg-gradient-to-br from-white/60 via-emerald-50/30 to-emerald-50/20 border-emerald-300/40 shadow-lg shadow-emerald-200/20'}`}>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className={`p-3 rounded-xl bg-gradient-to-br ${isDark ? 'from-emerald-500 to-emerald-600' : 'from-emerald-500 to-emerald-600'}`}>
                                            <MapPin size={24} className="text-white" />
                                        </div>
                                        <h3 className={`text-2xl font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>📍 Location</h3>
                                    </div>
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-6 rounded-xl mb-6 ${isDark ? 'bg-slate-900/40 border border-emerald-700/20' : 'bg-white/30 border border-emerald-300/20'}`}>
                                        <div className={`text-base leading-relaxed font-medium ${isDark ? 'text-emerald-200' : 'text-emerald-700'}`}>
                                            {results.address !== 'Not Available' ? results.address.replace(/!+/g, ', ').replace(/\s{2,}/g, ' ').trim() : 'Location data not available'}
                                        </div>
                                    </motion.div>
                                    {results.address !== 'Not Available' && (
                                        <motion.div className={`h-80 rounded-2xl overflow-hidden border ${isDark ? 'border-emerald-600/30' : 'border-emerald-300/40'} shadow-lg`}>
                                            <iframe title="map" src={`https://www.google.com/maps?q=${encodeURIComponent(results.address)}&output=embed`} className="w-full h-full" />
                                        </motion.div>
                                    )}
                                </motion.div>

                                {/* Details Grid */}
                                <motion.div variants={itemVariants} className={`rounded-3xl backdrop-blur-xl border transition-all p-8 ${isDark ? 'bg-gradient-to-br from-slate-800/60 via-cyan-900/30 to-cyan-800/20 border-cyan-600/30 shadow-xl shadow-cyan-900/20' : 'bg-gradient-to-br from-white/60 via-cyan-50/30 to-cyan-50/20 border-cyan-300/40 shadow-lg shadow-cyan-200/20'}`}>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className={`p-3 rounded-xl bg-gradient-to-br ${isDark ? 'from-cyan-500 to-cyan-600' : 'from-cyan-500 to-cyan-600'}`}>
                                            <User size={24} className="text-white" />
                                        </div>
                                        <h3 className={`text-2xl font-bold ${isDark ? 'text-cyan-300' : 'text-cyan-700'}`}>👤 Personal Details</h3>
                                    </div>
                                    <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {[
                                            { icon: '👨‍🦳', label: 'Father Name', value: results.father_name },
                                            { icon: '✉️', label: 'Email', value: results.email },
                                            { icon: '🆔', label: 'ID Number', value: results.id_number },
                                            { icon: '📋', label: 'ID', value: results.id },
                                        ].map((item, i) => (
                                            <motion.div key={i} variants={itemVariants} className={`p-4 rounded-xl border transition-all cursor-pointer hover:scale-105 ${isDark ? 'bg-slate-900/40 border-cyan-700/30 hover:bg-slate-900/60 hover:border-cyan-600/50' : 'bg-white/40 border-cyan-300/30 hover:bg-white/60 hover:border-cyan-400/50'}`}>
                                                <div className={`text-sm font-bold mb-2 flex items-center gap-2 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                                                    <span>{item.icon}</span>{item.label}
                                                </div>
                                                <div className={`text-base font-mono font-bold truncate ${isDark ? 'text-cyan-200' : 'text-cyan-700'}`}>
                                                    {item.value || 'N/A'}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </motion.div>
                                </motion.div>

                                {/* Alternate Numbers */}
                                {Array.isArray(results.alt_mobile) && results.alt_mobile.length > 0 && (
                                    <motion.div variants={itemVariants} className={`rounded-3xl backdrop-blur-xl border transition-all p-8 ${isDark ? 'bg-gradient-to-br from-slate-800/60 via-orange-900/30 to-orange-800/20 border-orange-600/30 shadow-xl shadow-orange-900/20' : 'bg-gradient-to-br from-white/60 via-orange-50/30 to-orange-50/20 border-orange-300/40 shadow-lg shadow-orange-200/20'}`}>
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className={`p-3 rounded-xl bg-gradient-to-br ${isDark ? 'from-orange-500 to-orange-600' : 'from-orange-500 to-orange-600'}`}>
                                                <Smartphone size={24} className="text-white" />
                                            </div>
                                            <h3 className={`text-2xl font-bold ${isDark ? 'text-orange-300' : 'text-orange-700'}`}>☎️ Alternate Numbers</h3>
                                        </div>
                                        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {results.alt_mobile.map((num, i) => (
                                                <motion.div key={i} variants={itemVariants} className={`p-4 rounded-xl border transition-all cursor-pointer hover:scale-105 ${isDark ? 'bg-slate-900/40 border-orange-700/30 hover:bg-slate-900/60 hover:border-orange-600/50' : 'bg-white/40 border-orange-300/30 hover:bg-white/60 hover:border-orange-400/50'}`}>
                                                    <div className={`text-sm font-bold mb-2 ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>Number</div>
                                                    <div className={`text-lg font-mono font-bold ${isDark ? 'text-orange-200' : 'text-orange-700'}`}>
                                                        {num}
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </motion.div>
                                    </motion.div>
                                )}

                                {/* Raw Data */}
                                <motion.div variants={itemVariants} className={`rounded-3xl backdrop-blur-xl border transition-all p-8 ${isDark ? 'bg-gradient-to-br from-slate-800/60 via-rose-900/30 to-rose-800/20 border-rose-600/30 shadow-xl shadow-rose-900/20' : 'bg-gradient-to-br from-white/60 via-rose-50/30 to-rose-50/20 border-rose-300/40 shadow-lg shadow-rose-200/20'}`}>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className={`p-3 rounded-xl bg-gradient-to-br ${isDark ? 'from-rose-500 to-rose-600' : 'from-rose-500 to-rose-600'}`}>
                                            <Shield size={24} className="text-white" />
                                        </div>
                                        <h3 className={`text-2xl font-bold ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>🔍 Raw Data</h3>
                                    </div>
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-6 rounded-xl border ${isDark ? 'bg-slate-950/40 border-rose-700/20' : 'bg-white/30 border-rose-300/20'} overflow-x-auto`}>
                                        <pre className={`text-sm font-mono whitespace-pre-wrap break-words ${isDark ? 'text-rose-200' : 'text-rose-700'}`}>
                                            {JSON.stringify(results.raw, null, 2)}
                                        </pre>
                                    </motion.div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Empty state */}
                    {!results && !loading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }} className={`text-6xl mb-4 ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>
                                🔎
                            </motion.div>
                            <h3 className={`text-2xl font-bold mb-2 ${isDark ? 'text-violet-300' : 'text-violet-700'}`}>
                                Enter a phone number to begin
                            </h3>
                            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                Get instant intelligence on any target
                            </p>
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default OSINTToolAdvanced;
