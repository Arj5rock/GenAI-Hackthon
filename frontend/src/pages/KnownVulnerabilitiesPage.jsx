import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, CheckCircle, Shield, Package } from 'lucide-react';

const KnownVulnerabilitiesPage = () => {
    const [packageName, setPackageName] = useState('');
    const [packageInfo, setPackageInfo] = useState(null);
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
            setIsVulnerable(res.data['UsingComponentswithKnownVulnerabilities'] || false);
        } catch (err) {
            console.error('Error checking vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();
    }, [checkVulnerabilityStatus]);

    const handleCheckPackage = async (e) => {
        e.preventDefault();
        if (!packageName.trim()) {
            showLocalMessage('Please enter a package name.', 'error');
            return;
        }
        try {
            const res = await api.post('/vulnerabilities/known-vulnerabilities', { packageName });
            setPackageInfo(res.data);
            showLocalMessage('Package checked!', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error checking package.';
            showLocalMessage(errorMsg, 'error');
            setPackageInfo(null);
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
                    <Shield size={48} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                    <h2 className={`text-4xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Known Vulnerabilities Lab
                    </h2>
                </div>
                <p className={`mb-4 text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    This lab demonstrates the risks of using components with known vulnerabilities.
                    Check packages and dependencies for security issues.
                </p>
                <p className={`text-xl font-semibold ${isVulnerable ? 'text-green-500' : 'text-red-500'}`}>
                    Vulnerability Status: {isVulnerable ? 'Enabled (Vulnerable)' : 'Disabled (Secure)'}
                </p>
            </div>

            <div className={`p-8 rounded-2xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <form onSubmit={handleCheckPackage} className="space-y-4">
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="packageName">
                            Package Name:
                        </label>
                        <input
                            id="packageName"
                            type="text"
                            value={packageName}
                            onChange={(e) => setPackageName(e.target.value)}
                            className={`w-full p-3 rounded-lg border outline-none transition-colors duration-300 ${theme === 'light'
                                ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                                : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
                                }`}
                            placeholder="e.g., express, lodash, jquery"
                            required
                        />
                    </div>
                    <GradientButton type="submit" className="w-full text-lg">
                        Check Package
                    </GradientButton>
                </form>
            </div>

            {packageInfo && (
                <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                    }`}>
                    <div className="flex items-center gap-2 mb-4">
                        <Package size={24} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                        <h3 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Package Information:
                        </h3>
                    </div>
                    <div className={`space-y-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        {Object.entries(packageInfo).map(([key, value]) => (
                            <div key={key} className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                                <span className="font-semibold capitalize">{key}:</span>
                                <span className={key.toLowerCase().includes('vulnerable') && value ? 'text-red-500 font-bold' : ''}>
                                    {String(value)}
                                </span>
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
                    <li>Regularly update dependencies to latest secure versions</li>
                    <li>Use automated tools to scan for known vulnerabilities</li>
                    <li>Remove unused dependencies</li>
                    <li>Monitor security advisories for your dependencies</li>
                </ul>
            </div>
        </div>
    );
};

export default KnownVulnerabilitiesPage;

