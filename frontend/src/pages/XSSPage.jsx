import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { AlertCircle, CheckCircle, Bug, Sparkles, Shield, Code, Trophy, X } from 'lucide-react';

const XSSPage = () => {
    const [commentInput, setCommentInput] = useState('');
    const [comments, setComments] = useState([
        { id: 1, author: 'Alice', text: 'Great product!', avatar: '👩' },
        { id: 2, author: 'Bob', text: 'Very useful, thanks!', avatar: '👨' },
    ]);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isVulnerable, setIsVulnerable] = useState(false);
    const [showCongratulations, setShowCongratulations] = useState(false);
    const [isSolved, setIsSolved] = useState(false);
    const { theme } = useTheme();
    const { getProfile } = useAuth();
    const { addNotification } = useNotifications();
    const labName = 'Cross-Site Scripting (XSS)';
    const labId = 'xss';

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
            setIsVulnerable(res.data['CrossSiteScriptingXSS'] || false);
        } catch (err) {
            console.error('Error checking XSS vulnerability status:', err);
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
            const updatedProfile = await getProfile(); // Refresh profile
            // push notification
            const avatar = updatedProfile?.avatar || updatedProfile?.user?.avatar;
            addNotification({
                type: 'labSolved',
                category: 'user',
                title: 'Lab Solved',
                message: `${labName} completed! Great work.`,
                icon: '🏆',
                image: avatar
            });
        } catch (err) {
            console.error('Error marking lab as solved:', err);
        }
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!commentInput.trim()) {
            showLocalMessage('Comment cannot be empty.', 'error');
            return;
        }

        // Check if lab is enabled
        if (!isVulnerable) {
            showLocalMessage('This lab is currently secure. Admin must enable it first.', 'error');
            return;
        }

        try {
            const res = await api.post('/vulnerabilities/xss', { input: commentInput });
            const newComment = {
                id: comments.length + 1,
                author: 'You',
                text: res.data.output,
                avatar: '👤'
            };
            setComments(prev => [...prev, newComment]);
            setCommentInput('');

            // Check if XSS attack was successful (script executed)
            const hasScript = commentInput.toLowerCase().includes('<script') ||
                commentInput.toLowerCase().includes('javascript:') ||
                commentInput.toLowerCase().includes('onerror') ||
                commentInput.toLowerCase().includes('onclick');

            if (hasScript && !isSolved) {
                // Mark lab as solved
                await markLabAsSolved();
            } else {
                showLocalMessage('Comment posted! Check below.', 'success');
            }
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error posting comment.';
            showLocalMessage(errorMsg, 'error');
        }
    };

    return (
        <div className="relative min-h-screen py-12 px-4 overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-0 left-1/4 w-96 h-96 rounded-full ${theme === 'light' ? 'bg-red-200/30' : 'bg-red-500/10'} blur-3xl animate-pulse`}></div>
                <div className={`absolute bottom-0 right-1/4 w-96 h-96 rounded-full ${theme === 'light' ? 'bg-orange-200/30' : 'bg-orange-500/10'} blur-3xl animate-pulse`} style={{ animationDelay: '1s' }}></div>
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
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                            className={`p-4 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 shadow-2xl ${theme === 'light' ? 'shadow-red-500/50' : 'shadow-red-500/30'}`}
                        >
                            <Bug size={56} className="text-white" />
                        </motion.div>
                        <div>
                            <h1 className={`text-5xl md:text-6xl font-black mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                <span className="bg-gradient-to-r from-red-500 via-orange-500 to-red-600 bg-clip-text text-transparent">
                                    XSS Lab
                                </span>
                            </h1>
                            <p className={`text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                Cross-Site Scripting Vulnerability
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
                        This lab demonstrates a reflected XSS vulnerability in a comment section.
                        If XSS is enabled in the Admin Dashboard, you can inject malicious scripts into your comment.
                    </p>
                </motion.div>

                {/* Comment Form Card */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl mb-8 overflow-hidden group ${theme === 'light'
                        ? 'bg-gradient-to-br from-white via-white to-red-50/50 border-red-200/50'
                        : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-red-900/20 border-red-500/30'
                        }`}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-orange-500/0 to-red-500/0 group-hover:from-red-500/5 group-hover:via-orange-500/5 group-hover:to-red-500/5 transition-all duration-500"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className={`p-3 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 ${theme === 'light' ? 'shadow-lg shadow-red-500/30' : 'shadow-lg shadow-red-500/20'}`}>
                                <Code size={24} className="text-white" />
                            </div>
                            <h2 className={`text-3xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                Leave a Comment
                            </h2>
                        </div>

                        <form onSubmit={handlePostComment} className="space-y-6">
                            <div>
                                <label className={`block text-lg font-bold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-200'}`} htmlFor="commentInput">
                                    Your Comment:
                                </label>
                                <textarea
                                    id="commentInput"
                                    value={commentInput}
                                    onChange={(e) => setCommentInput(e.target.value)}
                                    className={`w-full p-4 rounded-xl border-2 outline-none transition-all duration-300 h-32 text-lg font-mono ${theme === 'light'
                                        ? 'bg-white/80 border-red-200 focus:border-red-400 focus:ring-4 focus:ring-red-200/50 text-gray-900'
                                        : 'bg-slate-900/50 border-red-500/30 focus:border-red-400 focus:ring-4 focus:ring-red-500/20 text-white'
                                        }`}
                                    placeholder="Try: <script>alert('XSSed!')</script>"
                                    required
                                ></textarea>
                            </div>
                            <GradientButton
                                type="submit"
                                className="w-full text-lg py-4 text-xl font-bold"
                                disabled={!isVulnerable}
                            >
                                <Sparkles size={20} className="mr-2" />
                                {isVulnerable ? 'Post Comment' : 'Lab Disabled - Enable in Admin'}
                            </GradientButton>
                            {!isVulnerable && (
                                <p className={`text-center text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                                    This lab is currently secure. Admin must enable it in the Admin Dashboard to test attacks.
                                </p>
                            )}
                        </form>
                    </div>
                </motion.div>

                {/* Comments Display */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className={`relative p-8 md:p-10 rounded-3xl shadow-2xl border-2 backdrop-blur-xl overflow-hidden ${theme === 'light'
                        ? 'bg-gradient-to-br from-white via-white to-orange-50/50 border-orange-200/50'
                        : 'bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-orange-900/20 border-orange-500/30'
                        }`}
                >
                    <div className="flex items-center gap-3 mb-8">
                        <div className={`p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 ${theme === 'light' ? 'shadow-lg shadow-orange-500/30' : 'shadow-lg shadow-orange-500/20'}`}>
                            <Sparkles size={24} className="text-white" />
                        </div>
                        <h3 className={`text-3xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Recent Comments
                        </h3>
                    </div>

                    <div className="space-y-4">
                        {comments.map((comment, index) => (
                            <motion.div
                                key={comment.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 + index * 0.1 }}
                                className={`p-6 rounded-2xl border-2 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${theme === 'light'
                                    ? 'bg-white/60 border-orange-200/50 hover:border-orange-300'
                                    : 'bg-slate-700/40 border-orange-500/30 hover:border-orange-400/50'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`text-4xl p-3 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 ${theme === 'light' ? 'shadow-lg' : 'shadow-lg shadow-orange-500/30'}`}>
                                        {comment.avatar}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <p className={`font-black text-xl ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                                {comment.author}
                                            </p>
                                            {comment.author === 'You' && (
                                                <span className="px-2 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                                    YOU
                                                </span>
                                            )}
                                        </div>
                                        <div
                                            className={`text-lg break-words ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}
                                            dangerouslySetInnerHTML={{ __html: comment.text }}
                                        ></div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Congratulations Modal */}
            <AnimatePresence>
                {showCongratulations && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowCongratulations(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className={`relative max-w-md w-full p-8 rounded-3xl shadow-2xl border-2 ${theme === 'light'
                                ? 'bg-gradient-to-br from-yellow-50 via-orange-50 to-yellow-100 border-yellow-300'
                                : 'bg-gradient-to-br from-yellow-900/90 via-orange-900/80 to-yellow-800/90 border-yellow-500/50'
                                }`}
                        >
                            <button
                                onClick={() => setShowCongratulations(false)}
                                className={`absolute top-4 right-4 p-2 rounded-full ${theme === 'light' ? 'hover:bg-yellow-200' : 'hover:bg-yellow-800/50'} transition-colors`}
                            >
                                <X size={20} className={theme === 'light' ? 'text-gray-700' : 'text-gray-300'} />
                            </button>

                            <div className="text-center">
                                <motion.div
                                    animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                                    transition={{ duration: 0.5 }}
                                    className="mb-6 flex justify-center"
                                >
                                    <div className={`p-6 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 shadow-2xl ${theme === 'light' ? 'shadow-yellow-500/50' : 'shadow-yellow-500/30'}`}>
                                        <Trophy size={64} className="text-white" />
                                    </div>
                                </motion.div>

                                <h2 className={`text-4xl font-black mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                    🎉 Congratulations! 🎉
                                </h2>
                                <p className={`text-xl mb-2 font-bold ${theme === 'light' ? 'text-gray-700' : 'text-gray-200'}`}>
                                    You've Successfully Solved
                                </p>
                                <p className={`text-2xl mb-6 font-black bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent`}>
                                    {labName}
                                </p>
                                <p className={`text-lg mb-6 ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                                    Great job! Your progress has been saved to your profile.
                                </p>
                                <GradientButton
                                    onClick={() => setShowCongratulations(false)}
                                    className="w-full"
                                >
                                    Continue Learning
                                </GradientButton>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default XSSPage;
