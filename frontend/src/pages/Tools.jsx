import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Globe, Search, Wifi, Mail, Lock, ArrowRight, Zap, Shield, TrendingUp } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Tools = () => {
    const { theme } = useTheme();
    const { userRole, profile, getProfile } = useAuth();
    const navigate = useNavigate();
    const [hoveredTool, setHoveredTool] = useState(null);

    // Allow access if admin OR profile.toolsEnabled is true
    const hasAccess = (userRole === 'admin') || (profile && profile.toolsEnabled);
    if (!hasAccess) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${theme === 'light' ? 'bg-gray-50' : 'bg-slate-900'}`}>
                <div className={`text-center p-8 rounded-xl ${theme === 'light' ? 'bg-white' : 'bg-slate-800'}`}>
                    <h2 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>
                        Access Denied
                    </h2>
                    <p className={`mb-6 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Only users with Tools access can view this section. Ask an admin to enable Tools for your account.
                    </p>
                    <div className="flex items-center justify-center gap-3">
                        <button
                            onClick={async () => { try { await getProfile(); } catch (e) { console.warn('Refresh profile failed', e); } }}
                            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            Refresh Profile
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const tools = [
        {
            id: 1,
            title: 'Domain & Subdomain Enumeration',
            description: 'Discover and map all subdomains associated with a target domain. Identify hidden infrastructure and potential attack surfaces.',
            icon: Globe,
            color: 'from-blue-500 to-cyan-500',
            path: '/tools/domain-enumeration',
            delay: 0.1,
            badge: 'Advanced',
            features: ['Subdomain Mapping', 'DNS Records', 'WHOIS Data']
        },
        {
            id: 2,
            title: 'OSINT Tool',
            description: 'Gather open-source intelligence on targets. Extract public information, email patterns, and digital footprints.',
            icon: Search,
            color: 'from-purple-500 to-pink-500',
            path: '/tools/osint',
            delay: 0.2,
            badge: 'Intelligence',
            features: ['Email Finder', 'Profile Search', 'Breach Check']
        },
        {
            id: 3,
            title: 'Port Scanner',
            description: 'Scan and identify open ports on target systems. Detect running services and potential vulnerabilities.',
            icon: Wifi,
            color: 'from-orange-500 to-red-500',
            path: '/tools/port-scanner',
            delay: 0.3,
            badge: 'Network',
            features: ['Port Detection', 'Service Version', 'Exploits']
        },
        {
            id: 4,
            title: 'Email Tracker',
            description: 'Track email opens and user interactions. Monitor delivery status and engagement metrics.',
            icon: Mail,
            color: 'from-green-500 to-emerald-500',
            path: '/tools/email-tracker',
            delay: 0.4,
            badge: 'Tracking',
            features: ['Open Tracking', 'Click Monitoring', 'Analytics']
        },
        {
            id: 5,
            title: 'Secure File Crypto',
            description: 'Encrypt and decrypt files with military-grade Fernet encryption. Generate secure keys and protect sensitive data.',
            icon: Lock,
            color: 'from-purple-600 to-indigo-600',
            path: '/tools/secure-crypto',
            delay: 0.5,
            badge: 'Encryption',
            features: ['File Encryption', 'Key Generation', 'Secure Storage']
        }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08,
                delayChildren: 0.2
            }
        }
    };

    const cardVariants = {
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { type: 'spring', stiffness: 100, damping: 12 }
        }
    };

    return (
        <div className={`min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden ${theme === 'light' 
            ? 'bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50' 
            : 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'}`}>
            
            {/* Animated Background Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <motion.div
                    animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
                    transition={{ duration: 20, repeat: Infinity }}
                    className={`absolute top-20 left-10 w-72 h-72 ${theme === 'light' ? 'bg-blue-100' : 'bg-blue-900/20'} rounded-full mix-blend-multiply filter blur-3xl opacity-30`}
                />
                <motion.div
                    animate={{ x: [0, -100, 0], y: [0, -50, 0] }}
                    transition={{ duration: 25, repeat: Infinity }}
                    className={`absolute bottom-20 right-10 w-72 h-72 ${theme === 'light' ? 'bg-purple-100' : 'bg-purple-900/20'} rounded-full mix-blend-multiply filter blur-3xl opacity-30`}
                />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-20"
                >
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-6 backdrop-blur-lg ${theme === 'light' 
                            ? 'bg-gradient-to-r from-blue-100/80 to-purple-100/80 text-blue-700 border border-blue-200/50' 
                            : 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 text-blue-300 border border-blue-700/30'}`}>
                        <Zap size={16} />
                        🛠️ Advanced Security Arsenal
                    </motion.div>

                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className={`text-5xl sm:text-6xl lg:text-7xl font-black mb-6 ${theme === 'light' 
                            ? 'bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900 bg-clip-text text-transparent' 
                            : 'bg-gradient-to-r from-blue-300 via-purple-300 to-blue-300 bg-clip-text text-transparent'}`}>
                        Professional Toolkit
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className={`text-xl max-w-3xl mx-auto leading-relaxed ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                        Harness the power of cutting-edge cybersecurity tools for reconnaissance, vulnerability assessment, and penetration testing.
                        <br />
                        <span className="text-sm font-semibold mt-2 block">Ethical Use Only • Authorized Testing Required</span>
                    </motion.p>
                </motion.div>

                {/* Stats Row */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    className="grid grid-cols-3 gap-4 mb-16"
                >
                    {[
                        { label: 'Active Tools', value: '5', icon: Shield },
                        { label: 'Security Modules', value: '20+', icon: TrendingUp },
                        { label: 'Admin Access', value: '✓', icon: Zap }
                    ].map((stat, idx) => {
                        const StatIcon = stat.icon;
                        return (
                            <motion.div
                                key={idx}
                                whileHover={{ scale: 1.05 }}
                                className={`p-4 rounded-xl backdrop-blur-lg border ${theme === 'light'
                                    ? 'bg-white/60 border-gray-200/50'
                                    : 'bg-slate-800/40 border-slate-700/50'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                                        <StatIcon size={20} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stat.value}</div>
                                        <div className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>{stat.label}</div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* Tools Grid */}
                <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {tools.map((tool) => {
                        const Icon = tool.icon;
                        const isHovered = hoveredTool === tool.id;
                        return (
                            <motion.div
                                key={tool.id}
                                variants={cardVariants}
                                onHoverStart={() => setHoveredTool(tool.id)}
                                onHoverEnd={() => setHoveredTool(null)}
                                onClick={() => navigate(tool.path)}
                                className={`cursor-pointer group relative rounded-2xl p-6 backdrop-blur-xl border transition-all duration-300 overflow-hidden ${theme === 'light'
                                    ? 'bg-white/70 border-gray-200/50 hover:border-gray-300 shadow-xl hover:shadow-2xl'
                                    : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50 shadow-2xl shadow-black/30 hover:shadow-black/50'
                                    }`}
                            >
                                {/* Gradient Background Overlay */}
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: isHovered ? 0.15 : 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`absolute inset-0 bg-gradient-to-br ${tool.color}`} 
                                />

                                {/* Badge */}
                                <div className="relative z-10 mb-4 flex items-center justify-between">
                                    <motion.span
                                        initial={{ scale: 0, rotate: -180 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{ delay: tool.delay + 0.2 }}
                                        className={`px-3 py-1 rounded-full text-xs font-bold ${theme === 'light'
                                            ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700'
                                            : 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 text-blue-300'
                                            }`}
                                    >
                                        {tool.badge}
                                    </motion.span>
                                    <motion.div
                                        animate={{ rotate: isHovered ? 360 : 0 }}
                                        transition={{ duration: 0.6 }}
                                        className={`p-2 rounded-lg bg-gradient-to-br ${tool.color} text-white`}
                                    >
                                        <Icon size={20} />
                                    </motion.div>
                                </div>

                                {/* Content */}
                                <div className="relative z-10">
                                    <h3 className={`text-lg font-bold mb-2 leading-tight ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                        {tool.title}
                                    </h3>
                                    <p className={`text-xs mb-4 leading-relaxed ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                        {tool.description}
                                    </p>

                                    {/* Features */}
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: isHovered ? 1 : 0, height: isHovered ? 'auto' : 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="mb-4 space-y-1 overflow-hidden"
                                    >
                                        {tool.features.map((feature, idx) => (
                                            <div key={idx} className={`text-xs flex items-center gap-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                                <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                                                {feature}
                                            </div>
                                        ))}
                                    </motion.div>

                                    {/* Arrow */}
                                    <motion.div 
                                        className={`flex items-center font-semibold group-hover:gap-2 transition-all duration-300 ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}
                                        animate={{ x: isHovered ? 4 : 0 }}
                                    >
                                        Launch <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </motion.div>
                                </div>

                                {/* Shine Effect */}
                                <motion.div
                                    className="absolute inset-0 -top-40 h-full w-full bg-gradient-to-b from-white via-transparent to-transparent opacity-0 group-hover:opacity-20 blur-3xl"
                                    animate={{ y: isHovered ? 40 : 0 }}
                                    transition={{ duration: 0.6 }}
                                />
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* Enhanced Safety Notice */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1 }}
                    className={`mt-20 p-8 rounded-2xl backdrop-blur-lg border-2 ${theme === 'light'
                        ? 'bg-gradient-to-r from-yellow-50/80 to-orange-50/80 border-yellow-200/50'
                        : 'bg-gradient-to-r from-yellow-900/10 to-orange-900/10 border-yellow-700/30'
                        }`}
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <h4 className={`font-bold mb-2 flex items-center gap-2 ${theme === 'light' ? 'text-yellow-900' : 'text-yellow-300'}`}>
                                <Shield size={18} /> Legal Notice
                            </h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-yellow-800' : 'text-yellow-200'}`}>
                                Unauthorized access to computer systems is illegal. Always ensure proper authorization.
                            </p>
                        </div>
                        <div>
                            <h4 className={`font-bold mb-2 flex items-center gap-2 ${theme === 'light' ? 'text-yellow-900' : 'text-yellow-300'}`}>
                                <Zap size={18} /> Ethical Use
                            </h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-yellow-800' : 'text-yellow-200'}`}>
                                These tools are for authorized security testing and educational purposes only.
                            </p>
                        </div>
                        <div>
                            <h4 className={`font-bold mb-2 flex items-center gap-2 ${theme === 'light' ? 'text-yellow-900' : 'text-yellow-300'}`}>
                                <TrendingUp size={18} /> Responsibility
                            </h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-yellow-800' : 'text-yellow-200'}`}>
                                You are responsible for all actions taken using these tools.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Tools;
