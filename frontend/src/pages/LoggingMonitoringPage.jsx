import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, CheckCircle, BarChart, Activity } from 'lucide-react';

const LoggingMonitoringPage = () => {
    const [action, setAction] = useState('');
    const [logs, setLogs] = useState([]);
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
            setIsVulnerable(res.data['InsufficientLoggingMonitoring'] || false);
        } catch (err) {
            console.error('Error checking vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();
    }, [checkVulnerabilityStatus]);

    const handlePerformAction = async (e) => {
        e.preventDefault();
        if (!action.trim()) {
            showLocalMessage('Please enter an action.', 'error');
            return;
        }
        try {
            const res = await api.post('/vulnerabilities/logging-monitoring', { action });
            setLogs(prev => [...prev, { timestamp: new Date().toISOString(), action, logged: res.data.logged }]);
            showLocalMessage('Action performed!', 'success');
            setAction('');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error performing action.';
            showLocalMessage(errorMsg, 'error');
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
                    <BarChart size={48} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                    <h2 className={`text-4xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Logging & Monitoring Lab
                    </h2>
                </div>
                <p className={`mb-4 text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    This lab demonstrates insufficient logging and monitoring vulnerabilities.
                    Test whether security events are properly logged and monitored.
                </p>
                <p className={`text-xl font-semibold ${isVulnerable ? 'text-green-500' : 'text-red-500'}`}>
                    Vulnerability Status: {isVulnerable ? 'Enabled (Vulnerable)' : 'Disabled (Secure)'}
                </p>
            </div>

            <div className={`p-8 rounded-2xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <form onSubmit={handlePerformAction} className="space-y-4">
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="action">
                            Perform Action:
                        </label>
                        <input
                            id="action"
                            type="text"
                            value={action}
                            onChange={(e) => setAction(e.target.value)}
                            className={`w-full p-3 rounded-lg border outline-none transition-colors duration-300 ${theme === 'light'
                                ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                                : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
                                }`}
                            placeholder="e.g., login attempt, data access, admin action"
                            required
                        />
                    </div>
                    <GradientButton type="submit" className="w-full text-lg">
                        Perform Action
                    </GradientButton>
                </form>
            </div>

            {logs.length > 0 && (
                <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                    }`}>
                    <div className="flex items-center gap-2 mb-4">
                        <Activity size={24} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                        <h3 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Activity Logs:
                        </h3>
                    </div>
                    <div className="space-y-2">
                        {logs.map((log, index) => (
                            <div key={index} className={`p-3 rounded-lg border ${log.logged 
                                ? (theme === 'light' ? 'bg-green-50 border-green-200' : 'bg-green-900/20 border-green-800')
                                : (theme === 'light' ? 'bg-red-50 border-red-200' : 'bg-red-900/20 border-red-800')
                            }`}>
                                <div className="flex justify-between items-center">
                                    <span className={`font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                        {log.action}
                                    </span>
                                    <span className={`text-sm ${log.logged ? 'text-green-600' : 'text-red-600'}`}>
                                        {log.logged ? '✓ Logged' : '✗ Not Logged'}
                                    </span>
                                </div>
                                <p className={`text-xs mt-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                    {new Date(log.timestamp).toLocaleString()}
                                </p>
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
                    <li>Log all security-relevant events (logins, failures, privilege changes)</li>
                    <li>Implement real-time monitoring and alerting</li>
                    <li>Ensure logs are tamper-proof and retained appropriately</li>
                    <li>Regularly review logs for suspicious activities</li>
                </ul>
            </div>
        </div>
    );
};

export default LoggingMonitoringPage;

