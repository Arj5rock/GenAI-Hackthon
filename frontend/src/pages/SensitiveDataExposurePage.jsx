import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import CongratulationsModal from '../components/CongratulationsModal';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, CheckCircle, EyeOff, Shield, User, Database, Lock, Trophy } from 'lucide-react';

const SensitiveDataExposurePage = () => {
    const [userId, setUserId] = useState('');
    const [userData, setUserData] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isVulnerable, setIsVulnerable] = useState(false);
    const [showCongratulations, setShowCongratulations] = useState(false);
    const [isSolved, setIsSolved] = useState(false);
    const { theme } = useTheme();
    const { getProfile } = useAuth();
    const labName = 'Sensitive Data Exposure';
    const labId = 'sensitive-data-exposure';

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
            setIsVulnerable(res.data['SensitiveDataExposure'] || false);
        } catch (err) {
            console.error('Error checking vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();
        checkIfSolved();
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

    const handleFetchData = async (e) => {
        e.preventDefault();
        if (!userId.trim()) {
            showLocalMessage('Please enter a user ID.', 'error');
            return;
        }

        if (!isVulnerable) {
            showLocalMessage('This lab is currently secure. Admin must enable it first.', 'error');
            return;
        }

        try {
            const res = await api.post('/vulnerabilities/sensitive-data-exposure', { userId });
            setUserData(res.data);
            
            // Check if sensitive data was exposed (password, email, credit card, etc.)
            const hasSensitiveData = res.data && (
                res.data.password || res.data.email || res.data.creditCard || 
                res.data.ssn || Object.keys(res.data).length > 3
            );
            
            if (hasSensitiveData && !isSolved) {
                await markLabAsSolved();
            } else {
                showLocalMessage('Data retrieved!', 'success');
            }
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error fetching data.';
            showLocalMessage(errorMsg, 'error');
            setUserData(null);
        }
    };

    return (
        <div className="relative min-h-screen py-12 px-4 overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-0 left-1/4 w-96 h-96 rounded-full ${theme === 'light' ? 'bg-indigo-200/30' : 'bg-indigo-500/10'} blur-3xl animate-pulse`}></div>
                <div className={`absolute bottom-0 right-1/4 w-96 h-96 rounded-full ${theme === 'light' ? 'bg-violet-200/30' : 'bg-violet-500/10'} blur-3xl animate-pulse`} style={{ animationDelay: '1s' }}></div>
            </div>

            {message && (
                <motion.div
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 100 }}
                    className={`fixed top-24 right-4 p-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 backdrop-blur-md border-2 ${
                        messageType === 'success' 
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
                            animate={{ opacity: [1, 0.5, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className={`p-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-2xl ${theme === 'light' ? 'shadow-indigo-500/50' : 'shadow-indigo-500/30'}`}
                        >
                            <EyeOff size={56} className="text-white" />
                        </motion.div>
                        <div>
                            <h1 className={`text-5xl md:text-6xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600 bg-clip-text text-transparent">
                                    Sensitive Data Exposure
                                </span>
                            </h1>
                            <p className={`text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                Data Protection Lab
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className={`inline-flex items-center gap-3 px-6 py-3 rounded-full backdrop-blur-md border-2 ${
                                isVulnerable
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
                        This lab demonstrates how sensitive data can be exposed through APIs,
                        error messages, or improper data handling.
                    </p>
                </motion.div>

                {/* Fetch Form Card */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl mb-8 overflow-hidden group max-w-2xl mx-auto ${
                        theme === 'light'
                            ? 'bg-gradient-to-br from-white via-white to-indigo-50/50 border-indigo-200/50'
                            : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-indigo-900/20 border-indigo-500/30'
                    }`}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-violet-500/0 to-indigo-500/0 group-hover:from-indigo-500/5 group-hover:via-violet-500/5 group-hover:to-indigo-500/5 transition-all duration-500"></div>
                    
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6 justify-center">
                            <div className={`p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 ${theme === 'light' ? 'shadow-lg shadow-indigo-500/30' : 'shadow-lg shadow-indigo-500/20'}`}>
                                <User size={24} className="text-white" />
                            </div>
                            <h2 className={`text-3xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                Fetch User Data
                            </h2>
                        </div>

                        <form onSubmit={handleFetchData} className="space-y-6">
                            <div>
                                <label className={`flex items-center gap-2 text-lg font-bold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-200'}`} htmlFor="userId">
                                    <Database size={20} />
                                    User ID:
                                </label>
                                <input
                                    id="userId"
                                    type="text"
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    className={`w-full p-4 rounded-xl border-2 outline-none transition-all duration-300 text-lg ${
                                        theme === 'light'
                                            ? 'bg-white/80 border-indigo-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/50 text-gray-900'
                                            : 'bg-slate-900/50 border-indigo-500/30 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20 text-white'
                                    }`}
                                    placeholder="Enter user ID"
                                    required
                                />
                            </div>
                            <GradientButton 
                                type="submit" 
                                className="w-full text-lg py-4 text-xl font-bold"
                                disabled={!isVulnerable}
                            >
                                <Database size={20} className="mr-2" />
                                {isVulnerable ? 'Fetch User Data' : 'Lab Disabled - Enable in Admin'}
                            </GradientButton>
                            {!isVulnerable && (
                                <p className={`text-center text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                                    This lab is currently secure. Admin must enable it in the Admin Dashboard to test attacks.
                                </p>
                            )}
                        </form>
                    </div>
                </motion.div>

                {/* User Data Display */}
                {userData && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl mb-8 max-w-2xl mx-auto ${
                            theme === 'light'
                                ? 'bg-gradient-to-br from-white via-white to-violet-50/50 border-violet-200/50'
                                : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-violet-900/20 border-violet-500/30'
                        }`}
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className={`p-3 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 ${theme === 'light' ? 'shadow-lg shadow-violet-500/30' : 'shadow-lg shadow-violet-500/20'}`}>
                                <Shield size={24} className="text-white" />
                            </div>
                            <h3 className={`text-2xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                User Information
                            </h3>
                        </div>
                        <div className={`space-y-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            {Object.entries(userData).map(([key, value], index) => (
                                <motion.div
                                    key={key}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`flex justify-between items-center p-4 rounded-xl border-2 ${
                                        theme === 'light'
                                            ? 'bg-white/60 border-indigo-200/50'
                                            : 'bg-slate-700/40 border-indigo-500/30'
                                    }`}
                                >
                                    <span className="font-bold capitalize text-lg flex items-center gap-2">
                                        <Lock size={16} />
                                        {key}:
                                    </span>
                                    <span className={`font-semibold ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`}>
                                        {String(value)}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Security Notes */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl max-w-2xl mx-auto ${
                        theme === 'light'
                            ? 'bg-gradient-to-br from-white via-white to-indigo-50/50 border-indigo-200/50'
                            : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-indigo-900/20 border-indigo-500/30'
                    }`}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className={`p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 ${theme === 'light' ? 'shadow-lg shadow-indigo-500/30' : 'shadow-lg shadow-indigo-500/20'}`}>
                            <Shield size={24} className="text-white" />
                        </div>
                        <h3 className={`text-2xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Security Notes
                        </h3>
                    </div>
                    <ul className={`space-y-3 ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                        {[
                            'Never expose sensitive data in API responses',
                            'Encrypt sensitive data at rest and in transit',
                            'Avoid exposing internal system details in error messages',
                            'Implement proper access controls and data masking'
                        ].map((note, index) => (
                            <motion.li
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 + index * 0.1 }}
                                className="flex items-start gap-3"
                            >
                                <span className="text-xl">🔐</span>
                                <span>{note}</span>
                            </motion.li>
                        ))}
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

export default SensitiveDataExposurePage;
