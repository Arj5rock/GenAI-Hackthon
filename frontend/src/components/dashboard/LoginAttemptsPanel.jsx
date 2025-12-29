import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';

const LoginAttemptsPanel = ({ showLocalMessage }) => {
    const [loginAttempts, setLoginAttempts] = useState([]);
    const { theme } = useTheme();

    const fetchLoginAttempts = useCallback(async () => {
        try {
            const res = await api.get('/admin/login-attempts');
            const attemptsArray = Object.entries(res.data).map(([ip, data]) => ({ ip, ...data }));
            setLoginAttempts(attemptsArray);
        } catch (err) {
            console.error('Failed to fetch login attempts:', err);
            showLocalMessage('Failed to fetch login attempts. Please log in as admin and check backend console.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        fetchLoginAttempts();
    }, [fetchLoginAttempts]);

    return (
        <>
            <h2 className={`text-3xl font-bold mb-8 text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                Recent Failed Login Attempts
            </h2>
            {loginAttempts.length > 0 ? (
                <div className={`w-full max-w-2xl rounded-xl shadow-lg border backdrop-blur-sm p-6 ${theme === 'light'
                    ? 'bg-white/80 border-gray-200'
                    : 'bg-white/5 border-white/10'
                    }`}>
                    <ul className="space-y-4">
                        {loginAttempts.map((attempt, index) => (
                            <li key={index} className={`flex flex-col sm:flex-row justify-between items-center text-lg border-b pb-2 last:border-b-0 ${theme === 'light' ? 'border-gray-200 text-gray-700' : 'border-white/10 text-gray-300'
                                }`}>
                                <span>IP: <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{attempt.ip}</span></span>
                                <span>Attempts: <span className="font-semibold text-red-400">{attempt.count}</span></span>
                                <span>Last: <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{new Date(attempt.lastAttempt).toLocaleString()}</span></span>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <p className={`text-lg text-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    No recent failed login attempts.
                </p>
            )}
        </>
    );
};

export default LoginAttemptsPanel;
