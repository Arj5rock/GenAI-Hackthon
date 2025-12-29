import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Globe, Shield, Play, Terminal, Search, AlertTriangle,
    ChevronRight, ChevronLeft, RefreshCw, X, FileJson,
    Code, Server, Layers, Command, Lock, Activity
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationsContext';
import GradientButton from '../../components/GradientButton';

const WebInterceptor = () => {
    const { theme } = useTheme();
    const { addNotification } = useNotifications();
    const [targetUrl, setTargetUrl] = useState('');
    const [isLaunched, setIsLaunched] = useState(false);
    const [activeTab, setActiveTab] = useState('analysis'); // request, response, analysis
    const [mode, setMode] = useState('single'); // single, browser, crawler, katana
    const [logs, setLogs] = useState([]);
    const [isScanning, setIsScanning] = useState(false);

    // Mock XSS Vulnerability Data
    const vulnerabilityData = {
        name: 'Cross-Site Scripting (XSS)',
        severity: 'Medium',
        status: 'Confirmed',
        method: 'GET',
        endpoint: '/level1/frame1',
        authRequired: 'No',
        affectedParams: ['query'],
        description: "The application is vulnerable to Cross-Site Scripting (XSS) due to improper handling of user-controlled input in the 'query' parameter.",
        reproSteps: [
            "1. Send a GET request with a payload containing a script tag: `GET /level1/frame1?query=%3Cscript%3Ealert(%27xss%27)%3C/script%3E HTTP/1.1`",
            "2. Observe the response and see that the injected script is executed in the browser of the victim"
        ],
        poc: "<script>alert('xss')</script>"
    };

    const handleLaunch = () => {
        if (!targetUrl) return;
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            setIsLaunched(true);
            addNotification({
                type: 'info',
                title: 'Interceptor Launched',
                message: `Target ${targetUrl} initialized in ${mode} mode.`
            });
        }, 1500);
    };

    const modes = [
        { id: 'single', name: 'Single', icon: Globe, desc: 'Visits URL once in headless mode to capture initial requests.' },
        { id: 'browser', name: 'Browser', icon: Globe, desc: 'Opens a controlled browser instance for manual interaction.' },
        { id: 'crawler', name: 'Crawler', icon: Layers, desc: 'Crawls key paths to build a site map.' },
        { id: 'katana', name: 'Katana', icon: Command, desc: 'Advanced automated crawling and scanning.' }
    ];

    return (
        <div className={`min-h-screen pt-24 pb-12 px-4 ${theme === 'light' ? 'bg-gray-50' : 'bg-[#000000]'}`}>
            <div className="max-w-7xl mx-auto">
                <AnimatePresence mode="wait">
                    {!isLaunched ? (
                        <motion.div
                            key="init"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={`max-w-2xl mx-auto p-8 rounded-2xl border ${theme === 'light'
                                ? 'bg-white border-gray-200 shadow-xl'
                                : 'bg-[#1a1b1e] border-gray-800 shadow-2xl'}`}
                        >
                            <div className="flex items-center gap-3 mb-8 border-b border-gray-700 pb-4">
                                <div className="p-3 rounded-lg bg-blue-500/10 text-blue-500">
                                    <Activity size={24} />
                                </div>
                                <h2 className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                    Initialize Target
                                </h2>
                                <span className="ml-auto text-xs px-2 py-1 rounded bg-gray-800 text-gray-400">STATUS: STANDBY</span>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Target URL</label>
                                    <input
                                        type="text"
                                        value={targetUrl}
                                        onChange={(e) => setTargetUrl(e.target.value)}
                                        placeholder="https://example.com/api/v1/user?id=1"
                                        className={`w-full p-4 rounded-lg font-mono text-sm border focus:ring-2 focus:ring-blue-500 outline-none transition-all ${theme === 'light'
                                            ? 'bg-gray-50 border-gray-200 text-gray-900'
                                            : 'bg-[#0d0e10] border-gray-800 text-gray-300'}`}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Operation Mode</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        {modes.map(m => (
                                            <div
                                                key={m.id}
                                                onClick={() => setMode(m.id)}
                                                className={`cursor-pointer p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${mode === m.id
                                                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                                                    : 'border-gray-800 bg-[#0d0e10] text-gray-500 hover:border-gray-700'}`}
                                            >
                                                <m.icon size={20} />
                                                <span className="font-bold text-sm tracking-wide">{m.name.toUpperCase()}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="mt-4 text-xs text-gray-500 bg-gray-900/50 p-3 rounded border border-gray-800">
                                        {modes.find(m => m.id === mode)?.desc}
                                    </p>
                                </div>

                                <GradientButton
                                    onClick={handleLaunch}
                                    disabled={!targetUrl || isScanning}
                                    className="w-full py-4 text-lg font-bold tracking-widest mt-4"
                                >
                                    {isScanning ? (
                                        <span className="flex items-center gap-2 animate-pulse">
                                            <RefreshCw className="animate-spin" size={20} /> INITIALIZING...
                                        </span>
                                    ) : (
                                        'LAUNCH INTERCEPTOR'
                                    )}
                                </GradientButton>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="dashboard"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="h-[80vh] flex flex-col"
                        >
                            {/* Top Bar */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <h1 className={`text-2xl font-black ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                        Web Interceptor
                                    </h1>
                                    <span className="px-3 py-1 rounded bg-blue-500/10 text-blue-400 text-xs font-mono border border-blue-500/20">
                                        {targetUrl}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    {['Request', 'Response', 'Analysis'].map(tab => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab.toLowerCase())}
                                            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === tab.toLowerCase()
                                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                                : theme === 'light' ? 'bg-white text-gray-600 hover:bg-gray-50' : 'bg-[#1a1b1e] text-gray-400 hover:bg-[#25262b]'}`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                    <button onClick={() => setIsLaunched(false)} className="p-2 ml-4 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20">
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Main Content Area */}
                            <div className={`flex-1 rounded-2xl overflow-hidden border ${theme === 'light' ? 'bg-white border-gray-200' : 'bg-[#0d0e10] border-gray-800'}`}>

                                {activeTab === 'analysis' && (
                                    <div className="h-full flex flex-col">
                                        {/* Toolbar */}
                                        <div className={`p-4 border-b flex items-center gap-4 ${theme === 'light' ? 'border-gray-200' : 'border-gray-800'}`}>
                                            <div className="relative flex-1 max-w-md">
                                                <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                                                <input
                                                    type="text"
                                                    placeholder="Search findings..."
                                                    className={`w-full pl-10 pr-4 py-2 rounded-lg text-sm border focus:ring-1 focus:ring-blue-500 outline-none ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-[#1a1b1e] border-gray-800 text-gray-300'}`}
                                                />
                                            </div>
                                            <div className="flex gap-2 ml-auto">
                                                <button className="px-3 py-2 rounded bg-gray-800 text-gray-300 text-xs font-bold border border-gray-700">Filter</button>
                                                <button className="px-3 py-2 rounded bg-gray-800 text-gray-300 text-xs font-bold border border-gray-700">Export</button>
                                            </div>
                                        </div>

                                        {/* Alert Banner */}
                                        <div className="bg-red-500/10 border-b border-red-500/20 p-3 flex items-center justify-center gap-2 text-red-500 font-bold text-sm tracking-widest">
                                            <AlertTriangle size={16} /> VULNERABILITIES DETECTED
                                        </div>

                                        {/* Content Grid */}
                                        <div className="flex-1 p-6 overflow-auto">
                                            {/* Auth/Role Status */}
                                            <div className="grid grid-cols-3 gap-4 mb-8">
                                                {['AUTHENTICATED: NO', 'ROLE: unauthenticated', 'APP TYPE: web'].map((item, i) => (
                                                    <div key={i} className={`p-4 rounded-xl border text-center font-mono text-sm font-bold uppercase ${theme === 'light' ? 'bg-gray-50 border-gray-200 text-gray-700' : 'bg-[#1a1b1e] border-gray-800 text-blue-400'}`}>
                                                        {item}
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Vulnerability Card */}
                                            <div className={`rounded-xl border overflow-hidden ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-[#1a1b1e] border-gray-800'}`}>
                                                <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <AlertTriangle className="text-orange-500" size={20} />
                                                        <h3 className={`text-lg font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{vulnerabilityData.name}</h3>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="px-2 py-1 rounded text-xs font-bold bg-orange-500/20 text-orange-500 border border-orange-500/30">CONFIRMED</span>
                                                        <span className="px-2 py-1 rounded text-xs font-bold bg-yellow-500/20 text-yellow-500 border border-yellow-500/30">{vulnerabilityData.severity.toUpperCase()}</span>
                                                    </div>
                                                </div>

                                                <div className="p-6 space-y-6">
                                                    {/* Table */}
                                                    <div className={`rounded-lg overflow-hidden border ${theme === 'light' ? 'border-gray-200' : 'border-gray-800'}`}>
                                                        <table className="w-full text-sm text-left">
                                                            <thead className={`${theme === 'light' ? 'bg-gray-100 text-gray-600' : 'bg-[#0d0e10] text-gray-400'}`}>
                                                                <tr>
                                                                    <th className="p-3 font-semibold">METHOD</th>
                                                                    <th className="p-3 font-semibold">ENDPOINT</th>
                                                                    <th className="p-3 font-semibold">AUTH REQUIRED</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className={`${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                                                                <tr className="border-t border-gray-800/50">
                                                                    <td className="p-3 text-green-500 font-bold">{vulnerabilityData.method}</td>
                                                                    <td className="p-3 font-mono">{vulnerabilityData.endpoint}</td>
                                                                    <td className="p-3 font-bold">{vulnerabilityData.authRequired}</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>

                                                    {/* Params */}
                                                    <div>
                                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Affected Parameters</h4>
                                                        <div className="flex gap-2">
                                                            {vulnerabilityData.affectedParams.map(p => (
                                                                <span key={p} className="px-3 py-1 rounded bg-blue-600 text-white text-xs font-mono">{p}</span>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Desc */}
                                                    <div>
                                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Technical Description</h4>
                                                        <p className={`text-sm leading-relaxed ${theme === 'light' ? 'text-gray-700' : 'text-gray-400'}`}>
                                                            {vulnerabilityData.description}
                                                        </p>
                                                    </div>

                                                    {/* Steps */}
                                                    <div>
                                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Reproduction Steps</h4>
                                                        <div className={`p-4 rounded-lg font-mono text-xs overflow-x-auto ${theme === 'light' ? 'bg-gray-100 text-gray-800' : 'bg-[#0d0e10] text-gray-400 border border-gray-800'}`}>
                                                            {vulnerabilityData.reproSteps.map((step, i) => (
                                                                <div key={i} className="mb-2">{step}</div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* POC */}
                                                    <div>
                                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Proof of Concept (Browser)</h4>
                                                        <div className="bg-black p-4 rounded-lg border border-red-900/30 block font-mono text-xs text-red-400 break-all">
                                                            {vulnerabilityData.poc}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'request' && (
                                    <div className="h-full bg-[#0d0e10] p-4 font-mono text-sm overflow-auto text-gray-300">
                                        <div className="text-green-500 mb-2 font-bold">GET {vulnerabilityData.endpoint}?query=%3Cscript%3Ealert(%27xss%27)%3C/script%3E HTTP/1.1</div>
                                        <div className="text-blue-400">Host: {new URL(targetUrl || 'http://localhost').host}</div>
                                        <div className="text-purple-400">User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...</div>
                                        <div className="text-yellow-400">Accept: text/html,application/xhtml+xml,application/xml;q=0.9...</div>
                                        <div className="text-gray-500">Connection: keep-alive</div>
                                        <div className="text-gray-500">Upgrade-Insecure-Requests: 1</div>
                                        <div className="mt-4 border-l-2 border-green-500 pl-4 text-gray-400 italic">
                                            # Payload injected into query parameter
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'response' && (
                                    <div className="h-full bg-[#0d0e10] p-4 font-mono text-sm overflow-auto text-gray-300 flex items-center justify-center flex-col gap-4">
                                        <Server size={48} className="text-gray-700" />
                                        <p className="text-gray-500">Response Capture Mode</p>
                                        <div className="p-4 border border-gray-800 rounded bg-[#1a1b1e] w-full max-w-lg">
                                            <div className="text-green-500 font-bold mb-2">HTTP/1.1 200 OK</div>
                                            <div className="text-gray-400">Date: {new Date().toUTCString()}</div>
                                            <div className="text-gray-400">Content-Type: text/html; charset=utf-8</div>
                                            <div className="text-gray-400">Server: Apache/2.4.41 (Ubuntu)</div>
                                            <div className="text-gray-400">Content-Length: 1452</div>
                                            <div className="mt-4 text-white opacity-50">
                                                &lt;!DOCTYPE html&gt;... (truncated)
                                            </div>
                                        </div>
                                    </div>
                                )}

                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default WebInterceptor;
