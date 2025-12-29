import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import { useTheme } from '../context/ThemeContext';

const Layout = ({ children, title, showSidebar = true, activePanel, setActivePanel, onLogout, nav }) => {
    const { theme } = useTheme();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className={`min-h-screen w-full transition-colors duration-300 ${theme === 'light' ? 'bg-gray-50' : 'bg-slate-950'
            }`}>
            {showSidebar && (
                <>
                    {/* Mobile Overlay */}
                    {isSidebarOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsSidebarOpen(false)}
                            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                        />
                    )}
                    {/* Sidebar with responsive positioning */}
                    <motion.div
                        initial={{ x: -250 }}
                        animate={{ x: isSidebarOpen ? 0 : -250 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="lg:fixed lg:translate-x-0 fixed left-0 top-0 h-screen z-40 lg:z-0"
                    >
                        <Sidebar
                            activePanel={activePanel}
                            setActivePanel={setActivePanel}
                            onClose={() => setIsSidebarOpen(false)}
                        />
                    </motion.div>
                </>
            )}

            <div className={`transition-all duration-300 w-full ${showSidebar ? 'lg:pl-64' : ''}`}>
                <Header
                    title={title}
                    onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    onLogout={onLogout}
                    nav={nav}
                />

                <main className="pt-16 p-3 sm:p-4 md:p-6 pb-safe">
                    <AnimatePresence mode="wait">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default Layout;
