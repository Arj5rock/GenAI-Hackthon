import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Target, Crown, Flame, Star, TrendingUp, Users, Award } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';

const Leaderboard = () => {
    const { theme } = useTheme();
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('score'); // 'labs' or 'score'
    const [filter, setFilter] = useState('all'); // 'all', 'elite', 'master', 'expert'

    // Comprehensive test data with ranking tiers
    const mockLeaderboardData = [
        {
            id: 1, username: 'PhantomStrike', solvedLabs: 48, score: 12500, avatar: '🥷', streak: 45, tier: 'elite', totalAttempts: 189, winRate: 95.2, solvedList: [
                { title: 'Advanced XSS', difficulty: 'Hard', points: 500 },
                { title: 'Reflected XSS', difficulty: 'Medium', points: 300 },
                { title: 'Stored XSS', difficulty: 'Hard', points: 450 },
            ]
        },
        {
            id: 2, username: 'CyberNinja247', solvedLabs: 47, score: 12180, avatar: '🛡️', streak: 42, tier: 'elite', totalAttempts: 175, winRate: 94.8, solvedList: [
                { title: 'SQLi Union Based', difficulty: 'Hard', points: 480 },
                { title: 'Blind SQLi', difficulty: 'Medium', points: 320 },
            ]
        },
        {
            id: 3, username: 'HackTheWorld', solvedLabs: 46, score: 11950, avatar: '🌍', streak: 40, tier: 'elite', totalAttempts: 168, winRate: 93.5, solvedList: [
                { title: 'JWT Bypass', difficulty: 'Hard', points: 520 },
                { title: 'Auth Flaw', difficulty: 'Medium', points: 310 },
            ]
        },
        {
            id: 4, username: 'SecureVortex', solvedLabs: 45, score: 11720, avatar: '🌀', streak: 38, tier: 'elite', totalAttempts: 162, winRate: 92.8, solvedList: [
                { title: 'XXE Exploit', difficulty: 'Hard', points: 470 },
                { title: 'Insecure Deserialization', difficulty: 'Hard', points: 480 },
            ]
        },
        {
            id: 5, username: 'ByteBreaker', solvedLabs: 44, score: 11500, avatar: '⚡', streak: 36, tier: 'elite', totalAttempts: 155, winRate: 91.2, solvedList: [
                { title: 'Server Misconfig', difficulty: 'Medium', points: 330 },
                { title: 'Broken ACL', difficulty: 'Medium', points: 340 },
            ]
        },
        {
            id: 6, username: 'QuantumHack', solvedLabs: 42, score: 10850, avatar: '⚛️', streak: 33, tier: 'master', totalAttempts: 148, winRate: 89.9, solvedList: [
                { title: 'Race Condition', difficulty: 'Medium', points: 300 },
            ]
        },
        { id: 7, username: 'NeonSamurai', solvedLabs: 40, score: 10250, avatar: '⚔️', streak: 30, tier: 'master', totalAttempts: 141, winRate: 88.5 },
        { id: 8, username: 'ShadowCoder', solvedLabs: 38, score: 9800, avatar: '🌑', streak: 27, tier: 'master', totalAttempts: 135, winRate: 87.2 },
        { id: 9, username: 'IcePhoenix', solvedLabs: 36, score: 9450, avatar: '🔥', streak: 25, tier: 'master', totalAttempts: 128, winRate: 85.8 },
        { id: 10, username: 'VortexKing', solvedLabs: 34, score: 8950, avatar: '👑', streak: 22, tier: 'expert', totalAttempts: 120, winRate: 84.3 },
        { id: 11, username: 'DarkHacker', solvedLabs: 32, score: 8500, avatar: '🖤', streak: 20, tier: 'expert', totalAttempts: 112, winRate: 82.7 },
        { id: 12, username: 'CodeMaster99', solvedLabs: 30, score: 7950, avatar: '💻', streak: 18, tier: 'expert', totalAttempts: 105, winRate: 80.5 },
        { id: 13, username: 'MysticHunter', solvedLabs: 28, score: 7450, avatar: '🔮', streak: 16, tier: 'expert', totalAttempts: 98, winRate: 78.3 },
        { id: 14, username: 'ThunderStrike', solvedLabs: 26, score: 6850, avatar: '⛈️', streak: 14, tier: 'advanced', totalAttempts: 90, winRate: 75.8 },
        { id: 15, username: 'CrimsonBlade', solvedLabs: 24, score: 6250, avatar: '🔴', streak: 12, tier: 'advanced', totalAttempts: 82, winRate: 73.2 },
        { id: 16, username: 'NightOwl', solvedLabs: 22, score: 5750, avatar: '🦉', streak: 10, tier: 'advanced', totalAttempts: 75, winRate: 71.5 },
        { id: 17, username: 'VenomStrike', solvedLabs: 20, score: 5250, avatar: '🐍', streak: 8, tier: 'advanced', totalAttempts: 68, winRate: 69.2 },
        { id: 18, username: 'IceBreaker', solvedLabs: 18, score: 4750, avatar: '❄️', streak: 7, tier: 'intermediate', totalAttempts: 60, winRate: 65.8 },
        { id: 19, username: 'PhoenixRise', solvedLabs: 16, score: 4250, avatar: '🦅', streak: 5, tier: 'intermediate', totalAttempts: 52, winRate: 63.2 },
        { id: 20, username: 'SilverStorm', solvedLabs: 14, score: 3750, avatar: '⛈️', streak: 4, tier: 'intermediate', totalAttempts: 45, winRate: 60.5 },
        { id: 21, username: 'GoldenEye', solvedLabs: 12, score: 3250, avatar: '👁️', streak: 3, tier: 'beginner', totalAttempts: 38, winRate: 57.2 },
        { id: 22, username: 'PixelMaster', solvedLabs: 10, score: 2750, avatar: '🎮', streak: 2, tier: 'beginner', totalAttempts: 31, winRate: 54.8 },
        { id: 23, username: 'LunarEcho', solvedLabs: 8, score: 2250, avatar: '🌙', streak: 1, tier: 'beginner', totalAttempts: 24, winRate: 50.2 },
        { id: 24, username: 'SolarFlare', solvedLabs: 6, score: 1750, avatar: '☀️', streak: 0, tier: 'beginner', totalAttempts: 18, winRate: 45.8 },
        { id: 25, username: 'GhostWalker', solvedLabs: 4, score: 1250, avatar: '👻', streak: 0, tier: 'beginner', totalAttempts: 12, winRate: 40.2, solvedList: [{ title: 'Intro Lab', difficulty: 'Easy', points: 50 }] },
    ];

    const [expanded, setExpanded] = useState({});

    const toggleExpanded = (id) => {
        setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                setError(null);
                const response = await api.get('/auth/leaderboard');
                setLeaderboardData(response.data);
            } catch (error) {
                console.error('Failed to fetch leaderboard:', error);
                setError('Failed to load leaderboard. Please try again.');
                setLeaderboardData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();

        // Refresh every 30 seconds
        const interval = setInterval(fetchLeaderboard, 30000);
        return () => clearInterval(interval);
    }, []);

    const getTierColor = (tier) => {
        const tiers = {
            elite: { bg: 'from-yellow-500 to-orange-500', text: 'text-yellow-600', label: '🏆 ELITE' },
            master: { bg: 'from-purple-500 to-pink-500', text: 'text-purple-600', label: '⭐ MASTER' },
            expert: { bg: 'from-blue-500 to-cyan-500', text: 'text-blue-600', label: '💎 EXPERT' },
            advanced: { bg: 'from-green-500 to-emerald-500', text: 'text-green-600', label: '🚀 ADVANCED' },
            intermediate: { bg: 'from-indigo-500 to-blue-500', text: 'text-indigo-600', label: '📈 INTERMEDIATE' },
            beginner: { bg: 'from-gray-500 to-slate-500', text: 'text-gray-600', label: '🌱 BEGINNER' },
        };
        return tiers[tier] || tiers.beginner;
    };

    const filteredData = leaderboardData.filter(user => {
        if (filter === 'all') return true;
        return user.tier === filter;
    });

    const sortedData = [...filteredData].sort((a, b) => {
        if (sortBy === 'labs') {
            return b.solvedLabs - a.solvedLabs;
        } else {
            return b.score - a.score;
        }
    });

    const getMedalIcon = (rank) => {
        if (rank === 1) return <Crown size={28} className="text-yellow-500" />;
        if (rank === 2) return <Trophy size={28} className="text-gray-400" />;
        if (rank === 3) return <Star size={28} className="text-orange-600" />;
        return null;
    };

    const container = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05,
            },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5 },
        },
    };

    return (
        <div className={`min-h-screen py-6 px-4 ${theme === 'light' ? 'bg-gradient-to-br from-white via-gray-50 to-blue-50' : 'bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950'}`}>
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <motion.div
                    className={`absolute top-10 right-10 w-96 h-96 rounded-full blur-3xl ${theme === 'light' ? 'bg-yellow-200/30' : 'bg-yellow-500/20'}`}
                    animate={{
                        y: [0, 50, 0],
                        x: [0, 50, 0],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
                <motion.div
                    className={`absolute -bottom-20 -left-20 w-96 h-96 rounded-full blur-3xl ${theme === 'light' ? 'bg-blue-200/30' : 'bg-blue-500/20'}`}
                    animate={{
                        y: [0, -50, 0],
                        x: [0, -50, 0],
                    }}
                    transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
                <motion.div
                    className={`absolute top-1/2 left-1/3 w-72 h-72 rounded-full blur-3xl ${theme === 'light' ? 'bg-purple-200/20' : 'bg-purple-500/20'}`}
                    animate={{
                        scale: [1, 1.2, 1],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-6"
                >
                    <div className="inline-block mb-2">
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <Trophy size={48} className={theme === 'light' ? 'text-yellow-500' : 'text-yellow-400'} />
                        </motion.div>
                    </div>
                    <h1 className={`text-4xl md:text-5xl font-black mb-2 bg-clip-text text-transparent ${theme === 'light' ? 'bg-gradient-to-r from-yellow-600 to-orange-600' : 'bg-gradient-to-r from-yellow-400 to-orange-400'}`}>
                        LEADERBOARD
                    </h1>
                    <p className={`text-lg md:text-xl ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Compete with the best hackers and security experts
                    </p>
                </motion.div>

                {/* Control Panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className={`rounded-2xl p-6 mb-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700'}`}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Sort Options */}
                        <div>
                            <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                Sort By
                            </h3>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setSortBy('score')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${sortBy === 'score'
                                        ? theme === 'light'
                                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg'
                                            : 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg'
                                        : theme === 'light'
                                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                            : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                        }`}
                                >
                                    <Zap size={18} />
                                    Score
                                </button>
                                <button
                                    onClick={() => setSortBy('labs')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${sortBy === 'labs'
                                        ? theme === 'light'
                                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                                            : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                                        : theme === 'light'
                                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                            : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                        }`}
                                >
                                    <Target size={18} />
                                    Labs Solved
                                </button>
                            </div>
                        </div>

                        {/* Filter by Tier */}
                        <div>
                            <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                Filter by Tier
                            </h3>
                            <div className="flex gap-2 flex-wrap">
                                {['all', 'elite', 'master', 'expert', 'advanced'].map((tier) => (
                                    <button
                                        key={tier}
                                        onClick={() => setFilter(tier)}
                                        className={`px-3 py-2 rounded-lg text-xs font-bold uppercase transition-all duration-300 ${filter === tier
                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                                            : theme === 'light'
                                                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                            }`}
                                    >
                                        {tier === 'all' ? 'All Tiers' : tier.charAt(0).toUpperCase() + tier.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Leaderboard List */}
                {error && (
                    <div className="text-center p-4 mb-6 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500">
                        <p className="font-bold">Error loading leaderboard</p>
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {loading ? (
                    <motion.div className="text-center py-20">
                        <div className={`inline-block text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Loading leaderboard...
                        </div>
                    </motion.div>
                ) : sortedData.length === 0 ? (
                    <div className="text-center py-20 opacity-50">
                        <Trophy size={64} className="mx-auto mb-4" />
                        <p>No hackers found yet. Be the first!</p>
                    </div>
                ) : (
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="visible"
                        className="space-y-4"
                    >
                        {sortedData.map((user, index) => {
                            const tierColor = getTierColor(user.tier);
                            const isTopThree = index < 3;

                            return (
                                <>
                                <motion.div
                                    key={user.id}
                                    variants={item}
                                    whileHover={{ scale: 1.01, x: 8 }}
                                    className={`relative group overflow-hidden rounded-2xl p-6 backdrop-blur-xl border transition-all duration-300 ${isTopThree
                                            ? theme === 'light'
                                                ? 'bg-gradient-to-r from-yellow-50 via-white to-orange-50 border-yellow-300 shadow-2xl'
                                                : 'bg-gradient-to-r from-yellow-950/40 via-slate-800/50 to-orange-950/40 border-yellow-700/50 shadow-2xl'
                                            : theme === 'light'
                                                ? 'bg-white/60 border-gray-200 hover:shadow-xl'
                                                : 'bg-slate-800/30 border-slate-700 hover:shadow-xl'
                                        }`}
                                >
                                    {/* Animated background for top 3 */}
                                    {isTopThree && (
                                        <motion.div
                                            className="absolute inset-0 opacity-20"
                                            animate={{
                                                backgroundPosition: ['0% 0%', '100% 100%'],
                                            }}
                                            transition={{
                                                duration: 3,
                                                repeat: Infinity,
                                                repeatType: 'reverse',
                                            }}
                                        />
                                    )}

                                    {/* Hover glow effect */}
                                    <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-xl ${`bg-gradient-to-r ${tierColor.bg}`}`} />

                                    <div className="relative z-10 flex items-center justify-between gap-6">
                                        {/* Left Section: Rank & User Info */}
                                        <div className="flex items-center gap-6 flex-1 min-w-0">
                                            {/* Rank Badge */}
                                            <div className={`flex items-center justify-center w-16 h-16 rounded-xl font-bold text-2xl ${isTopThree
                                                    ? `bg-gradient-to-br ${tierColor.bg} text-white shadow-lg`
                                                    : theme === 'light'
                                                        ? 'bg-gray-200 text-gray-700'
                                                        : 'bg-slate-700 text-gray-300'
                                                }`}>
                                                {isTopThree ? getMedalIcon(index + 1) : <span className={tierColor.text}># {index + 1}</span>}
                                            </div>

                                            {/* User Info */}
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <div className={`flex-shrink-0 w-16 h-16 rounded-xl flex items-center justify-center text-3xl overflow-hidden border-2 ${theme === 'light'
                                                        ? 'bg-gradient-to-br from-blue-100 to-purple-100 border-blue-200'
                                                        : 'bg-gradient-to-br from-blue-900/40 to-purple-900/40 border-blue-700/50'
                                                    }`}>
                                                    {(typeof user.avatar === 'string' && (user.avatar.startsWith('/') || user.avatar.startsWith('http'))) ? (
                                                        <img
                                                            src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:5000${user.avatar}`}
                                                            alt={user.username}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        user.avatar
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 flex-wrap">
                                                        <h3 className={`text-lg md:text-xl font-bold truncate ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                                            {user.username}
                                                        </h3>
                                                        <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase whitespace-nowrap bg-gradient-to-r ${tierColor.bg} text-white`}>
                                                            {tierColor.label}
                                                        </span>
                                                    </div>
                                                    <div className="mt-1">
                                                        <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Rank #{index + 1} • {user.score} pts</div>
                                                    </div>
                                                    {user.streak > 0 && (
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <Flame size={16} className="text-orange-500 flex-shrink-0" />
                                                            <span className={`text-sm font-bold ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`}>
                                                                {user.streak} day streak
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Section: Stats */}
                                        <div className="hidden sm:grid grid-cols-4 gap-4 flex-shrink-0">
                                            {/* Score */}
                                            <div className={`text-center p-3 rounded-lg ${theme === 'light' ? 'bg-yellow-100/80' : 'bg-yellow-900/20'}`}>
                                                <div className={`text-2xl font-black ${theme === 'light' ? 'text-yellow-600' : 'text-yellow-400'}`}>
                                                    {user.score}
                                                </div>
                                                <p className={`text-xs font-bold uppercase tracking-wider mt-1 ${theme === 'light' ? 'text-yellow-700' : 'text-yellow-500'}`}>
                                                    Points
                                                </p>
                                            </div>

                                            {/* Labs */}
                                            <div className={`text-center p-3 rounded-lg ${theme === 'light' ? 'bg-blue-100/80' : 'bg-blue-900/20'}`}>
                                                <div className={`text-2xl font-black ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}>
                                                    {user.solvedLabs}
                                                </div>
                                                <p className={`text-xs font-bold uppercase tracking-wider mt-1 ${theme === 'light' ? 'text-blue-700' : 'text-blue-500'}`}>
                                                    Labs
                                                </p>
                                            </div>

                                            {/* Win Rate */}
                                            <div className={`text-center p-3 rounded-lg ${theme === 'light' ? 'bg-green-100/80' : 'bg-green-900/20'}`}>
                                                <div className={`text-2xl font-black ${theme === 'light' ? 'text-green-600' : 'text-green-400'}`}>
                                                    {user.winRate}%
                                                </div>
                                                <p className={`text-xs font-bold uppercase tracking-wider mt-1 ${theme === 'light' ? 'text-green-700' : 'text-green-500'}`}>
                                                    Win Rate
                                                </p>
                                            </div>

                                            {/* Attempts */}
                                            <div className={`text-center p-3 rounded-lg ${theme === 'light' ? 'bg-purple-100/80' : 'bg-purple-900/20'}`}>
                                                <div className={`text-2xl font-black ${theme === 'light' ? 'text-purple-600' : 'text-purple-400'}`}>
                                                    {user.totalAttempts}
                                                </div>
                                                <p className={`text-xs font-bold uppercase tracking-wider mt-1 ${theme === 'light' ? 'text-purple-700' : 'text-purple-500'}`}>
                                                    Attempts
                                                </p>
                                            </div>
                                        </div>

                                        {/* Mobile Stats */}
                                        <div className="sm:hidden flex flex-col gap-2">
                                            <div className={`text-right font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                                {user.score} pts
                                            </div>
                                            <div className={`text-right text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                                {user.solvedLabs} labs
                                            </div>
                                        </div>

                                        {/* View Labs Button */}
                                        <div className="flex items-center ml-4">
                                            <button onClick={() => toggleExpanded(user.id)} className={`px-3 py-2 rounded-lg text-sm font-semibold ${theme === 'light' ? 'bg-gray-100 hover:bg-gray-200' : 'bg-slate-700 hover:bg-slate-600'} transition-colors`}>
                                                {expanded[user.id] ? 'Hide Labs' : 'View Labs'}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Top 3 Indicator */}
                                    {isTopThree && (
                                        <motion.div
                                            animate={{ scale: [1, 1.2, 1] }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                            className="absolute -top-3 -right-3"
                                        >
                                            <Award size={40} className="text-yellow-500 drop-shadow-lg" />
                                        </motion.div>
                                    )}
                                </motion.div>

                                {expanded[user.id] && user.solvedList && (
                                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={`mt-3 p-4 rounded-xl backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/40 border-slate-700/40'}`}>
                                        <h4 className="font-bold mb-2">Solved Labs</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {user.solvedList.map((lab, i) => (
                                                <div key={i} className="p-3 rounded-lg bg-gradient-to-r from-gray-50 to-white border shadow-sm">
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-sm font-semibold">{lab.title}</div>
                                                        <div className="text-xs font-bold text-gray-600">{lab.points} pts</div>
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-2">{lab.difficulty}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                                </>
                            );
                        })}
                    </motion.div>
                )}

                {/* Stats Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-16"
                >
                    <div className={`relative overflow-hidden rounded-2xl p-8 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white/60 border-gray-200' : 'bg-slate-800/30 border-slate-700'}`}>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                            className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        />
                        <Trophy size={40} className={`mx-auto mb-4 ${theme === 'light' ? 'text-yellow-500' : 'text-yellow-400'}`} />
                        <h3 className={`text-3xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {sortedData.length}
                        </h3>
                        <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            Active Hackers
                        </p>
                    </div>

                    <div className={`relative overflow-hidden rounded-2xl p-8 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white/60 border-gray-200' : 'bg-slate-800/30 border-slate-700'}`}>
                        <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                            className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        />
                        <Target size={40} className={`mx-auto mb-4 ${theme === 'light' ? 'text-blue-500' : 'text-blue-400'}`} />
                        <h3 className={`text-3xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {Math.max(...sortedData.map(u => u.solvedLabs), 0)}
                        </h3>
                        <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            Max Labs Solved
                        </p>
                    </div>

                    <div className={`relative overflow-hidden rounded-2xl p-8 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white/60 border-gray-200' : 'bg-slate-800/30 border-slate-700'}`}>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                            className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        />
                        <Zap size={40} className={`mx-auto mb-4 ${theme === 'light' ? 'text-purple-500' : 'text-purple-400'}`} />
                        <h3 className={`text-3xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {Math.max(...sortedData.map(u => u.score), 0)}
                        </h3>
                        <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            Highest Score
                        </p>
                    </div>

                    <div className={`relative overflow-hidden rounded-2xl p-8 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white/60 border-gray-200' : 'bg-slate-800/30 border-slate-700'}`}>
                        <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                            className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        />
                        <TrendingUp size={40} className={`mx-auto mb-4 ${theme === 'light' ? 'text-green-500' : 'text-green-400'}`} />
                        <h3 className={`text-3xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {Math.round(sortedData.reduce((a, b) => a + b.winRate, 0) / sortedData.length)}%
                        </h3>
                        <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            Avg Win Rate
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Leaderboard;
