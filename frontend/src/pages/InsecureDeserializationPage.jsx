import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, CheckCircle, Server, Code } from 'lucide-react';

const InsecureDeserializationPage = () => {
    const [serializedData, setSerializedData] = useState('');
    const [result, setResult] = useState(null);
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
            setIsVulnerable(res.data['InsecureDeserialization'] || false);
        } catch (err) {
            console.error('Error checking vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();
    }, [checkVulnerabilityStatus]);

    const handleDeserialize = async (e) => {
        e.preventDefault();
        if (!serializedData.trim()) {
            showLocalMessage('Please enter serialized data.', 'error');
            return;
        }
        try {
            const res = await api.post('/vulnerabilities/insecure-deserialization', { data: serializedData });
            setResult(res.data);
            showLocalMessage('Data deserialized!', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error deserializing data.';
            showLocalMessage(errorMsg, 'error');
            setResult(null);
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
                    <Server size={48} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                    <h2 className={`text-4xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Insecure Deserialization Lab
                    </h2>
                </div>
                <p className={`mb-4 text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    This lab demonstrates insecure deserialization vulnerabilities where untrusted data
                    is deserialized, potentially leading to remote code execution.
                </p>
                <p className={`text-xl font-semibold ${isVulnerable ? 'text-green-500' : 'text-red-500'}`}>
                    Vulnerability Status: {isVulnerable ? 'Enabled (Vulnerable)' : 'Disabled (Secure)'}
                </p>
            </div>

            <div className={`p-8 rounded-2xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <form onSubmit={handleDeserialize} className="space-y-4">
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="serializedData">
                            Serialized Data:
                        </label>
                        <textarea
                            id="serializedData"
                            value={serializedData}
                            onChange={(e) => setSerializedData(e.target.value)}
                            className={`w-full p-3 rounded-lg border outline-none transition-colors duration-300 h-32 font-mono text-sm ${theme === 'light'
                                ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                                : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
                                }`}
                            placeholder='{"type":"user","data":"..."}'
                            required
                        />
                    </div>
                    <GradientButton type="submit" className="w-full text-lg">
                        Deserialize Data
                    </GradientButton>
                </form>
            </div>

            {result && (
                <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                    }`}>
                    <div className="flex items-center gap-2 mb-4">
                        <Code size={24} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                        <h3 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Deserialized Result:
                        </h3>
                    </div>
                    <pre className={`p-4 rounded-lg overflow-auto ${theme === 'light' ? 'bg-gray-100 text-gray-800' : 'bg-slate-900 text-gray-300'}`}>
                        {JSON.stringify(result, null, 2)}
                    </pre>
                </div>
            )}

            <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <h3 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Security Notes:
                </h3>
                <ul className={`space-y-2 list-disc list-inside ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    <li>Never deserialize untrusted data</li>
                    <li>Use data formats that don't allow code execution (e.g., JSON instead of pickle)</li>
                    <li>Implement integrity checks (signatures) for serialized data</li>
                    <li>Isolate deserialization in low privilege environments</li>
                </ul>
            </div>
        </div>
    );
};

export default InsecureDeserializationPage;

