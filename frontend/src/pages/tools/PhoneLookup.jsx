import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowLeft, Copy, CheckCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const PhoneLookup = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [copied, setCopied] = useState(false);
    const [destCoords, setDestCoords] = useState(null);
    const [geocodeLoading, setGeocodeLoading] = useState(false);

    const handleLookup = async () => {
        if (!phone.trim()) return alert('Enter phone number');
        setLoading(true);
        try {
            const url = `https://x2-proxy.vercel.app/api?num=${encodeURIComponent(phone)}`;
            const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
            if (!res.ok) throw new Error('API error ' + res.status);
            let payload = await res.json();
            if (Array.isArray(payload) && payload.length) payload = payload[0];

            const normalized = {
                phone: payload.phone || payload.mobile || phone,
                name: payload.name || payload.owner || '',
                carrier: payload.carrier || payload.network || '',
                circle: payload.circle || payload.telecom_circle || '',
                address: payload.address || payload.location || '',
                alt_mobile: payload.alt_mobile || payload.alt_numbers || [],
                id: payload.id || '',
                raw: payload
            };

            setResults(normalized);
        } catch (err) {
            alert('Lookup failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let mounted = true;
        const addr = results && results.address;
        if (!addr) {
            setDestCoords(null);
            return;
        }
        const geocode = async () => {
            setGeocodeLoading(true);
            try {
                const q = encodeURIComponent(addr.replace(/!+/g, ', ').trim());
                const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`;
                const r = await fetch(url, { headers: { Accept: 'application/json' } });
                if (!mounted) return;
                if (!r.ok) throw new Error('Geocode failed');
                const d = await r.json();
                if (Array.isArray(d) && d.length) setDestCoords({ lat: d[0].lat, lon: d[0].lon });
                else setDestCoords(null);
            } catch (e) {
                setDestCoords(null);
            } finally {
                if (mounted) setGeocodeLoading(false);
            }
        };
        geocode();
        return () => { mounted = false; };
    }, [results && results.address]);

    const copyJSON = () => {
        if (!results) return;
        navigator.clipboard.writeText(JSON.stringify(results, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8 ${theme === 'light' ? 'bg-gray-50' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
            <motion.button onClick={() => navigate('/tools')} whileHover={{ x: -4 }} className={`flex items-center gap-2 mb-8 px-4 py-2 rounded-lg transition-colors ${theme === 'light' ? 'text-blue-600 hover:bg-blue-50' : 'text-blue-300 hover:bg-blue-900/20'}`}>
                <ArrowLeft size={18} /> Back to Tools
            </motion.button>

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-emerald-50 shadow-lg"><Search size={26} /></div>
                    <div>
                        <h1 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-emerald-300'}`}>Phone Lookup</h1>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Quick phone intelligence with map preview</p>
                    </div>
                </div>

                <div className={`rounded-xl p-6 mb-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
                    <div className="flex gap-3 items-center">
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1234567890" className={`flex-1 pl-4 py-3 rounded-xl border-0 outline-none ${theme === 'light' ? 'bg-gray-50 text-gray-900' : 'bg-slate-700/60 text-emerald-50'}`} />
                        <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.98 }} onClick={handleLookup} disabled={loading} className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-indigo-600 text-emerald-50 rounded-2xl font-semibold shadow-xl hover:shadow-2xl">
                            <Zap size={16} /> <span className="ml-2">{loading ? 'Searching...' : 'Lookup'}</span>
                        </motion.button>
                    </div>
                </div>

                {results && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/90 border-gray-200' : 'bg-gradient-to-br from-slate-900/50 to-emerald-900/10 border-slate-700/40'}`}>
                        <div className="flex items-start justify-between gap-4 mb-4">
                            <div>
                                <h2 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-emerald-300'}`}>{results.name || 'Unknown'}</h2>
                                <div className="text-sm text-emerald-200 mt-1">{results.address || 'No address'}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-bold text-emerald-300">{results.phone}</div>
                                <div className="mt-2 flex items-center gap-2 justify-end">
                                    <button onClick={copyJSON} className={`text-xs px-3 py-1 rounded-md ${copied ? 'bg-green-500 text-white' : 'bg-emerald-600 text-emerald-50'}`}>{copied ? (<><CheckCircle size={14}/> Copied</>) : (<><Copy size={14}/> Copy JSON</>)}</button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                <div className="text-xs font-semibold text-emerald-700 uppercase">Carrier</div>
                                <div className="text-sm font-bold text-emerald-200 mt-1">{results.carrier || 'N/A'}</div>
                            </div>
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                <div className="text-xs font-semibold text-emerald-700 uppercase">Circle</div>
                                <div className="text-sm font-bold text-emerald-200 mt-1">{results.circle || 'N/A'}</div>
                            </div>
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                <div className="text-xs font-semibold text-emerald-700 uppercase">Alt Numbers</div>
                                <div className="text-sm text-emerald-200 mt-1">{Array.isArray(results.alt_mobile) ? results.alt_mobile.join(', ') : (results.alt_mobile || 'N/A')}</div>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="lg:col-span-2 h-64 rounded-md overflow-hidden bg-gray-100 dark:bg-slate-800">
                                <iframe title="map" src={`https://www.google.com/maps?q=${encodeURIComponent(results.address || '')}&output=embed`} className="w-full h-full" />
                            </div>
                            <div className={`p-4 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                <div className="text-xs font-semibold text-emerald-700 uppercase">Address</div>
                                <div className="text-sm text-emerald-200 mt-2">{results.address || 'N/A'}</div>
                                <div className="mt-4">
                                    <button onClick={() => {
                                        if (destCoords) window.open(`https://www.google.com/maps/dir/?api=1&destination=${destCoords.lat},${destCoords.lon}`, '_blank');
                                        else window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(results.address)}`, '_blank');
                                    }} className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-700 text-emerald-50 font-semibold">Get Directions</button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default PhoneLookup;
