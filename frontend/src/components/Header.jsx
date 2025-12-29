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
                                <>
                                    {/* Admin Section */}
                                    {notifications.some(n => n.category === 'admin') && (
                                        <div className="border-b border-gray-600/30">
                                            <div className={`px-3 py-2 text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500 bg-gray-50' : 'text-gray-400 bg-slate-700/50'}`}>
                                                Admin
                                            </div>
                                            {notifications.filter(n => n.category === 'admin').map(n => (
                                                <div key={n.id} className={`p-3 flex items-start gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${n.read ? 'opacity-60' : ''}`} onClick={() => { markRead(n.id); if (n.onClick) n.onClick(); }}>
                                                    <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-red-100 text-red-600 overflow-hidden border border-red-200 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                                                        {n.image ? (
                                                            <img src={n.image.startsWith('http') ? n.image : `http://localhost:5000${n.image}`} alt="Notif" className="w-full h-full object-cover" />
                                                        ) : (
                                                            n.icon || '🛡️'
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className={`text-sm font-semibold truncate ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{n.title || 'System Alert'}</div>
                                                        <div className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>{n.message}</div>
                                                        <div className="text-[10px] text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* User Section (Only show header if Admin section exists, or just always show logic) */}
                                    {notifications.some(n => n.category !== 'admin') && (
                                        <div>
                                            {notifications.some(n => n.category === 'admin') && (
                                                <div className={`px-3 py-2 text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-gray-500 bg-gray-50' : 'text-gray-400 bg-slate-700/50'}`}>
                                                    User
                                                </div>
                                            )}
                                            {notifications.filter(n => n.category !== 'admin').map(n => (
                                                <div key={n.id} className={`p-3 flex items-start gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${n.read ? 'opacity-60' : ''}`} onClick={() => { markRead(n.id); if (n.onClick) n.onClick(); }}>
                                                    <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden border ${theme === 'light' ? 'bg-blue-50 border-blue-100 text-blue-500' : 'bg-blue-900/20 border-blue-800 text-blue-400'}`}>
                                                        {n.image ? (
                                                            <img src={n.image.startsWith('http') ? n.image : `http://localhost:5000${n.image}`} alt="Notif" className="w-full h-full object-cover" />
                                                        ) : (
                                                            n.icon || '🔔'
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className={`text-sm font-semibold truncate ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>{n.title || 'Notification'}</div>
                                                        <div className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>{n.message}</div>
                                                        <div className="text-[10px] text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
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
