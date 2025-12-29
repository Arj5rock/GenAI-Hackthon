import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import GradientButton from './GradientButton';
import { useTheme } from '../context/ThemeContext';

const CongratulationsModal = ({ show, onClose, labName }) => {
    const { theme } = useTheme();

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className={`relative max-w-md w-full p-8 rounded-3xl shadow-2xl border-2 ${
                            theme === 'light'
                                ? 'bg-gradient-to-br from-yellow-50 via-orange-50 to-yellow-100 border-yellow-300'
                                : 'bg-gradient-to-br from-yellow-900/90 via-orange-900/80 to-yellow-800/90 border-yellow-500/50'
                        }`}
                    >
                        <button
                            onClick={onClose}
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
                                onClick={onClose}
                                className="w-full"
                            >
                                Continue Learning
                            </GradientButton>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CongratulationsModal;

