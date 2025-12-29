import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowLeft, Copy, CheckCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const OSINTTool = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [target, setTarget] = useState('');
    const [targetType, setTargetType] = useState('phone');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [copied, setCopied] = useState(false);
    const [showRaw, setShowRaw] = useState(false);
    const [showDirections, setShowDirections] = useState(false);
    const [destCoords, setDestCoords] = useState(null); // { lat, lon }
    const [geocodeLoading, setGeocodeLoading] = useState(false);
    const [geocodeError, setGeocodeError] = useState('');
    const [userCoords, setUserCoords] = useState(null);
    const [distanceKm, setDistanceKm] = useState(null);

    const handleScan = async () => {
        if (!target.trim()) {
            alert('Please enter a target');
            return;
        }

        setLoading(true);
        try {
            if (targetType === 'phone') {
                // Call the external x2-proxy API for phone lookups
                const url = `https://x2-proxy.vercel.app/api?num=${encodeURIComponent(target)}`;
                const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
                if (!res.ok) throw new Error(`API returned ${res.status}`);
                let payload = await res.json();

                // API may return a list — pick first
                if (Array.isArray(payload) && payload.length > 0) payload = payload[0];

                // Normalize some common keys for display
                const normalized = {
                    phone: payload.phone || payload.mobile || payload.num || target,
                    name: (payload.name || payload.owner || payload.full_name || '').trim(),
                    father_name: (payload.father_name || payload.father || '').trim(),
                    email: payload.email || '',
                    carrier: payload.carrier || '',
                    circle: payload.circle || payload.telecom_circle || '',
                    alt_mobile: payload.alt_mobile || payload.alt_numbers || payload.alt || [],
                    address: payload.address || payload.location || payload.complete_address || '',
                    id_number: payload.id_number || '',
                    id: payload.id || '',
                    raw: payload
                };

                setResults(normalized);
                setLoading(false);
            } else {
                // keep username mock behavior
                setTimeout(() => {
                    const mockResults = {
                        username: target,
                        accounts: ['Twitter', 'GitHub', 'Reddit', 'Instagram'],
                        email_patterns: ['firstname.lastname@company.com', 'f.lastname@company.com'],
                        associated_domains: ['github.io', 'wordpress.com'],
                        activity_history: ['Last seen 2 hours ago']
                    };
                    setResults(mockResults);
                    setLoading(false);
                }, 700);
            }
        } catch (error) {
            alert('Error gathering intelligence: ' + error.message);
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        const text = JSON.stringify(results, null, 2);
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Geocode address with Nominatim when results.address changes
    React.useEffect(() => {
        let mounted = true;
        const addr = results && results.address;
        if (!addr) {
            setDestCoords(null);
            return;
        }
                                                               <div className="mt-3 text-sm text-emerald-200 dark:text-gray-300 max-w-xl">{formatAddress(results.address)}</div>
        const geocode = async () => {
            setGeocodeLoading(true);
            setGeocodeError('');
            try {
                const q = encodeURIComponent(addr.replace(/!+/g, ', ').replace(/^\./, '').trim());
                const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`;
                const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
                if (!mounted) return;
                if (!res.ok) throw new Error('Geocoding failed');
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    setDestCoords({ lat: data[0].lat, lon: data[0].lon });
                } else {
                    setGeocodeError('Location not found');
                    setDestCoords(null);
                }
            } catch (err) {
                if (!mounted) return;
                setGeocodeError(err.message || 'Geocode error');
                setDestCoords(null);
            } finally {
                if (mounted) setGeocodeLoading(false);
            }
        };

        geocode();
        return () => { mounted = false; };
    }, [results && results.address]);

    // Compute distance (km) between two coords
    const haversineKm = (lat1, lon1, lat2, lon2) => {
        const toRad = (v) => (v * Math.PI) / 180;
        const R = 6371; // km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    };

    // Small format helpers
    const formatAddress = (addr) => {
        if (!addr) return 'N/A';
        return addr.replace(/!+/g, ', ').replace(/\s{2,}/g, ' ').replace(/^\./, '').trim();
    };

    const formatAltMobile = (alt) => {
        if (!alt) return 'N/A';
        if (Array.isArray(alt) && alt.length) return alt.join(', ');
        return String(alt);
    };

    // Get user's position and open directions in new tab (Google Maps)
    const handleGetDirections = () => {
        if (!destCoords) {
            alert('Destination coordinates not ready');
            return;
        }

        if (!navigator.geolocation) {
            // fallback: open directions with destination only
            const dst = `${destCoords.lat},${destCoords.lon}`;
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dst)}`, '_blank');
            return;
        }

        navigator.geolocation.getCurrentPosition((pos) => {
            const uLat = pos.coords.latitude;
            const uLon = pos.coords.longitude;
            setUserCoords({ lat: uLat, lon: uLon });
            const d = haversineKm(uLat, uLon, parseFloat(destCoords.lat), parseFloat(destCoords.lon));
            setDistanceKm(d);
            const origin = `${uLat},${uLon}`;
            const destination = `${destCoords.lat},${destCoords.lon}`;
            window.open(`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`, '_blank');
        }, (err) => {
            // permission denied or error — open directions with destination only
            const dst = `${destCoords.lat},${destCoords.lon}`;
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dst)}`, '_blank');
        }, { enableHighAccuracy: true, timeout: 10000 });
    };

    // Removed 3D tilt; will use subtle lift animations instead

    return (
        <div className={`min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8 ${theme === 'light' ? 'bg-gray-50' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
            {/* Back Button */}
            <motion.button
                onClick={() => navigate('/tools')}
                whileHover={{ x: -4 }}
                className={`flex items-center gap-2 mb-8 px-4 py-2 rounded-lg transition-colors ${theme === 'light'
                    ? 'text-blue-600 hover:bg-blue-50'
                    : 'text-blue-400 hover:bg-blue-900/20'
                    }`}
            >
                <ArrowLeft size={20} />
                Back to Tools
            </motion.button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-6xl mx-auto"
            >
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg">
                        <Search size={32} />
                    </div>
                    <div>
                        <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-emerald-400'}`}>
                            OSINT Tool
                        </h1>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Gather open-source intelligence on targets
                        </p>
                    </div>
                </div>

                {/* Input Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className={`rounded-xl p-8 mb-8 backdrop-blur-xl border ${theme === 'light'
                        ? 'bg-white/80 border-gray-200'
                        : 'bg-slate-800/50 border-slate-700/50'
                        }`}
                >
                    <div className="mb-6">
                        <label className={`block text-sm font-semibold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Target Type
                        </label>
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {['phone', 'username'].map((type) => (
                                <motion.button
                                    key={type}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setTargetType(type)}
                                    className={`py-3 px-4 rounded-lg font-semibold transition-all capitalize border-2 ${targetType === type
                                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent'
                                        : theme === 'light'
                                            ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                                            : 'bg-slate-700/30 text-gray-300 border-slate-600 hover:bg-slate-700/50'
                                        }`}
                                >
                                    {type}
                                </motion.button>
                            ))}
                        </div>

                        <label className={`block text-sm font-semibold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            {targetType === 'phone' && 'Phone Number'}
                            {targetType === 'username' && 'Username'}
                        </label>
                        <div className="flex gap-3 items-center">
                            <div className="relative flex-1">
                                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 ${theme === 'light' ? '' : 'text-gray-300'}`} size={18} />
                                <input
                                    type="text"
                                    value={target}
                                    onChange={(e) => setTarget(e.target.value)}
                                    placeholder={targetType === 'phone' ? '+1234567890' : 'username'}
                                    onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                                    className={`w-full pl-12 pr-4 py-3 rounded-xl border-0 outline-none transition-shadow ${theme === 'light'
                                        ? 'bg-gray-50 shadow-inner text-gray-900'
                                        : 'bg-slate-700/60 shadow-inner text-white'
                                        }`}
                                />
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleScan}
                                disabled={loading}
                                className="flex-shrink-0 px-7 py-3 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-2xl font-semibold shadow-xl hover:shadow-2xl transition-transform disabled:opacity-60 flex items-center gap-3"
                            >
                                <Zap size={18} />
                                <span>{loading ? 'Gathering...' : 'Search'}</span>
                            </motion.button>
                        </div>
                    </div>

                        <div className={`p-3 rounded-lg text-sm ${theme === 'light'
                            ? 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700'
                            : 'bg-gradient-to-r from-purple-900/20 to-pink-900/20 text-purple-300'
                            }`}>
                            <div className="flex items-center gap-2"><span className="text-sm">💡</span> <span>Tip: Enter a valid {targetType === 'phone' ? 'phone number' : 'username'} to search</span></div>
                        </div>
                </motion.div>

                {/* Results Section */}
                {results && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className={`rounded-xl p-8 backdrop-blur-xl border ${theme === 'light'
                            ? 'bg-white/90 border-gray-200 shadow-2xl'
                            : 'bg-gradient-to-br from-slate-900/50 to-emerald-900/10 border-slate-700/40 shadow-2xl'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-emerald-300'}`}>
                                Intelligence Results
                            </h2>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={copyToClipboard}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${copied
                                    ? 'bg-green-500 text-white'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                    }`}
                            >
                                {copied ? (
                                    <>
                                        <CheckCircle size={18} />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy size={18} />
                                        Copy Results
                                    </>
                                )}
                            </motion.button>
                        </div>

                        <div className="space-y-6">
                            {/* Hero Card with Main Info */}
                            <motion.div className={`relative overflow-hidden rounded-2xl border-2 ${theme === 'light' ? 'bg-gradient-to-br from-white to-gray-50 border-gray-200' : 'bg-gradient-to-br from-slate-900 to-emerald-900/10 border-slate-700'}`} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}>
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                >
                                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl -z-0" />
                                
                                    <div className="relative p-8 z-10">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-6">
                                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-emerald-50 text-3xl font-bold shadow-xl ring-1 ring-white/6">
                                                {(results.name || 'U').charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h2 className={`text-3xl font-extrabold tracking-tight ${theme === 'light' ? 'text-gray-900' : 'text-emerald-300'}`}>
                                                    {results.name || 'Unknown'}
                                                </h2>
                                                <div className="flex items-center gap-3 mt-2">
                                                    <span className={`text-sm px-2 py-1 rounded-full text-xs font-semibold ${theme === 'light' ? 'bg-gray-100 text-gray-800' : 'bg-slate-700 text-gray-100'}`}>{results.carrier || 'Carrier'}</span>
                                                    <span className={`text-sm px-2 py-1 rounded-full text-xs font-semibold ${theme === 'light' ? 'bg-gray-100 text-gray-800' : 'bg-slate-700 text-gray-100'}`}>{results.circle || 'Circle'}</span>
                                                </div>
                                                <div className="mt-3 text-sm text-gray-500 dark:text-gray-300 max-w-xl">{formatAddress(results.address)}</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-3xl font-extrabold text-emerald-300 tracking-tight">
                                                {results.phone || results.mobile}
                                            </div>
                                            <div className="mt-2 flex items-center justify-end gap-2">
                                                <button onClick={copyToClipboard} className="text-xs px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white">Copy JSON</button>
                                            </div>
                                        </div>
                                    </div>

                                        <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 mt-4`}>
                                        <div className={`p-4 rounded-xl ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <div className="text-xs font-semibold text-gray-600 uppercase">User ID</div>
                                            <div className="text-sm font-mono mt-2 break-all">{results.id || 'N/A'}</div>
                                        </div>
                                        <div className={`p-4 rounded-xl ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <div className="text-xs font-semibold text-emerald-700 uppercase">ID Number</div>
                                            <div className="text-sm font-mono mt-2 break-all">{results.id_number || 'N/A'}</div>
                                        </div>
                                        <div className={`p-4 rounded-xl ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <div className="text-xs font-semibold text-emerald-700 uppercase">Father</div>
                                            <div className="text-sm mt-2 text-emerald-200">{results.father_name || 'N/A'}</div>
                                        </div>
                                        <div className={`p-4 rounded-xl ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <div className="text-xs font-semibold text-emerald-700 uppercase">Email</div>
                                            <div className="text-sm font-mono mt-2 break-all text-emerald-200">{results.email || 'N/A'}</div>
                                        </div>
                                    </div>
                                </div>
                                </motion.div>
                            </motion.div>

                            {/* Detailed Information Grid */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                transition={{ delay: 0.1 }}
                                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                            >
                                {/* Mobile Information */}
                                <div className={`lg:col-span-2 p-6 rounded-2xl border-2 backdrop-blur-xl ${theme === 'light' ? 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200' : 'bg-gradient-to-br from-blue-900/40 to-cyan-900/40 border-blue-700/50'}`}>
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                        <span className="text-2xl">📱</span>
                                        <span className={theme === 'light' ? 'text-blue-900' : 'text-blue-200'}>Mobile Information</span>
                                    </h3>
                                    <div className="space-y-3">
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>Primary Number</span>
                                            <div className="text-lg font-mono font-bold mt-1 text-emerald-200">{results.phone || results.mobile}</div>
                                        </div>
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>Alternate Number</span>
                                            <div className="text-lg font-mono font-bold mt-1 text-emerald-200">{Array.isArray(results.alt_mobile) ? results.alt_mobile.join(', ') : (results.alt_mobile || 'N/A')}</div>
                                        </div>
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>Network Circle</span>
                                            <div className="text-lg font-bold mt-1 text-emerald-200">{results.circle || 'N/A'}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Personal Details */}
                                <div className={`p-6 rounded-2xl border-2 backdrop-blur-xl ${theme === 'light' ? 'bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200' : 'bg-gradient-to-br from-pink-900/40 to-rose-900/40 border-pink-700/50'}`}>
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                        <span className="text-2xl">👤</span>
                                        <span className={theme === 'light' ? 'text-pink-900' : 'text-pink-200'}>Personal Details</span>
                                    </h3>
                                    <div className="space-y-3">
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>Full Name</span>
                                            <div className="text-lg font-bold mt-1 text-emerald-200">{results.name || 'N/A'}</div>
                                        </div>
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>Father Name</span>
                                            <div className="text-lg font-bold mt-1 text-emerald-200">{results.father_name || 'N/A'}</div>
                                        </div>
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>Email Address</span>
                                            <div className="text-lg font-mono mt-1 break-all text-emerald-200">{results.email || 'N/A'}</div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Address Section - Full Width */}
                            {results.address && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    transition={{ delay: 0.2 }}
                                    className={`p-6 rounded-2xl border-2 backdrop-blur-xl ${theme === 'light' ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200' : 'bg-gradient-to-br from-amber-900/40 to-orange-900/40 border-amber-700/50'}`}
                                >
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                        <span className="text-2xl">📍</span>
                                        <span className={theme === 'light' ? 'text-amber-900' : 'text-amber-200'}>Complete Address</span>
                                    </h3>
                                    <div className={`p-4 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'} border-l-4 border-amber-500`}>
                                        <p className={`text-base leading-relaxed ${theme === 'light' ? 'text-emerald-800' : 'text-emerald-200'}`}>
                                            {results.address.replace(/!+/g, ', ').replace(/\s{2,}/g, ' ').replace(/^\./, '').trim()}
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Identifier Cards */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                transition={{ delay: 0.3 }}
                                className="grid grid-cols-1 md:grid-cols-2 gap-6"
                            >
                                {/* ID Section */}
                                <div className={`p-6 rounded-2xl border-2 backdrop-blur-xl ${theme === 'light' ? 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200' : 'bg-gradient-to-br from-indigo-900/40 to-blue-900/40 border-indigo-700/50'}`}>
                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                        <span className="text-2xl">🆔</span>
                                        <span className={theme === 'light' ? 'text-indigo-900' : 'text-indigo-200'}>Identifiers</span>
                                    </h3>
                                    <div className="space-y-3">
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'} border-l-4 border-indigo-500`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>User ID</span>
                                            <div className="text-lg font-mono font-bold mt-2 break-all text-emerald-200">{results.id || 'N/A'}</div>
                                        </div>
                                        <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'} border-l-4 border-blue-500`}>
                                            <span className={`text-xs font-bold uppercase ${theme === 'light' ? 'text-emerald-700' : 'text-emerald-300'}`}>ID Number</span>
                                            <div className="text-lg font-mono font-bold mt-2 break-all text-emerald-200">{results.id_number || 'N/A'}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-3 h-full">
                                    <motion.button 
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={copyToClipboard}
                                        className="flex-1 px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold shadow-xl hover:shadow-2xl transition-all text-lg"
                                    >
                                        {copied ? '✓ Copied to Clipboard' : '📋 Copy All JSON'}
                                    </motion.button>
                                    <motion.button 
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setShowRaw(r => !r)}
                                        className={`flex-1 px-6 py-4 rounded-2xl font-bold shadow-lg transition-all text-lg ${showRaw ? 'bg-red-500 text-white' : (theme === 'light' ? 'bg-gray-200 text-gray-900' : 'bg-slate-700 text-white')}`}
                                    >
                                        {showRaw ? '✕ Hide Raw' : '📄 Show Raw'}
                                    </motion.button>
                                </div>
                            </motion.div>

                            {/* Map Section - Enhanced with Directions */}
                            {results.address && ( 
                                <motion.div className={`overflow-hidden rounded-2xl border-2 shadow-2xl ${theme === 'light' ? 'border-gray-200 bg-gradient-to-br from-white to-gray-50' : 'border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900'}`} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ delay: 0.4 }}
                                    >
                                    {/* Header with Mode Toggle */}
                                    <div className="p-4 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white font-bold flex items-center justify-between shadow-lg flex-wrap gap-2">
                                        <span className="text-lg flex items-center gap-2">{showDirections ? '🧭 Directions' : '🗺️ Location Map'}</span>
                                        <div className="flex gap-2">
                                                <motion.button
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={handleGetDirections}
                                                    className={`text-sm px-3 py-1 rounded-lg font-semibold transition-all bg-indigo-600 hover:bg-indigo-700 text-white`}
                                                >
                                                    🧭 Get Directions
                                                </motion.button>
                                            <a 
                                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(results.address.replace(/!+/g, ', '))}`} 
                                                target="_blank" 
                                                rel="noreferrer" 
                                                className="text-sm bg-white/90 text-slate-900 px-3 py-1 rounded-lg transition-all font-semibold"
                                            >
                                                📤 Full Map
                                            </a>
                                        </div>
                                    </div>

                                    {/* Content Grid */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                                        {/* Map/Directions View */}
                                        <div className="lg:col-span-2 h-96 bg-gradient-to-br from-gray-300 to-gray-400 relative overflow-hidden flex flex-col">
                                            {showDirections ? (
                                                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30">
                                                    <div className="text-center">
                                                        <div className="text-5xl mb-4">🧭</div>
                                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-emerald-300 mb-2">Get Directions</h3>
                                                        <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-sm">
                                                            Click the button below to open full turn-by-turn directions in Google Maps
                                                        </p>
                                                        <div className="space-y-3">
                                                            <a 
                                                                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(results.address.replace(/!+/g, ', '))}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-block px-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-lg hover:shadow-xl transition-all"
                                                            >
                                                                🚗 Get Directions in Google Maps
                                                            </a>
                                                            <div className={`p-4 rounded-lg text-sm ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                                                <div className="font-semibold mb-2 text-emerald-700">📍 Destination</div>
                                                                <div className="text-xs leading-relaxed text-emerald-200">{results.address.replace(/!+/g, ', ').replace(/\s{2,}/g, ' ').replace(/^\./, '').trim()}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-full h-full overflow-hidden rounded-b-2xl">
                                                    <iframe 
                                                        title="map" 
                                                        width="100%" 
                                                        height="100%" 
                                                        frameBorder="0" 
                                                        loading="lazy"
                                                        src={`https://www.google.com/maps?q=${encodeURIComponent(results.address.replace(/!+/g, ', '))}&output=embed`} 
                                                        className="w-full h-full rounded-md shadow-inner"
                                                    />
                                                </div>
                                            )}
                                            
                                            {/* Map overlay info */}
                                            <div className="absolute top-4 left-4 bg-emerald-50/95 backdrop-blur-md rounded-xl shadow-xl p-3 max-w-xs border border-emerald-100/40">
                                                <div className="text-sm font-bold text-emerald-900">📍 {showDirections ? 'Destination' : 'Location'}</div>
                                                <div className="text-xs text-emerald-700 mt-1 line-clamp-2">
                                                    {results.address.replace(/!+/g, ', ').replace(/\s{2,}/g, ' ').replace(/^\./, '').trim()}
                                                </div>
                                            </div>

                                            {/* Distance indicator */}
                                            {showDirections && (
                                                <div className="absolute bottom-4 right-4 bg-emerald-50/95 backdrop-blur-md rounded-xl shadow-xl px-4 py-3 border border-emerald-100/40">
                                                    <div className="text-xs font-semibold text-emerald-700">🔗 Tip</div>
                                                    <div className="text-sm font-bold text-emerald-600 mt-1">Click button to see</div>
                                                    <div className="text-xs text-emerald-500">distance & time info</div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Location Details Sidebar */}
                                        <div className={`p-6 flex flex-col justify-between overflow-y-auto ${theme === 'light' ? 'bg-gradient-to-b from-blue-50 to-cyan-50' : 'bg-gradient-to-b from-blue-900/30 to-cyan-900/30'}`}>
                                            <div className="space-y-4">
                                                <div>
                                                    <div className="text-sm font-bold text-blue-600 dark:text-blue-300 uppercase tracking-wide mb-2">📍 Full Address</div>
                                                    <div className={`text-sm leading-relaxed p-3 rounded-lg ${theme === 'light' ? 'bg-emerald-50' : 'bg-emerald-900/20'}`}>
                                                        <div className="text-emerald-700">{results.address.replace(/!+/g, ', ').replace(/\s{2,}/g, ' ').replace(/^\./, '').trim()}</div>
                                                    </div>
                                                </div>

                                                <div className="border-t border-blue-200 dark:border-blue-700 pt-4">
                                                    <div className="text-xs font-bold text-green-600 dark:text-green-300 uppercase tracking-wide mb-2">🌐 Location Info</div>
                                                    <div className="space-y-2">
                                                        <div className={`p-3 rounded-lg text-xs ${theme === 'light' ? 'bg-white/60' : 'bg-slate-800/50'}`}>
                                                            <span className="font-semibold">Network Circle:</span>
                                                            <div className="text-green-600 dark:text-green-400 font-bold mt-1">{results.circle || 'N/A'}</div>
                                                        </div>
                                                        <div className={`p-3 rounded-lg text-xs ${theme === 'light' ? 'bg-white/60' : 'bg-slate-800/50'}`}>
                                                            <span className="font-semibold">Carrier:</span>
                                                            <div className="text-purple-600 dark:text-purple-400 font-bold mt-1">{results.carrier || 'N/A'}</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="border-t border-blue-200 dark:border-blue-700 pt-4">
                                                    <div className="text-xs font-bold text-orange-600 dark:text-orange-300 uppercase tracking-wide mb-2">📞 Contact</div>
                                                    <div className={`p-3 rounded-lg text-xs ${theme === 'light' ? 'bg-white/60' : 'bg-slate-800/50'}`}>
                                                        <span className="font-semibold">Phone:</span>
                                                        <div className="text-orange-600 dark:text-orange-400 font-mono font-bold mt-1 break-all">{results.phone}</div>
                                                    </div>
                                                </div>

                                                {showDirections && (
                                                    <div className={`border-t border-blue-200 dark:border-blue-700 pt-4 p-3 rounded-lg ${theme === 'light' ? 'bg-blue-100/50' : 'bg-blue-900/30'}`}>
                                                        <div className="text-xs font-bold text-blue-600 dark:text-blue-300 uppercase tracking-wide mb-2">🧭 Navigation Tip</div>
                                                        <div className="text-xs text-gray-700 dark:text-gray-300">
                                                            Use the map to see turn-by-turn directions. Distance varies based on your current location.
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="mt-4 space-y-2">
                                                <motion.button 
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={handleGetDirections}
                                                    className="w-full py-3 px-3 text-center rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all"
                                                >
                                                    🧭 Get Directions
                                                </motion.button>
                                                <a 
                                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(results.address.replace(/!+/g, ', '))}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="w-full py-3 px-3 text-center block rounded-lg bg-white/90 text-slate-900 font-bold text-sm shadow transition-all"
                                                >
                                                    📤 Open Full Map
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                                </motion.div>
                            )}

                            {/* Raw JSON Section */}
                            {showRaw && results.raw && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }} 
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`p-6 rounded-2xl border-2 backdrop-blur-xl ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-slate-800/50 border-slate-700'}`}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-bold">📋 Raw API Response</h3>
                                        <button onClick={copyToClipboard} className="text-sm px-3 py-1 rounded-md bg-indigo-600 text-white">Copy JSON</button>
                                    </div>
                                        <div className={`p-4 rounded-xl overflow-auto max-h-96 ${theme === 'light' ? 'bg-gray-100 text-gray-900' : 'bg-slate-900 text-gray-100'} font-mono text-sm border-2 ${theme === 'light' ? 'border-gray-300' : 'border-slate-700'}`}>
                                            {JSON.stringify(results.raw || results, null, 2)}
                                        </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}

                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-center items-center py-12"
                    >
                        <div className="relative w-16 h-16">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="absolute inset-0 border-4 border-transparent border-t-purple-500 border-r-pink-500 rounded-full"
                            />
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default OSINTTool;
