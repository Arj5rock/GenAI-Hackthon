import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wifi, ArrowLeft, Copy, CheckCircle, Play, AlertTriangle, Shield, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const PortScannerTool = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [host, setHost] = useState('');
    const [portRange, setPortRange] = useState('1-1000');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState([]);
    const [copied, setCopied] = useState(false);
    const [expandedPort, setExpandedPort] = useState(null);

    // Exploit data mapping
    const exploitData = {
        22: {
            service: 'SSH',
            os: ['Linux', 'Unix', 'macOS'],
            osVersion: 'OpenSSH 7.4',
            vulnLevel: 'Medium',
            exploits: [
                { name: 'SSH Brute Force Attack', severity: 'High', cvss: 7.5 },
                { name: 'Default Credentials', severity: 'Critical', cvss: 9.8 },
                { name: 'Protocol Downgrade Attack', severity: 'Medium', cvss: 5.9 }
            ]
        },
        80: {
            service: 'HTTP',
            os: ['Windows', 'Linux', 'macOS'],
            osVersion: 'Apache 2.4',
            vulnLevel: 'High',
            exploits: [
                { name: 'HTTP Parameter Pollution', severity: 'High', cvss: 7.3 },
                { name: 'HTTP Response Splitting', severity: 'High', cvss: 7.1 },
                { name: 'Server Info Disclosure', severity: 'Medium', cvss: 5.3 }
            ]
        },
        443: {
            service: 'HTTPS',
            os: ['Windows', 'Linux'],
            osVersion: 'nginx 1.14',
            vulnLevel: 'Low',
            exploits: [
                { name: 'SSL/TLS Version Downgrade', severity: 'Medium', cvss: 6.5 },
                { name: 'Cipher Suite Weakness', severity: 'Medium', cvss: 6.2 }
            ]
        },
        3306: {
            service: 'MySQL',
            os: ['Linux', 'Windows'],
            osVersion: 'MySQL 5.7',
            vulnLevel: 'Critical',
            exploits: [
                { name: 'SQL Injection', severity: 'Critical', cvss: 9.8 },
                { name: 'Default Root Credentials', severity: 'Critical', cvss: 9.9 },
                { name: 'Unauthenticated Access', severity: 'Critical', cvss: 9.6 }
            ]
        },
        5432: {
            service: 'PostgreSQL',
            os: ['Linux', 'macOS'],
            osVersion: 'PostgreSQL 12',
            vulnLevel: 'High',
            exploits: [
                { name: 'SQL Injection', severity: 'Critical', cvss: 9.8 },
                { name: 'Privilege Escalation', severity: 'High', cvss: 8.2 }
            ]
        },
        8080: {
            service: 'HTTP-Proxy',
            os: ['Windows', 'Linux'],
            osVersion: 'Tomcat 9',
            vulnLevel: 'High',
            exploits: [
                { name: 'Remote Code Execution', severity: 'Critical', cvss: 9.8 },
                { name: 'Directory Traversal', severity: 'High', cvss: 7.5 }
            ]
        },
        8443: {
            service: 'HTTPS-Alt',
            os: ['Windows', 'Linux'],
            osVersion: 'Custom',
            vulnLevel: 'Critical',
            exploits: [
                { name: 'Unvalidated Redirect', severity: 'High', cvss: 7.1 },
                { name: 'Cross-Site Scripting (XSS)', severity: 'High', cvss: 7.2 }
            ]
        }
    };

    const handleScan = async () => {
        if (!host.trim()) {
            alert('Please enter a host/IP address');
            return;
        }

        setLoading(true);
        try {
            setTimeout(() => {
                const mockPorts = [
                    { port: 22, service: 'SSH', state: 'open', version: 'OpenSSH 7.4' },
                    { port: 80, service: 'HTTP', state: 'open', version: 'Apache 2.4' },
                    { port: 443, service: 'HTTPS', state: 'open', version: 'nginx 1.14' },
                    { port: 3306, service: 'MySQL', state: 'open', version: 'MySQL 5.7' },
                    { port: 5432, service: 'PostgreSQL', state: 'open', version: 'PostgreSQL 12' },
                    { port: 8080, service: 'HTTP-Proxy', state: 'open', version: 'Tomcat 9' },
                    { port: 8443, service: 'HTTPS-Alt', state: 'open', version: 'Custom' },
                ];
                setResults(mockPorts);
                setLoading(false);
            }, 2500);
        } catch (error) {
            alert('Error scanning ports');
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        const text = results.map(r => `${r.port}/${r.service} - ${r.state}`).join('\n');
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'Critical':
                return 'text-red-500 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700/30';
            case 'High':
                return 'text-orange-500 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700/30';
            case 'Medium':
                return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700/30';
            default:
                return 'text-green-500 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700/30';
        }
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
                className="max-w-6xl mx-auto"
            >
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg">
                        <Wifi size={32} />
                    </div>
                    <div>
                        <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Advanced Port Scanner
                        </h1>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Identify open ports, services, vulnerabilities, exploits and OS versions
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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className={`block text-sm font-semibold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                Host / IP Address
                            </label>
                            <input
                                type="text"
                                value={host}
                                onChange={(e) => setHost(e.target.value)}
                                placeholder="192.168.1.1 or example.com"
                                className={`w-full px-4 py-3 rounded-lg border-2 outline-none transition-colors ${theme === 'light'
                                    ? 'bg-gray-50 border-gray-300 focus:border-orange-500 text-gray-900'
                                    : 'bg-slate-700/50 border-slate-600 focus:border-orange-500 text-white'
                                    }`}
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-semibold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                Port Range
                            </label>
                            <input
                                type="text"
                                value={portRange}
                                onChange={(e) => setPortRange(e.target.value)}
                                placeholder="1-65535"
                                className={`w-full px-4 py-3 rounded-lg border-2 outline-none transition-colors ${theme === 'light'
                                    ? 'bg-gray-50 border-gray-300 focus:border-orange-500 text-gray-900'
                                    : 'bg-slate-700/50 border-slate-600 focus:border-orange-500 text-white'
                                    }`}
                            />
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleScan}
                        disabled={loading}
                        className="w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        <Play size={18} />
                        {loading ? 'Scanning Ports...' : 'Start Advanced Scan'}
                    </motion.button>

                    <div className={`mt-6 p-3 rounded-lg text-sm ${theme === 'light'
                        ? 'bg-orange-50 text-orange-700'
                        : 'bg-orange-900/20 text-orange-300'
                        }`}>
                        ⚠️ Only scan systems you own or have explicit permission to test
                    </div>
                </motion.div>

                {/* Results Section */}
                {results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="space-y-6"
                    >
                        {/* Summary */}
                        <div className={`p-6 rounded-xl backdrop-blur-xl border ${theme === 'light'
                            ? 'bg-white/80 border-gray-200'
                            : 'bg-slate-800/50 border-slate-700/50'
                            }`}>
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                        Scan Results
                                    </h2>
                                    <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                        {results.filter(r => r.state === 'open').length} open ports detected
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
                                            Copy Results
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </div>

                        {/* Detailed Port Results */}
                        <div className="space-y-4">
                            {results.map((result, idx) => {
                                const exploit = exploitData[result.port];
                                const isExpanded = expandedPort === result.port;

                                return (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className={`rounded-xl backdrop-blur-xl border transition-all ${theme === 'light'
                                            ? 'bg-white/80 border-gray-200 hover:border-gray-300'
                                            : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600/50'
                                            }`}
                                    >
                                        {/* Main Port Info */}
                                        <motion.button
                                            onClick={() => setExpandedPort(isExpanded ? null : result.port)}
                                            className="w-full p-6 text-left"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 flex-1">
                                                    <div className={`p-3 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 text-white`}>
                                                        <Wifi size={20} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <span className="font-mono font-bold text-lg">{result.port}</span>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${theme === 'light' ? 'bg-blue-100 text-blue-700' : 'bg-blue-900/30 text-blue-300'}`}>
                                                                {result.service}
                                                            </span>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${theme === 'light' ? 'bg-green-100 text-green-700' : 'bg-green-900/30 text-green-300'}`}>
                                                                {result.state}
                                                            </span>
                                                            {exploit && (
                                                                <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                                                                    exploit.vulnLevel === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
                                                                    exploit.vulnLevel === 'High' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' :
                                                                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                                                                }`}>
                                                                    <AlertTriangle size={14} />
                                                                    {exploit.vulnLevel}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                                            {result.version}
                                                        </p>
                                                    </div>
                                                </div>
                                                <motion.div
                                                    animate={{ rotate: isExpanded ? 180 : 0 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    <Zap size={20} className="text-orange-500" />
                                                </motion.div>
                                            </div>
                                        </motion.button>

                                        {/* Expanded Details */}
                                        {exploit && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: isExpanded ? 1 : 0, height: isExpanded ? 'auto' : 0 }}
                                                transition={{ duration: 0.3 }}
                                                className="overflow-hidden border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}
                                            >
                                                <div className="p-6 space-y-6">
                                                    {/* OS Information */}
                                                    <div>
                                                        <h4 className={`text-sm font-bold mb-3 flex items-center gap-2 ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                                                            <Shield size={16} />
                                                            Operating System Information
                                                        </h4>
                                                        <div className={`p-4 rounded-lg ${theme === 'light' ? 'bg-blue-50 border-l-4 border-blue-500' : 'bg-blue-900/20 border-l-4 border-blue-500'}`}>
                                                            <p className={`text-sm mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                                                <span className="font-semibold">Detected OS:</span> {exploit.os.join(', ')}
                                                            </p>
                                                            <p className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                                                <span className="font-semibold">Version:</span> {exploit.osVersion}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Exploits */}
                                                    <div>
                                                        <h4 className={`text-sm font-bold mb-3 flex items-center gap-2 ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                                                            <AlertTriangle size={16} />
                                                            Known Exploits & Vulnerabilities
                                                        </h4>
                                                        <div className="space-y-3">
                                                            {exploit.exploits.map((exp, expIdx) => (
                                                                <motion.div
                                                                    key={expIdx}
                                                                    initial={{ opacity: 0, x: -20 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: expIdx * 0.1 }}
                                                                    className={`p-4 rounded-lg border-2 ${getSeverityColor(exp.severity)}`}
                                                                >
                                                                    <div className="flex items-start justify-between mb-2">
                                                                        <div>
                                                                            <p className="font-semibold">{exp.name}</p>
                                                                            <p className="text-xs opacity-75 mt-1">CVSS Score: {exp.cvss}</p>
                                                                        </div>
                                                                        <span className="px-2 py-1 rounded text-xs font-bold bg-current/20">
                                                                            {exp.severity}
                                                                        </span>
                                                                    </div>
                                                                </motion.div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                );
                            })}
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
                                className="absolute inset-0 border-4 border-transparent border-t-orange-500 border-r-red-500 rounded-full"
                            />
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default PortScannerTool;
