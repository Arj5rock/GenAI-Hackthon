import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const GradientButton = ({ onClick, children, className = '', type = 'button', disabled = false }) => {
    const { theme } = useTheme();

    const buttonGradient = theme === 'light'
        ? 'from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'
        : 'from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500';

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
        relative overflow-hidden rounded-xl px-6 sm:px-8 py-2.5 sm:py-3 font-semibold text-white shadow-lg transition-all duration-300
        bg-gradient-to-r ${buttonGradient}
        disabled:opacity-50 disabled:cursor-not-allowed
        min-h-10 sm:min-h-12 touch-manipulation
        ${className}
      `}
        >
            <span className="relative z-10 flex items-center justify-center gap-2 text-sm sm:text-base">
                {children}
            </span>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500 transform -skew-x-12 translate-x-full hover:-translate-x-full" />
        </motion.button>
    );
};

export default GradientButton;
