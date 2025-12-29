import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const NavLink = ({ to, icon, text, onClick, className = '' }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    const { theme } = useTheme();

    const activeClasses = theme === 'light'
        ? 'bg-blue-100 text-blue-700'
        : 'bg-white/10 text-white';

    const defaultClasses = theme === 'light'
        ? 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        : 'text-gray-400 hover:bg-white/5 hover:text-white';

    return (
        <Link to={to} onClick={onClick}>
            <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center px-4 py-3 rounded-xl transition-colors duration-200 ${isActive ? activeClasses : defaultClasses} ${className}`}
            >
                <span className="flex items-center justify-center w-5 h-5 mr-3">
                    {icon}
                </span>
                <span className="font-medium text-sm">{text}</span>
                {isActive && (
                    <motion.div
                        layoutId="activeTab"
                        className={`absolute left-0 w-1 h-8 rounded-r-full ${theme === 'light' ? 'bg-blue-600' : 'bg-blue-500'}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />
                )}
            </motion.div>
        </Link>
    );
};

export default NavLink;
