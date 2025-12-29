import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, User, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import GradientButton from '../components/GradientButton';
import api from '../utils/api';

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { theme, toggleTheme } = useTheme();
    const { login } = useAuth();
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const endpoint = isLogin ? '/auth/login' : '/auth/register';

        try {
            const res = await api.post(endpoint, { username, password });
            login(res.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || (isLogin ? 'Login failed.' : 'Registration failed.'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`min-h-screen w-full flex items-center justify-center relative overflow-hidden p-4 sm:p-0 ${theme === 'light'
            ? 'bg-gray-50'
            : 'bg-slate-950'
            }`}>
            {/* Background Blobs - Hidden on very small screens */}
            <div className={`absolute top-0 left-0 w-full h-full overflow-hidden z-0`}>
                <motion.div
                    animate={{
                        x: [0, 100, 0],
                        y: [0, -50, 0],
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="hidden sm:block absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/20 blur-[100px]"
                />
                <motion.div
                    animate={{
                        x: [0, -100, 0],
                        y: [0, 100, 0],
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="hidden sm:block absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/20 blur-[100px]"
                />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`relative z-10 w-full max-w-md p-6 sm:p-8 rounded-3xl shadow-2xl backdrop-blur-xl border ${theme === 'light'
                    ? 'bg-white/70 border-white/50'
                    : 'bg-slate-900/70 border-slate-800/50'
                    }`}
            >
                <div className="flex justify-center mb-6 sm:mb-8">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <Shield size={28} />
                    </div>
                </div>

                <h2 className={`text-2xl sm:text-3xl font-bold text-center mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className={`text-center mb-6 sm:mb-8 text-sm sm:text-base ${theme === 'light' ? 'text-gray-500' : 'text-slate-400'}`}>
                    {isLogin ? 'Enter your credentials to access the secure panel.' : 'Sign up to start solving labs.'}
                </p>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-500"
                    >
                        <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                        <span className="text-sm font-medium">{error}</span>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                    <div className="space-y-2">
                        <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-700' : 'text-slate-300'}`}>
                            Username
                        </label>
                        <div className="relative">
                            <User className={`absolute left-4 top-1/2 -translate-y-1/2 ${theme === 'light' ? 'text-gray-400' : 'text-slate-500'}`} size={20} />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className={`w-full pl-12 pr-4 py-3 rounded-xl outline-none transition-all duration-200 border text-base ${theme === 'light'
                                    ? 'bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                                    : 'bg-slate-800/50 border-slate-700 focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-white'
                                    }`}
                                placeholder="Enter your username"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-700' : 'text-slate-300'}`}>
                            Password
                        </label>
                        <div className="relative">
                            <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 ${theme === 'light' ? 'text-gray-400' : 'text-slate-500'}`} size={20} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`w-full pl-12 pr-4 py-3 rounded-xl outline-none transition-all duration-200 border text-base ${theme === 'light'
                                    ? 'bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                                    : 'bg-slate-800/50 border-slate-700 focus:bg-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-white'
                                    }`}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <GradientButton type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
                    </GradientButton>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className={`text-sm font-medium hover:underline ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}
                    >
                        {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                    </button>
                </div>

                <div className="mt-6 sm:mt-8 flex justify-center">
                    <button
                        onClick={toggleTheme}
                        className={`text-sm font-medium transition-colors ${theme === 'light' ? 'text-gray-500 hover:text-gray-900' : 'text-slate-500 hover:text-white'
                            }`}
                    >
                        Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
