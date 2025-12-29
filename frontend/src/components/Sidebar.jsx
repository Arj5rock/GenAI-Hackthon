import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Users, Settings, LayoutDashboard, Globe, Wrench } from 'lucide-react';
import NavLink from './NavLink';
import { useTheme } from '../context/ThemeContext';

const Sidebar = ({ activePanel, setActivePanel, onClose }) => {
    const { theme } = useTheme();

    const sidebarVariants = {
        hidden: { x: -250, opacity: 0 },
        visible: {
            x: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 20
            }
        }
    };

    const handleNavClick = (callback) => {
        callback();
        onClose?.();
    };

    return (
        <motion.aside
            variants={sidebarVariants}
            initial="hidden"
            animate="visible"
            className={`w-64 h-screen fixed top-0 left-0 z-40 border-r-2 backdrop-blur-xl overflow-y-auto transition-colors duration-300 ${theme === 'light'
                ? 'bg-white border-gray-200 shadow-xl'
                : 'bg-slate-900 border-slate-700 shadow-xl shadow-black/50'
                }`}
        >
            <div className="p-4 sm:p-6 h-full flex flex-col">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                            <Shield size={18} />
                        </div>
                        <span className={`font-bold text-lg truncate ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            CyberGuard
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        type="button"
                        aria-label="Close sidebar"
                        className={`md:hidden p-2 rounded-lg active:scale-95 transition-transform duration-100 ${theme === 'light' ? 'hover:bg-gray-100 active:bg-gray-200' : 'hover:bg-white/5 active:bg-white/10'}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="space-y-1">
                    <p className={`px-4 text-xs font-semibold uppercase tracking-wider mb-2 ${theme === 'light' ? 'text-gray-400' : 'text-slate-500'}`}>
                        Main
                    </p>
                    <NavLink
                        to="/dashboard"
                        icon={<LayoutDashboard size={18} />}
                        text="Dashboard"
                        onClick={() => handleNavClick(() => { })}
                    />
                    <NavLink
                        to="/tools"
                        icon={<Wrench size={18} />}
                        text="Tools"
                        onClick={() => handleNavClick(() => { })}
                    />
                    <NavLink
                        to="/website/vulnerabilities"
                        icon={<Globe size={18} />}
                        text="Live Site"
                        onClick={() => handleNavClick(() => { })}
                    />
                </div>

                <div className="mt-8 space-y-1">
                    <p className={`px-4 text-xs font-semibold uppercase tracking-wider mb-2 ${theme === 'light' ? 'text-gray-400' : 'text-slate-500'}`}>
                        Admin Controls
                    </p>
                    <NavLink
                        to="#"
                        onClick={() => handleNavClick(() => setActivePanel('vulnerabilities'))}
                        icon={<Shield size={18} />}
                        text="Vulnerabilities"
                        className={activePanel === 'vulnerabilities' ? 'bg-blue-500/10 text-blue-500' : ''}
                    />
                    <NavLink
                        to="#"
                        onClick={() => handleNavClick(() => setActivePanel('loginAttempts'))}
                        icon={<Lock size={18} />}
                        text="Login Attempts"
                        className={activePanel === 'loginAttempts' ? 'bg-blue-500/10 text-blue-500' : ''}
                    />
                    <NavLink
                        to="#"
                        onClick={() => handleNavClick(() => setActivePanel('userManagement'))}
                        icon={<Users size={18} />}
                        text="Users"
                        className={activePanel === 'userManagement' ? 'bg-blue-500/10 text-blue-500' : ''}
                    />
                    <NavLink
                        to="#"
                        onClick={() => handleNavClick(() => setActivePanel('dashboardSettings'))}
                        icon={<Settings size={18} />}
                        text="Settings"
                        className={activePanel === 'dashboardSettings' ? 'bg-blue-500/10 text-blue-500' : ''}
                    />
                </div>

                <div className="mt-8 pb-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className={`rounded-xl p-4 relative overflow-hidden ${theme === 'light' ? 'bg-blue-50' : 'bg-slate-800/50'}`}
                    >
                        <div className="flex items-center gap-3 relative z-10 w-full">
                            <motion.div
                                animate={{ y: [0, -5, 0] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                className="w-12 h-12 flex-shrink-0 rounded-full border-2 border-blue-400 overflow-hidden bg-slate-200"
                            >
                                <img
                                    src="https://api.dicebear.com/7.x/notionists/svg?seed=CyberChan&backgroundColor=b6e3f4"
                                    alt="Anime Assistant"
                                    className="w-full h-full object-cover"
                                />
                            </motion.div>
                            <div className="min-w-0">
                                <h4 className={`text-sm font-bold truncate ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>Cyber-Chan</h4>
                                <p className="text-xs text-blue-500 animate-pulse">System Online</p>
                            </div>
                        </div>
                        {/* Background decoration */}
                        <div className="absolute -right-2 -bottom-2 opacity-10">
                            <Shield size={64} />
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
