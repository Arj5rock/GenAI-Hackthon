import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import CongratulationsModal from '../components/CongratulationsModal';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, CheckCircle, Lock, Eye, EyeOff, Shield, Key, User, Trophy } from 'lucide-react';

const BrokenAuthPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isVulnerable, setIsVulnerable] = useState(false);
    const [loginAttempts, setLoginAttempts] = useState(0);
    const [showCongratulations, setShowCongratulations] = useState(false);
    const [isSolved, setIsSolved] = useState(false);
    const { theme } = useTheme();
    const { getProfile } = useAuth();
    const labName = 'Broken Authentication';
    const labId = 'broken-auth';

    const showLocalMessage = useCallback((msg, type) => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => {
            setMessage('');
            setMessageType('');
        }, 5000);
    }, []);

    const checkVulnerabilityStatus = useCallback(async () => {
        try {
            const res = await api.get('/vulnerabilities/states');
            setIsVulnerable(res.data['BrokenAuthentication'] || false);
        } catch (err) {
            console.error('Error checking Broken Authentication vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();
        checkIfSolved();

        const interval = setInterval(checkVulnerabilityStatus, 5000); // Poll every 5 seconds for status changes
        return () => clearInterval(interval);
    }, [checkVulnerabilityStatus]);

    const checkIfSolved = async () => {
        try {
            const profile = await getProfile();
            if (profile?.solvedLabs?.includes(labId) || profile?.solvedLabs?.includes(labName)) {
                setIsSolved(true);
            }
        } catch (err) {
            console.error('Error checking solved status:', err);
        }
    };

    const markLabAsSolved = async () => {
        try {
            await api.post('/auth/profile/solve', { labId, labName });
            setIsSolved(true);
            setShowCongratulations(true);
            await getProfile();
        } catch (err) {
            console.error('Error marking lab as solved:', err);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!username.trim() || !password.trim()) {
            showLocalMessage('Please enter both username and password.', 'error');
            return;
        }

        if (!isVulnerable) {
            showLocalMessage('This lab is currently secure. Admin must enable it first.', 'error');
            return;
        }

        try {
            const res = await api.post('/vulnerabilities/broken-auth', { username, password });
            setLoginAttempts(prev => prev + 1);
            if (res.data.success) {
                if (!isSolved) {
                    await markLabAsSolved();
                } else {
                    showLocalMessage('Login successful!', 'success');
                }
            } else {
                // Check if it's a weak password or brute force success
                const isWeakPassword = password.length < 6 || password === 'password' || password === '123456';
                if (isWeakPassword && !isSolved) {
                    await markLabAsSolved();
                } else {
                    showLocalMessage(res.data.message || 'Login failed.', 'error');
                }
            }
        } catch (err) {
            setLoginAttempts(prev => prev + 1);
            const errorMsg = err.response?.data?.message || 'Login failed.';
            showLocalMessage(errorMsg, 'error');
        }
    };

    return (
        <div className="relative min-h-screen py-12 px-4 overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-0 left-1/4 w-96 h-96 rounded-full ${theme === 'light' ? 'bg-purple-200/30' : 'bg-purple-500/10'} blur-3xl animate-pulse`}></div>
                <div className={`absolute bottom-0 right-1/4 w-96 h-96 rounded-full ${theme === 'light' ? 'bg-pink-200/30' : 'bg-pink-500/10'} blur-3xl animate-pulse`} style={{ animationDelay: '1s' }}></div>
            </div>

            {message && (
                <motion.div
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 100 }}
                    className={`fixed top-24 right-4 p-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 backdrop-blur-md border-2 ${messageType === 'success'
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 border-green-400 text-white'
                            : 'bg-gradient-to-r from-red-500 to-rose-600 border-red-400 text-white'
                        }`}
                >
                    {messageType === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
                    <span className="font-semibold">{message}</span>
                </motion.div>
            )}

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Hero Header */}
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className={`p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-2xl ${theme === 'light' ? 'shadow-purple-500/50' : 'shadow-purple-500/30'}`}
                        >
                            <Lock size={56} className="text-white" />
                        </motion.div>
                        <div>
                            <h1 className={`text-5xl md:text-6xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 bg-clip-text text-transparent">
                                    Broken Auth Lab
                                </span>
                            </h1>
                            <p className={`text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                Authentication Vulnerability Testing
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className={`inline-flex items-center gap-3 px-6 py-3 rounded-full backdrop-blur-md border-2 ${isVulnerable
                                    ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-400/50'
                                    : 'bg-gradient-to-r from-red-500/20 to-rose-500/20 border-red-400/50'
                                }`}
                        >
                            <Shield size={24} className={isVulnerable ? 'text-green-400' : 'text-red-400'} />
                            <span className={`text-xl font-bold ${isVulnerable ? 'text-green-400' : 'text-red-400'}`}>
                                Status: {isVulnerable ? '⚠️ Active (Vulnerable)' : '🔒 Secure'}
                            </span>
                        </motion.div>
                        {isSolved && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="inline-flex items-center gap-3 px-6 py-3 rounded-full backdrop-blur-md border-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-400/50"
                            >
                                <Trophy size={24} className="text-yellow-400" />
                                <span className="text-xl font-bold text-yellow-400">
                                    ✅ Lab Solved!
                                </span>
                            </motion.div>
                        )}
                    </div>

                    <p className={`mt-6 text-lg max-w-3xl mx-auto leading-relaxed ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                        This lab demonstrates authentication vulnerabilities including weak passwords,
                        session management issues, and credential stuffing attacks.
                    </p>
                </motion.div>

                {/* Login Form Card */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl mb-8 overflow-hidden group max-w-2xl mx-auto ${theme === 'light'
                            ? 'bg-gradient-to-br from-white via-white to-purple-50/50 border-purple-200/50'
                            : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-purple-900/20 border-purple-500/30'
                        }`}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-pink-500/0 to-purple-500/0 group-hover:from-purple-500/5 group-hover:via-pink-500/5 group-hover:to-purple-500/5 transition-all duration-500"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-8 justify-center">
                            <div className={`p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 ${theme === 'light' ? 'shadow-lg shadow-purple-500/30' : 'shadow-lg shadow-purple-500/20'}`}>
                                <Key size={24} className="text-white" />
                            </div>
                            <h2 className={`text-3xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                Login Portal
                            </h2>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            <div>
                                <label className={`flex items-center gap-2 text-lg font-bold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-200'}`} htmlFor="username">
                                    <User size={20} />
                                    Username:
                                </label>
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className={`w-full p-4 rounded-xl border-2 outline-none transition-all duration-300 text-lg ${theme === 'light'
                                            ? 'bg-white/80 border-purple-200 focus:border-purple-400 focus:ring-4 focus:ring-purple-200/50 text-gray-900'
                                            : 'bg-slate-900/50 border-purple-500/30 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/20 text-white'
                                        }`}
                                    placeholder="Enter username"
                                    required
                                />
                            </div>
                            <div>
                                <label className={`flex items-center gap-2 text-lg font-bold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-200'}`} htmlFor="password">
                                    <Lock size={20} />
                                    Password:
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className={`w-full p-4 pr-12 rounded-xl border-2 outline-none transition-all duration-300 text-lg ${theme === 'light'
                                                ? 'bg-white/80 border-purple-200 focus:border-purple-400 focus:ring-4 focus:ring-purple-200/50 text-gray-900'
                                                : 'bg-slate-900/50 border-purple-500/30 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/20 text-white'
                                            }`}
                                        placeholder="Enter password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={`absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-opacity-20 transition-all ${theme === 'light' ? 'text-purple-600 hover:bg-purple-100' : 'text-purple-400 hover:bg-purple-500/20'
                                            }`}
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                            <GradientButton
                                type="submit"
                                className="w-full text-lg py-4 text-xl font-bold"
                                disabled={!isVulnerable}
                            >
                                <Lock size={20} className="mr-2" />
                                {isVulnerable ? 'Login' : 'Lab Disabled - Enable in Admin'}
                            </GradientButton>
                            {!isVulnerable && (
                                <p className={`text-center text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                                    This lab is currently secure. Admin must enable it in the Admin Dashboard to test attacks.
                                </p>
                            )}
                        </form>

                        <div className={`mt-6 text-center p-4 rounded-xl border-2 ${theme === 'light'
                                ? 'bg-purple-50/50 border-purple-200/50'
                                : 'bg-purple-900/20 border-purple-500/30'
                            }`}>
                            <p className={`text-sm font-semibold ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                Login Attempts: <span className={`text-xl font-black ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>{loginAttempts}</span>
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Security Notes */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl max-w-2xl mx-auto ${theme === 'light'
                            ? 'bg-gradient-to-br from-white via-white to-pink-50/50 border-pink-200/50'
                            : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-pink-900/20 border-pink-500/30'
                        }`}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className={`p-3 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 ${theme === 'light' ? 'shadow-lg shadow-pink-500/30' : 'shadow-lg shadow-pink-500/20'}`}>
                            <Shield size={24} className="text-white" />
                        </div>
                        <h3 className={`text-2xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Security Notes
                        </h3>
                    </div>
                    <ul className={`space-y-3 list-disc list-inside ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                        <li className="flex items-start gap-2">
                            <span className="text-xl">🔐</span>
                            <span>Weak passwords can be easily brute-forced</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xl">⚡</span>
                            <span>No rate limiting allows unlimited login attempts</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xl">🎫</span>
                            <span>Session tokens may be predictable or weak</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-xl">💬</span>
                            <span>Credentials might be exposed in error messages</span>
                        </li>
                    </ul>
                </motion.div>
            </div>

            <CongratulationsModal
                show={showCongratulations}
                onClose={() => setShowCongratulations(false)}
                labName={labName}
            />
        </div>
    );
};

export default BrokenAuthPage;
