import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, ArrowLeft, Copy, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const DomainEnumerationTool = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [domain, setDomain] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState([]);
    const [whoisData, setWhoisData] = useState(null);
    const [copied, setCopied] = useState(false);

    const handleScan = async () => {
        if (!domain.trim()) {
            alert('Please enter a domain');
            return;
        }

        setLoading(true);
        try {
            // Simulated subdomain enumeration
            setTimeout(() => {
                const mockSubdomains = [
                    `www.${domain}`,
                    `mail.${domain}`,
                    `api.${domain}`,
                    `admin.${domain}`,
                    `dev.${domain}`,
                    `staging.${domain}`,
                    `cdn.${domain}`,
                    `ftp.${domain}`,
                    `blog.${domain}`,
                    `shop.${domain}`,
                ];
                setResults(mockSubdomains);
                setLoading(false);
            }, 1200);

            // Fetch WHOIS data from backend if available; fall back to public RDAP if backend fails
            try {
                const api = (await import('../../utils/api')).default;
                const resp = await api.get('/tools/whois', { params: { domain } });
                setWhoisData(resp.data.whois || null);
            } catch (whoisErr) {
                // If backend route returns 404 or other error, attempt RDAP fallback
                const status = whoisErr.response?.status;
                const message = whoisErr.response?.data?.message || whoisErr.message;
                try {
                    const rdapRes = await fetch(`https://rdap.org/domain/${domain}`);
                    if (rdapRes.ok) {
                        const rdapJson = await rdapRes.json();
                        const mapped = {
                            domain: rdapJson.ldhName || domain,
                            registrar: rdapJson.entities?.find(e => e.roles && e.roles.includes('registrar'))?.vcardArray?.[1]?.find(i => i[0] === 'org')?.[3] || rdapJson.registrar,
                            creationDate: rdapJson.events?.find(ev => ev.eventAction === 'registration')?.eventDate,
                            expiryDate: rdapJson.events?.find(ev => ev.eventAction === 'expiration')?.eventDate,
                            nameServers: (rdapJson.nameservers || []).map(n => n.ldhName || n.handle || n),
                            raw: JSON.stringify(rdapJson, null, 2),
                        };
                        setWhoisData(mapped);
                    } else {
                        setWhoisData({ error: `WHOIS lookup failed: ${status || rdapRes.status} - ${message}` });
                    }
                } catch (rdapErr) {
                    setWhoisData({ error: `WHOIS lookup failed: ${message}` });
                }
            }
        } catch (error) {
            alert('Error scanning domain');
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        const text = results.join('\n');
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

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
                className="max-w-4xl mx-auto"
            >
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg">
                        <Globe size={32} />
                    </div>
                    <div>
                        <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Domain & Subdomain Enumeration
                        </h1>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Discover all subdomains associated with a target domain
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
                            Target Domain
                        </label>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={domain}
                                onChange={(e) => setDomain(e.target.value)}
                                placeholder="example.com"
                                onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                                className={`flex-1 px-4 py-3 rounded-lg border-2 outline-none transition-colors ${theme === 'light'
                                    ? 'bg-gray-50 border-gray-300 focus:border-blue-500 text-gray-900'
                                    : 'bg-slate-700/50 border-slate-600 focus:border-blue-500 text-white'
                                    }`}
                            />
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleScan}
                                disabled={loading}
                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {loading ? 'Scanning...' : 'Scan'}
                            </motion.button>
                        </div>
                    </div>

                    <div className={`p-3 rounded-lg text-sm ${theme === 'light'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-blue-900/20 text-blue-300'
                        }`}>
                        💡 Tip: Enter a domain name like "google.com" to find its subdomains
                    </div>
                </motion.div>

                {/* Results Section */}
                {results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className={`rounded-xl p-8 backdrop-blur-xl border ${theme === 'light'
                            ? 'bg-white/80 border-gray-200'
                            : 'bg-slate-800/50 border-slate-700/50'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                    Found Subdomains
                                </h2>
                                <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                    {results.length} subdomains discovered
                                </p>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={copyToClipboard}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${copied
                                    ? 'bg-green-500 text-white'
                                    : theme === 'light'
                                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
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
                                        Copy All
                                    </>
                                )}
                            </motion.button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {results.map((subdomain, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className={`p-4 rounded-lg border-2 flex items-center justify-between cursor-pointer hover:shadow-md transition-all ${theme === 'light'
                                        ? 'bg-gray-50 border-gray-200'
                                        : 'bg-slate-700/30 border-slate-600/50'
                                        }`}
                                    onClick={() => {
                                        navigator.clipboard.writeText(subdomain);
                                        setCopied(true);
                                        setTimeout(() => setCopied(false), 2000);
                                    }}
                                >
                                    <span className={`font-mono text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                                        {subdomain}
                                    </span>
                                    <Copy size={16} className="text-blue-500 opacity-0 hover:opacity-100 transition-opacity" />
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {whoisData && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-xl p-6 mt-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
                        <h3 className="text-xl font-bold mb-4">WHOIS Information</h3>
                        {whoisData.error ? (
                            <div className="text-sm text-red-500">WHOIS lookup failed: {whoisData.error}</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-mono">
                                <div>
                                    <div className="font-semibold">Domain:</div>
                                    <div>{whoisData.domainName || whoisData.domain || domain}</div>
                                </div>
                                <div>
                                    <div className="font-semibold">Registrar</div>
                                    <div>{whoisData.registrar || whoisData.registrarName || '—'}</div>
                                </div>
                                <div>
                                    <div className="font-semibold">Creation Date</div>
                                    <div>{whoisData.creationDate || whoisData.createdDate || '—'}</div>
                                </div>
                                <div>
                                    <div className="font-semibold">Expiry Date</div>
                                    <div>{whoisData.registrarRegistrationExpirationDate || whoisData.expiryDate || whoisData.registryExpiryDate || '—'}</div>
                                </div>
                                <div className="md:col-span-2">
                                    <div className="font-semibold">Name Servers</div>
                                    <div>{(whoisData.nameServers || whoisData.nameservers || []).join(', ') || '—'}</div>
                                </div>
                                <div className="md:col-span-2">
                                    <div className="font-semibold">Raw WHOIS</div>
                                    <pre className="mt-2 p-3 bg-gray-900/5 rounded max-h-64 overflow-auto text-xs">{whoisData.raw || whoisData.whois || JSON.stringify(whoisData, null, 2)}</pre>
                                </div>
                            </div>
                        )}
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
                                className="absolute inset-0 border-4 border-transparent border-t-blue-500 border-r-cyan-500 rounded-full"
                            />
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default DomainEnumerationTool;
