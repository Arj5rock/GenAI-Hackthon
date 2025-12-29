import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Bell, Search, Menu, User, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { useNavigate } from 'react-router-dom';

const Header = ({ title, onMenuClick, onLogout, nav }) => {
    const { theme, toggleTheme } = useTheme();
    const { isLoggedIn, logout } = useAuth();
    const navigate = useNavigate();
    const { notifications, markRead, markAllRead } = useNotifications();
    const [showNotifs, setShowNotifs] = useState(false);
    const notifRef = useRef();

    useEffect(() => {
        const handle = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
        };
        window.addEventListener('click', handle);
        return () => window.removeEventListener('click', handle);
    }, []);

    const handleProfileClick = () => {
        if (isLoggedIn) {
            navigate('/profile');
        } else {
            navigate('/login');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`h-16 px-3 sm:px-4 md:px-6 flex items-center justify-between fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b ${theme === 'light'
                    ? 'bg-white/70 border-gray-200'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
            style={{
                // ensure header spans the viewport and sits above other elements
                width: '100%'
            }}
        >
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                <button
                    onClick={onMenuClick}
                    type="button"
                    aria-label="Toggle menu"
                    className={`p-2 rounded-lg md:hidden active:scale-95 transition-transform duration-100 ${theme === 'light' ? 'hover:bg-gray-100 active:bg-gray-200' : 'hover:bg-white/5 active:bg-white/10'
                        }`}
                >
                    <Menu size={20} className={theme === 'light' ? 'text-gray-600' : 'text-gray-300'} />
                </button>
                <h1 className={`text-lg sm:text-xl font-semibold truncate ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>
                    {title}
                </h1>
                {nav && (
                    <nav className="hidden md:flex items-center ml-8 space-x-1">
                        {nav}
                    </nav>
                )}
            </div>

            <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
                {/* Search Bar - Hidden on mobile */}
                <div className={`hidden lg:flex items-center px-3 py-1.5 rounded-lg border ${theme === 'light'
                        ? 'bg-gray-50 border-gray-200'
                        : 'bg-slate-800 border-slate-700'
                    }`}>
                    <Search size={16} className="text-gray-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-transparent border-none outline-none text-sm w-32 lg:w-48"
                    />
                </div>

                <div className="hidden sm:block h-6 w-px bg-gray-200 dark:bg-slate-700 mx-1" />

                <button
                    onClick={toggleTheme}
                    className={`p-2 rounded-lg transition-colors ${theme === 'light'
                            ? 'hover:bg-gray-100 text-gray-600'
                            : 'hover:bg-white/5 text-gray-300'
                        }`}
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>

                <div className="relative" ref={notifRef}>
                    <button
                        onClick={() => setShowNotifs(s => !s)}
                        className={`p-2 rounded-lg transition-colors relative ${theme === 'light'
                                ? 'hover:bg-gray-100 text-gray-600'
                                : 'hover:bg-white/5 text-gray-300'
                            }`}
                        aria-label="Notifications"
                    >
                        <Bell size={20} />
                        {notifications && notifications.some(n => !n.read) && (
                            <span className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                        )}
                    </button>

                    {showNotifs && (
                        <div className={`absolute right-2 sm:right-0 mt-2 w-80 max-w-[calc(100vw-1rem)] sm:max-w-md max-h-96 overflow-auto rounded-lg shadow-2xl z-50 ${theme === 'light' ? 'bg-white border border-gray-200' : 'bg-slate-800 border-slate-700'}`}>
                            <div className="p-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                                <div className="flex items-center justify-between">
                                    <strong className={`${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>Notifications</strong>
                                    <button onClick={() => markAllRead()} className="text-sm text-blue-500">Mark all read</button>
                                </div>
                            </div>
                            {notifications.length === 0 ? (
                                <div className="p-4 text-sm text-gray-500">No notifications</div>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className={`p-3 flex items-start gap-3 cursor-pointer ${n.read ? 'opacity-70' : ''}`} onClick={() => { markRead(n.id); if (n.onClick) n.onClick(); }}>
                                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100 text-blue-600">
                                            {n.icon || '🔔'}
                                        </div>
                                        <div className="flex-1">
                                            <div className={`text-sm font-semibold ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{n.title || 'Update'}</div>
                                            <div className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>{n.message}</div>
                                            <div className="text-2xs text-gray-400 mt-1 text-right">{new Date(n.timestamp).toLocaleString()}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                <button
                    onClick={handleProfileClick}
                    className={`p-2 rounded-lg transition-colors ${theme === 'light'
                            ? 'hover:bg-blue-100 text-blue-600'
                            : 'hover:bg-blue-500/10 text-blue-400'
                        }`}
                    title={isLoggedIn ? "Go to Profile" : "Login"}
                >
                    <User size={20} />
                </button>

                {isLoggedIn && (
                    <button
                        onClick={handleLogout}
                        className={`p-2 rounded-lg transition-colors ${theme === 'light'
                                ? 'hover:bg-red-100 text-red-600'
                                : 'hover:bg-red-500/10 text-red-400'
                            }`}
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                )}
            </div>
        </motion.header>
    );
};

export default Header;
