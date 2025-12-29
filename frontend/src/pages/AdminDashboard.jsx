import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Activity, Users, Settings, Server, Lock } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import VulnerabilitiesControlPanel from '../components/dashboard/VulnerabilitiesControlPanel';
import LoginAttemptsPanel from '../components/dashboard/LoginAttemptsPanel';
import UserManagementPanel from '../components/dashboard/UserManagementPanel';
import DashboardSettingsPanel from '../components/dashboard/DashboardSettingsPanel';

const AdminDashboard = ({ showLocalMessage }) => {
    const { theme } = useTheme();
    const [activePanel, setActivePanel] = useState('vulnerabilities');
    const [activeNodeCount, setActiveNodeCount] = useState(0);

    // Fetch active nodes count (enabled vulnerabilities)
    const fetchActiveNodes = async () => {
        try {
            // We can reuse the same endpoint as the panel
            const { default: api } = await import('../utils/api');
            const res = await api.get('/admin/vulnerabilities');
            if (res.data) {
                const count = Object.values(res.data).filter(enabled => enabled === true).length;
                setActiveNodeCount(count);
            }
        } catch (err) {
            console.error("Failed to fetch active nodes count", err);
        }
    };

    useEffect(() => {
        fetchActiveNodes();
    }, []);

    const menuItems = [
        { id: 'vulnerabilities', label: 'Lab Control', icon: <Shield size={20} /> },
        { id: 'loginAttempts', label: 'Security Logs', icon: <Activity size={20} /> },
        { id: 'userManagement', label: 'User Mgmt', icon: <Users size={20} /> },
        { id: 'dashboardSettings', label: 'Settings', icon: <Settings size={20} /> },
    ];

    const renderPanel = () => {
        switch (activePanel) {
            case 'vulnerabilities':
                return <VulnerabilitiesControlPanel showLocalMessage={showLocalMessage} onUpdate={fetchActiveNodes} />;
            case 'loginAttempts':
                return <LoginAttemptsPanel showLocalMessage={showLocalMessage} />;
            case 'userManagement':
                return <UserManagementPanel showLocalMessage={showLocalMessage} />;
            case 'dashboardSettings':
                return <DashboardSettingsPanel showLocalMessage={showLocalMessage} />;
            default:
                return <VulnerabilitiesControlPanel showLocalMessage={showLocalMessage} />;
        }
    };

    return (
        <div className="w-full min-h-screen p-1 sm:p-2 md:p-3 lg:p-4 relative flex flex-col">
            {/* Background Grid */}
            <div className={`absolute inset-0 pointer-events-none ${theme === 'light' ? 'opacity-5' : 'opacity-10'}`}
                style={{
                    backgroundImage: `linear-gradient(${theme === 'light' ? '#000' : '#fff'} 1px, transparent 1px), linear-gradient(90deg, ${theme === 'light' ? '#000' : '#fff'} 1px, transparent 1px)`,
                    backgroundSize: '40px 40px'
                }}
            />

            {/* Header Section with 3D Element */}
            <div className="relative z-10 mb-2 sm:mb-3 md:mb-4 lg:mb-6 flex flex-col md:flex-row items-center justify-between gap-2 sm:gap-3 md:gap-4 lg:gap-6">
                <div className="min-w-0">
                    <h1 className={`text-base sm:text-xl md:text-2xl lg:text-3xl font-bold mb-1 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Command Center
                    </h1>
                    <p className={`text-xs sm:text-sm md:text-base ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        System Status: <span className="text-green-500 font-mono">ONLINE</span> | Active Nodes: <span className="text-blue-500 font-mono">{activeNodeCount}</span>
                    </p>
                </div>

                {/* 3D Rotating Core - Hidden on small screens */}
                <div className="hidden lg:block perspective-1000 w-24 md:w-28 lg:w-32 h-24 md:h-28 lg:h-32 flex-shrink-0">
                    <motion.div
                        animate={{ rotateY: 360, rotateX: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="w-full h-full relative preserve-3d"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        <div className="absolute inset-0 rounded-full border-4 border-blue-500/30" style={{ transform: 'rotateX(0deg)' }}></div>
                        <div className="absolute inset-0 rounded-full border-4 border-purple-500/30" style={{ transform: 'rotateX(60deg)' }}></div>
                        <div className="absolute inset-0 rounded-full border-4 border-cyan-500/30" style={{ transform: 'rotateX(120deg)' }}></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Server className="text-blue-500 animate-pulse" size={32} />
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1 sm:gap-2 md:gap-2 lg:gap-3 relative z-10 pb-2 flex-1">
                {/* Sidebar Navigation - Horizontal on mobile, vertical on desktop */}
                <div className="lg:col-span-3 space-y-1 sm:space-y-2 lg:space-y-2 lg:h-fit lg:sticky lg:top-2">
                    {/* Mobile Horizontal Menu */}
                    <div className="lg:hidden overflow-x-auto pb-2">
                        <div className={`flex gap-2 p-2 rounded-lg border backdrop-blur-md ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-900/50 border-white/10'}`}>
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActivePanel(item.id)}
                                    className={`flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg transition-all duration-300 text-xs font-medium whitespace-nowrap ${activePanel === item.id
                                        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                                        : `${theme === 'light' ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/5 text-gray-300'}`
                                        }`}
                                >
                                    <span className="w-4 h-4">{item.icon}</span>
                                    <span className="hidden sm:inline">{item.label.split(' ')[0]}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Desktop Vertical Menu */}
                    <div className={`hidden lg:block p-2 rounded-xl border backdrop-blur-md ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-900/50 border-white/10'}`}>
                        <h3 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                            Modules
                        </h3>
                        <div className="space-y-1">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActivePanel(item.id)}
                                    className={`w-full flex items-center gap-2 px-2 py-1 rounded-lg transition-all duration-300 text-xs ${activePanel === item.id
                                        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                                        : `${theme === 'light' ? 'hover:bg-gray-100 text-gray-700' : 'hover:bg-white/5 text-gray-300'}`
                                        }`}
                                >
                                    <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>
                                    <span className="font-medium">{item.label}</span>
                                    {activePanel === item.id && (
                                        <motion.div
                                            layoutId="activeIndicator"
                                            className="ml-auto w-2 h-2 rounded-full bg-white"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quick Stats - Hidden on mobile */}
                    <div className={`hidden lg:block p-2 rounded-xl border backdrop-blur-md ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-900/50 border-white/10'}`}>
                        <h3 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                            System Load
                        </h3>
                        <div className="space-y-2">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>CPU Usage</span>
                                    <span className="text-blue-500">24%</span>
                                </div>
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-gray-700">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '24%' }}
                                        className="h-full bg-blue-500 rounded-full"
                                    />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Memory</span>
                                    <span className="text-purple-500">58%</span>
                                </div>
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-gray-700">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '58%' }}
                                        className="h-full bg-purple-500 rounded-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Panel Area */}
                <div className="lg:col-span-9">
                    <motion.div
                        key={activePanel}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`p-2 sm:p-3 md:p-4 lg:p-4 rounded-lg md:rounded-lg lg:rounded-xl border backdrop-blur-md ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-900/50 border-white/10'}`}
                    >
                        {renderPanel()}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
