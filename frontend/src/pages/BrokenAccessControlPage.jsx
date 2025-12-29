import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, CheckCircle, User, Shield } from 'lucide-react';

const BrokenAccessControlPage = () => {
    const [resourceId, setResourceId] = useState('');
    const [resourceData, setResourceData] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isVulnerable, setIsVulnerable] = useState(false);
    const { theme } = useTheme();

    const showLocalMessage = useCallback((msg, type) => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => {
            setMessage('');
            setMessageType('');
        }, 5000);
    }, []);

    const checkVulnerabilityStatus = useCallback(async () => {
        try {
            const res = await api.get('/vulnerabilities/states');
            setIsVulnerable(res.data['BrokenAccessControl'] || false);
        } catch (err) {
            console.error('Error checking vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();
    }, [checkVulnerabilityStatus]);

    const handleAccessResource = async (e) => {
        e.preventDefault();
        if (!resourceId.trim()) {
            showLocalMessage('Please enter a resource ID.', 'error');
            return;
        }
        try {
            const res = await api.post('/vulnerabilities/broken-access-control', { resourceId });
            setResourceData(res.data);
            showLocalMessage('Resource accessed!', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Access denied or error occurred.';
            showLocalMessage(errorMsg, 'error');
            setResourceData(null);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {message && (
                <div className={`fixed top-24 right-4 p-4 rounded-lg shadow-lg z-50 flex items-center gap-2 ${messageType === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                    {messageType === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    {message}
                </div>
            )}

            <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-4">
                    <User size={48} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                    <h2 className={`text-4xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Broken Access Control Lab
                    </h2>
                </div>
                <p className={`mb-4 text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    This lab demonstrates access control vulnerabilities where users can access
                    resources they shouldn't have permission to view or modify.
                </p>
                <p className={`text-xl font-semibold ${isVulnerable ? 'text-green-500' : 'text-red-500'}`}>
                    Vulnerability Status: {isVulnerable ? 'Enabled (Vulnerable)' : 'Disabled (Secure)'}
                </p>
            </div>

            <div className={`p-8 rounded-2xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <form onSubmit={handleAccessResource} className="space-y-4">
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="resourceId">
                            Resource ID:
                        </label>
                        <input
                            id="resourceId"
                            type="text"
                            value={resourceId}
                            onChange={(e) => setResourceId(e.target.value)}
                            className={`w-full p-3 rounded-lg border outline-none transition-colors duration-300 ${theme === 'light'
                                ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                                : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
                                }`}
                            placeholder="Try: 1, 2, 3, or any ID"
                            required
                        />
                    </div>
                    <GradientButton type="submit" className="w-full text-lg">
                        Access Resource
                    </GradientButton>
                </form>
            </div>

            {resourceData && (
                <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                    }`}>
                    <div className="flex items-center gap-2 mb-4">
                        <Shield size={24} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                        <h3 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Resource Data:
                        </h3>
                    </div>
                    <div className={`space-y-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        {Object.entries(resourceData).map(([key, value]) => (
                            <div key={key} className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                                <span className="font-semibold capitalize">{key}:</span>
                                <span>{String(value)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <h3 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Security Notes:
                </h3>
                <ul className={`space-y-2 list-disc list-inside ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    <li>Implement proper authorization checks on every request</li>
                    <li>Use role-based access control (RBAC)</li>
                    <li>Never rely solely on client-side access control</li>
                    <li>Validate user permissions server-side</li>
                </ul>
            </div>
        </div>
    );
};

export default BrokenAccessControlPage;

