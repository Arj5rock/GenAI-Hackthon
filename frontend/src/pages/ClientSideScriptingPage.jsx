import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import GradientButton from '../components/GradientButton';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, CheckCircle, Monitor, Code } from 'lucide-react';

const ClientSideScriptingPage = () => {
    const [scriptInput, setScriptInput] = useState('');
    const [output, setOutput] = useState('');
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
            setIsVulnerable(res.data['ClientSideScripting'] || false);
        } catch (err) {
            console.error('Error checking vulnerability status:', err);
            showLocalMessage('Failed to check vulnerability status.', 'error');
        }
    }, [showLocalMessage]);

    useEffect(() => {
        checkVulnerabilityStatus();

        const interval = setInterval(checkVulnerabilityStatus, 5000); // Poll every 5 seconds for status changes
        return () => clearInterval(interval);
    }, [checkVulnerabilityStatus]);

    const handleExecuteScript = async (e) => {
        e.preventDefault();
        if (!scriptInput.trim()) {
            showLocalMessage('Please enter script code.', 'error');
            return;
        }
        try {
            const res = await api.post('/vulnerabilities/client-side-scripting', { script: scriptInput });
            setOutput(res.data.output || 'Script executed');
            showLocalMessage('Script executed!', 'success');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error executing script.';
            showLocalMessage(errorMsg, 'error');
            setOutput('');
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
                    <Monitor size={48} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                    <h2 className={`text-4xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Client-Side Scripting Lab
                    </h2>
                </div>
                <p className={`mb-4 text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    This lab demonstrates client-side scripting vulnerabilities including DOM-based XSS,
                    insecure JavaScript execution, and client-side validation bypasses.
                </p>
                <p className={`text-xl font-semibold ${isVulnerable ? 'text-green-500' : 'text-red-500'}`}>
                    Vulnerability Status: {isVulnerable ? 'Enabled (Vulnerable)' : 'Disabled (Secure)'}
                </p>
            </div>

            <div className={`p-8 rounded-2xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <form onSubmit={handleExecuteScript} className="space-y-4">
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="scriptInput">
                            JavaScript Code:
                        </label>
                        <textarea
                            id="scriptInput"
                            value={scriptInput}
                            onChange={(e) => setScriptInput(e.target.value)}
                            className={`w-full p-3 rounded-lg border outline-none transition-colors duration-300 h-32 font-mono text-sm ${theme === 'light'
                                ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                                : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
                                }`}
                            placeholder="console.log('Hello World');"
                            required
                        />
                    </div>
                    <GradientButton type="submit" className="w-full text-lg">
                        Execute Script
                    </GradientButton>
                </form>
            </div>

            {output && (
                <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                    }`}>
                    <div className="flex items-center gap-2 mb-4">
                        <Code size={24} className={`${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
                        <h3 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Output:
                        </h3>
                    </div>
                    <pre className={`p-4 rounded-lg overflow-auto ${theme === 'light' ? 'bg-gray-100 text-gray-800' : 'bg-slate-900 text-gray-300'}`}>
                        {output}
                    </pre>
                </div>
            )}

            <div className={`p-6 rounded-xl shadow-lg border backdrop-blur-sm ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <h3 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Security Notes:
                </h3>
                <ul className={`space-y-2 list-disc list-inside ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    <li>Never trust client-side validation alone</li>
                    <li>Sanitize and validate all user input server-side</li>
                    <li>Use Content Security Policy (CSP) headers</li>
                    <li>Avoid eval() and dangerous DOM manipulation</li>
                </ul>
            </div>
        </div>
    );
};

export default ClientSideScriptingPage;

