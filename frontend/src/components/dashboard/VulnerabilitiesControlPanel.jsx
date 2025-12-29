import React, { useState, useEffect, useCallback } from 'react';
import { Database, Lock, EyeOff, Code, User, Settings, Bug, Server, Monitor, ShieldAlert, ShieldCheck } from 'lucide-react';
import api from '../../utils/api';
import GradientButton from '../GradientButton';
import { useTheme } from '../../context/ThemeContext';
import TiltCard from '../TiltCard';
import { motion } from 'framer-motion';

const VulnerabilitiesControlPanel = ({ showLocalMessage, onUpdate }) => {
    const [vulnerabilities, setVulnerabilities] = useState({});
    const { theme } = useTheme();

    const fetchVulnerabilityStatus = useCallback(async () => {
        try {
            const res = await api.get('/admin/vulnerabilities');
            setVulnerabilities(res.data);
        } catch (err) {
            console.error('Error fetching vulnerability status:', err);
            showLocalMessage('Failed to fetch vulnerability status. Please log in as admin.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        fetchVulnerabilityStatus();
    }, [fetchVulnerabilityStatus]);

    const toggleVulnerability = async (vulnName, enable) => {
        try {
            await api.post('/admin/toggle-vulnerability', { vulnerability: vulnName, enable });
            showLocalMessage(`${vulnName} ${enable ? 'enabled' : 'disabled'} successfully!`, 'success');
            fetchVulnerabilityStatus();
            if (onUpdate) onUpdate(); // Trigger update in parent
        } catch (err) {
            console.error(`Error toggling ${vulnName}:`, err);
            showLocalMessage(`Failed to toggle ${vulnName}.`, 'error');
        }
    };

    const owaspTop10 = [
        { name: 'Injection', backendKey: 'Injection', icon: <Database /> },
        { name: 'Broken Authentication', backendKey: 'BrokenAuthentication', icon: <Lock /> },
        { name: 'Sensitive Data Exposure', backendKey: 'SensitiveDataExposure', icon: <EyeOff /> },
        { name: 'XML External Entities (XXE)', backendKey: 'XMLExternalEntitiesXXE', icon: <Code /> },
        { name: 'Broken Access Control', backendKey: 'BrokenAccessControl', icon: <User /> },
        { name: 'Security Misconfiguration', backendKey: 'SecurityMisconfiguration', icon: <Settings /> },
        { name: 'Cross-Site Scripting (XSS)', backendKey: 'CrossSiteScriptingXSS', icon: <Bug /> },
        { name: 'Insecure Deserialization', backendKey: 'InsecureDeserialization', icon: <Server /> },
        { name: 'Using Components with Known Vulnerabilities', backendKey: 'UsingComponentswithKnownVulnerabilities', icon: <Code /> },
        { name: 'Insufficient Logging & Monitoring', backendKey: 'InsufficientLoggingMonitoring', icon: <EyeOff /> },
        { name: 'Client-Side Scripting', backendKey: 'ClientSideScripting', icon: <Monitor /> },
    ];

    return (
        <>
            <div className="flex items-center justify-between mb-8">
                <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Lab Control Matrix
                </h2>
                <div className="flex gap-2 text-sm">
                    <span className="flex items-center gap-1 text-green-500"><ShieldCheck size={16} /> Active</span>
                    <span className="flex items-center gap-1 text-red-500"><ShieldAlert size={16} /> Disabled</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full pb-8">
                {owaspTop10.map((vuln) => {
                    const isEnabled = vulnerabilities[vuln.backendKey];
                    return (
                        <div key={vuln.name} className="h-64">
                            <TiltCard className={`rounded-xl overflow-hidden transition-all duration-500 ${isEnabled
                                ? 'shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                                : 'shadow-[0_0_10px_rgba(239,68,68,0.1)]'
                                }`}>
                                <div className={`h-full flex flex-col items-center justify-between p-6 border backdrop-blur-sm ${theme === 'light'
                                    ? `bg-white/90 ${isEnabled ? 'border-green-500/50' : 'border-red-200'}`
                                    : `bg-slate-800/80 ${isEnabled ? 'border-green-500/50' : 'border-red-500/20'}`
                                    }`}>

                                    {/* Status Indicator */}
                                    <div className={`absolute top-4 right-4 w-3 h-3 rounded-full ${isEnabled ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'
                                        }`} />

                                    <div className={`p-4 rounded-full mb-2 transition-colors duration-300 ${isEnabled
                                        ? 'bg-green-500/10 text-green-500'
                                        : 'bg-red-500/10 text-red-500'
                                        }`}>
                                        {React.cloneElement(vuln.icon, { size: 32 })}
                                    </div>

                                    <h3 className={`text-lg font-bold text-center mb-2 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                        {vuln.name}
                                    </h3>

                                    <div className="w-full grid grid-cols-2 gap-3 mt-auto">
                                        <button
                                            onClick={() => toggleVulnerability(vuln.backendKey, true)}
                                            className={`py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${isEnabled
                                                ? 'bg-green-500 text-white shadow-lg'
                                                : 'bg-gray-200 text-gray-500 hover:bg-green-500/20 hover:text-green-600 dark:bg-slate-700 dark:text-gray-400'
                                                }`}
                                        >
                                            Enable
                                        </button>
                                        <button
                                            onClick={() => toggleVulnerability(vuln.backendKey, false)}
                                            className={`py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${!isEnabled
                                                ? 'bg-red-500 text-white shadow-lg'
                                                : 'bg-gray-200 text-gray-500 hover:bg-red-500/20 hover:text-red-600 dark:bg-slate-700 dark:text-gray-400'
                                                }`}
                                        >
                                            Disable
                                        </button>
                                    </div>
                                </div>
                            </TiltCard>
                        </div>
                    );
                })}
            </div>
        </>
    );
};

export default VulnerabilitiesControlPanel;
