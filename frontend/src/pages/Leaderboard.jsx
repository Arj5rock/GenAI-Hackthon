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
            elite: { bg: 'from-google-red to-red-600', text: 'text-google-red', label: '🏆 ELITE' },
            master: { bg: 'from-google-yellow to-yellow-500', text: 'text-google-yellow', label: '⭐ MASTER' },
            expert: { bg: 'from-google-blue to-blue-600', text: 'text-google-blue', label: '💎 EXPERT' },
            advanced: { bg: 'from-google-green to-green-600', text: 'text-google-green', label: '🚀 ADVANCED' },
            intermediate: { bg: 'from-blue-400 to-indigo-500', text: 'text-blue-500', label: '📈 INTERMEDIATE' },
            beginner: { bg: 'from-gray-400 to-gray-500', text: 'text-gray-500', label: '🌱 BEGINNER' },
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
        <div className={`min-h-screen pt-24 pb-12 px-4 ${theme === 'light' ? 'bg-white' : 'bg-[#202124]'}`}>
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <motion.div
                    className={`absolute top-10 right-10 w-96 h-96 rounded-full blur-3xl opacity-20 ${theme === 'light' ? 'bg-google-blue/30' : 'bg-google-blue/20'}`}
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
                    className={`absolute -bottom-20 -left-20 w-96 h-96 rounded-full blur-3xl opacity-20 ${theme === 'light' ? 'bg-google-red/30' : 'bg-google-red/20'}`}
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
                    className={`absolute top-1/2 left-1/3 w-72 h-72 rounded-full blur-3xl opacity-20 ${theme === 'light' ? 'bg-google-yellow/30' : 'bg-google-yellow/20'}`}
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

            <div className="relative z-10 max-w-6xl mx-auto">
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
                            <Trophy size={48} className="text-google-yellow" />
                        </motion.div>
                    </div>
                    <h1 className={`text-4xl md:text-5xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        LEADER<span className="text-google-blue">BOARD</span>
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
                    className={`rounded-2xl p-4 mb-4 backdrop-blur-xl border ${theme === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#303134] border-gray-700'}`}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Sort Options */}
                        <div>
                            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                Sort By
                            </h3>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setSortBy('score')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 ${sortBy === 'score'
                                        ? theme === 'light'
                                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg'
                                            : 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg'
                                        : theme === 'light'
                                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                            : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                        }`}
                                >
                                    <Zap size={16} />
                                    Score
                                </button>
                                <button
                                    onClick={() => setSortBy('labs')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 ${sortBy === 'labs'
                                        ? theme === 'light'
                                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                                            : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                                        : theme === 'light'
                                            ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                            : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                        }`}
                                >
                                    <Target size={16} />
                                    Labs Solved
                                </button>
                            </div>
                        </div>

                        {/* Filter by Tier */}
                        <div>
                            <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                Filter by Tier
                            </h3>
                            <div className="flex gap-2 flex-wrap">
                                {['all', 'elite', 'master', 'expert', 'advanced'].map((tier) => (
                                    <button
                                        key={tier}
                                        onClick={() => setFilter(tier)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all duration-300 ${filter === tier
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
                        className="space-y-3"
                    >
                        {sortedData.map((user, index) => {
                            const tierColor = getTierColor(user.tier);
                            const isTopThree = index < 3;

                            return (
                                <>
                                    <motion.div
                                        key={user.id}
                                        variants={item}
                                        whileHover={{ scale: 1.005, x: 4 }}
                                        className={`relative group overflow-hidden rounded-xl p-4 backdrop-blur-xl border transition-all duration-300 ${isTopThree
                                            ? theme === 'light'
                                                ? 'bg-orange-50/50 border-google-yellow/50 shadow-md'
                                                : 'bg-[#303134] border-google-yellow/30 shadow-md'
                                            : theme === 'light'
                                                ? 'bg-white border-gray-200 hover:shadow-md'
                                                : 'bg-[#303134] border-gray-700 hover:shadow-md'
                                            }`}
                                    >
                                        {/* Animated background for top 3 */}
                                        {isTopThree && (
                                            <motion.div
                                                className="absolute inset-0 opacity-10"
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
                                        <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300 blur-xl ${`bg-gradient-to-r ${tierColor.bg}`}`} />

                                        <div className="relative z-10 flex items-center justify-between gap-4">
                                            {/* Left Section: Rank & User Info */}
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                {/* Rank Badge */}
                                                <div className={`flex items-center justify-center w-12 h-12 rounded-lg font-bold text-xl ${isTopThree
                                                    ? `bg-gradient-to-br ${tierColor.bg} text-white shadow-sm`
                                                    : theme === 'light'
                                                        ? 'bg-gray-100 text-gray-700'
                                                        : 'bg-slate-700 text-gray-300'
                                                    }`}>
                                                    {isTopThree ? getMedalIcon(index + 1) : <span className={tierColor.text}># {index + 1}</span>}
                                                </div>

                                                {/* User Info */}
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl overflow-hidden border ${theme === 'light'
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
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <h3 className={`text-base font-bold truncate ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                                                {user.username}
                                                            </h3>
                                                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase whitespace-nowrap bg-gradient-to-r ${tierColor.bg} text-white`}>
                                                                {tierColor.label}
                                                            </span>
                                                        </div>
                                                        <div className="mt-0.5">
                                                            <div className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Rank #{index + 1} • {user.score} pts</div>
                                                        </div>
                                                        {user.streak > 0 && (
                                                            <div className="flex items-center gap-1 mt-1">
                                                                <Flame size={12} className="text-orange-500 flex-shrink-0" />
                                                                <span className={`text-[10px] font-bold ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`}>
                                                                    {user.streak} day streak
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right Section: Stats */}
                                            <div className="hidden sm:grid grid-cols-4 gap-3 flex-shrink-0">
                                                {/* Score */}
                                                <div className={`text-center p-2 rounded-lg ${theme === 'light' ? 'bg-google-yellow/5' : 'bg-google-yellow/5'}`}>
                                                    <div className="text-lg font-black text-google-yellow">
                                                        {user.score}
                                                    </div>
                                                    <p className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                                                        Points
                                                    </p>
                                                </div>

                                                {/* Labs */}
                                                <div className={`text-center p-2 rounded-lg ${theme === 'light' ? 'bg-google-blue/5' : 'bg-google-blue/5'}`}>
                                                    <div className="text-lg font-black text-google-blue">
                                                        {user.solvedLabs}
                                                    </div>
                                                    <p className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                                                        Labs
                                                    </p>
                                                </div>

                                                {/* Win Rate */}
                                                <div className={`text-center p-2 rounded-lg ${theme === 'light' ? 'bg-google-green/5' : 'bg-google-green/5'}`}>
                                                    <div className="text-lg font-black text-google-green">
                                                        {user.winRate}%
                                                    </div>
                                                    <p className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                                                        Win Rate
                                                    </p>
                                                </div>

                                                {/* Attempts */}
                                                <div className={`text-center p-2 rounded-lg ${theme === 'light' ? 'bg-google-red/5' : 'bg-google-red/5'}`}>
                                                    <div className="text-lg font-black text-google-red">
                                                        {user.totalAttempts}
                                                    </div>
                                                    <p className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                                                        Attempts
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Mobile Stats */}
                                            <div className="sm:hidden flex flex-col gap-1">
                                                <div className={`text-right font-bold text-sm ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                                    {user.score} pts
                                                </div>
                                                <div className={`text-right text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                                    {user.solvedLabs} labs
                                                </div>
                                            </div>

                                            {/* View Labs Button */}
                                            <div className="flex items-center ml-2">
                                                <button onClick={() => toggleExpanded(user.id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${theme === 'light' ? 'bg-gray-100 hover:bg-gray-200' : 'bg-slate-700 hover:bg-slate-600'} transition-colors`}>
                                                    {expanded[user.id] ? 'Hide' : 'View'}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Top 3 Indicator */}
                                        {isTopThree && (
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                                className="absolute -top-2 -right-2"
                                            >
                                                <Award size={32} className="text-yellow-500 drop-shadow-md" />
                                            </motion.div>
                                        )}
                                    </motion.div>

                                    {expanded[user.id] && user.solvedList && (
                                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={`mt-2 p-3 rounded-xl backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/40 border-slate-700/40'}`}>
                                            <h4 className="font-bold mb-2 text-sm">Solved Labs</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                {user.solvedList.map((lab, i) => (
                                                    <div key={i} className="p-2 rounded-lg bg-gradient-to-r from-gray-50 to-white border shadow-sm flex items-center justify-between">
                                                        <div className="text-xs font-semibold">{lab.title}</div>
                                                        <div className="text-[10px] font-bold text-gray-600">{lab.points} pts</div>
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
                    className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8"
                >
                    <div className={`relative overflow-hidden rounded-2xl p-6 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#303134] border-gray-700'}`}>
                        <Trophy size={32} className="mx-auto mb-2 text-google-yellow" />
                        <h3 className={`text-2xl font-black mb-1 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {sortedData.length}
                        </h3>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Active Hackers
                        </p>
                    </div>

                    <div className={`relative overflow-hidden rounded-2xl p-6 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#303134] border-gray-700'}`}>
                        <Target size={32} className="mx-auto mb-2 text-google-blue" />
                        <h3 className={`text-2xl font-black mb-1 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {Math.max(...sortedData.map(u => u.solvedLabs), 0)}
                        </h3>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Max Labs Solved
                        </p>
                    </div>

                    <div className={`relative overflow-hidden rounded-2xl p-6 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#303134] border-gray-700'}`}>
                        <Zap size={32} className="mx-auto mb-2 text-google-red" />
                        <h3 className={`text-2xl font-black mb-1 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {Math.max(...sortedData.map(u => u.score), 0)}
                        </h3>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Highest Score
                        </p>
                    </div>

                    <div className={`relative overflow-hidden rounded-2xl p-6 text-center backdrop-blur-xl border group ${theme === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#303134] border-gray-700'}`}>
                        <TrendingUp size={32} className="mx-auto mb-2 text-google-green" />
                        <h3 className={`text-2xl font-black mb-1 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            {Math.round(sortedData.reduce((a, b) => a + b.winRate, 0) / sortedData.length)}%
                        </h3>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Avg Win Rate
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Leaderboard;
