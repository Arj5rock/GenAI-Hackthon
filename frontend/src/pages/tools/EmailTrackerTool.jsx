import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Copy, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

function parseHeaders(emlText) {
    const lines = emlText.split(/\r?\n/);
    const headers = {};
    let i = 0;
    // collect header block until first blank line
    while (i < lines.length && lines[i].trim() !== '') {
        const line = lines[i];
        if (/^\s/.test(line) && Object.keys(headers).length) {
            // continuation of previous header
            const last = Object.keys(headers).slice(-1)[0];
            headers[last] += '\n' + line.trim();
        } else {
            const m = line.match(/^([^:]+):\s*(.*)$/);
            if (m) headers[m[1]] = m[2];
        }
        i++;
    }
    // Also capture all Received headers (may appear multiple times)
    const received = (emlText.match(/^Received:.*$/gim) || []).map(r => r.replace(/^Received:\s*/i, '').trim());
    return { headers, received, body: emlText.slice(i) };
}

function extractIPsFromReceived(receivedLines) {
    const ips = new Set();
    const ipRegex = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
    receivedLines.forEach(line => {
        const matches = line.match(ipRegex);
        if (matches) matches.forEach(ip => ips.add(ip));
    });
    return Array.from(ips);
}

function extractImageURLs(html) {
    try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const imgs = Array.from(doc.querySelectorAll('img')).map(img => img.src).filter(Boolean);
        return imgs;
    } catch (e) {
        return [];
    }
}

const EmailTrackerTool = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [emlText, setEmlText] = useState('');
    const [analysis, setAnalysis] = useState(null);
    const [copied, setCopied] = useState(false);

    const handleUpload = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
            const text = String(reader.result || '');
            setEmlText(text);
            const parsed = parseHeaders(text);
            const ips = extractIPsFromReceived(parsed.received);
            // try to extract images from body (if HTML part present)
            const imgs = extractImageURLs(parsed.body);
            setAnalysis({ parsed, ips, imgs });
        };
        reader.readAsText(f);
    };

    const analyzeManual = () => {
        if (!emlText.trim()) return;
        const parsed = parseHeaders(emlText);
        const ips = extractIPsFromReceived(parsed.received);
        const imgs = extractImageURLs(parsed.body);
        setAnalysis({ parsed, ips, imgs });
    };

    const copyHeaders = () => {
        if (!analysis) return;
        navigator.clipboard.writeText(JSON.stringify(analysis.parsed.headers, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8 ${theme === 'light' ? 'bg-gray-50' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
            <motion.button onClick={() => navigate('/tools')} whileHover={{ x: -4 }} className={`flex items-center gap-2 mb-8 px-4 py-2 rounded-lg transition-colors ${theme === 'light' ? 'text-blue-600 hover:bg-blue-50' : 'text-blue-400 hover:bg-blue-900/20'}`}>
                <ArrowLeft size={18} /> Back to Tools
            </motion.button>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <div className={`p-4 rounded-xl text-white shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600`}><FileText size={32} /></div>
                    <div>
                        <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Email Tracker / EML Analyzer</h1>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Upload a raw .eml file to extract Received routes, sender IPs, DKIM/SPF/ARC headers, dates, and embedded tracking pixels.</p>
                    </div>
                </div>

                <div className={`rounded-xl p-6 mb-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
                    <label className={`block text-sm font-semibold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>Upload .eml File</label>
                    <div className="flex gap-3 items-center mb-4">
                        <input type="file" accept=".eml,text/*" onChange={handleUpload} className="flex-1" />
                    </div>
                    <div className="flex gap-3 items-center">
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={analyzeManual} className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold">Analyze</motion.button>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={copyHeaders} className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all ${copied ? 'bg-green-500 text-white' : theme === 'light' ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'}`}>{copied ? <><CheckCircle size={16} /> Copied</> : <><Copy size={16} /> Copy Headers</>}</motion.button>
                    </div>
                    <div className={`mt-4 text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>💡 Tip: you can also paste raw EML text into the editor below and click Analyze.</div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
                        <label className={`font-semibold mb-3 block ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>Raw EML Content</label>
                        <textarea value={emlText} onChange={(e) => setEmlText(e.target.value)} rows={24} className={`w-full p-3 rounded-lg font-mono text-xs resize-none outline-none border-2 transition-colors ${theme === 'light' ? 'bg-gray-50 border-gray-300 focus:border-emerald-500 text-gray-900' : 'bg-slate-700/50 border-slate-600 focus:border-emerald-500 text-white'}`} />
                    </motion.div>

                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-slate-800/50 border-slate-700/50'}`}>
                        <label className={`font-semibold mb-3 block ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>Analysis Results</label>
                        {!analysis && <div className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>No analysis yet. Upload or paste an EML and click Analyze.</div>}
                        {analysis && (
                            <div className={`text-sm space-y-4 max-h-96 overflow-y-auto ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">📧 From</div>
                                    <div className="font-mono text-xs break-words">{analysis.parsed.headers['From'] || '—'}</div>
                                </div>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">📅 Date</div>
                                    <div className="font-mono text-xs">{analysis.parsed.headers['Date'] || '—'}</div>
                                </div>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">🆔 Message-ID</div>
                                    <div className="font-mono text-xs break-words">{analysis.parsed.headers['Message-ID'] || '—'}</div>
                                </div>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">🔐 Authentication (DKIM/SPF/ARC)</div>
                                    <div className="font-mono text-xs break-words">{analysis.parsed.headers['DKIM-Signature'] ? '✓ DKIM: present' : '✗ DKIM: none'} | {analysis.parsed.headers['Authentication-Results'] || analysis.parsed.headers['ARC-Authentication-Results'] ? '✓ Auth Results: present' : '✗ No auth results'}</div>
                                </div>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">🔀 Received Path ({analysis.parsed.received.length} hops)</div>
                                    <div className="text-xs font-mono space-y-1 max-h-24 overflow-auto bg-gray-900/20 p-2 rounded">
                                        {analysis.parsed.received.length === 0 && <div>—</div>}
                                        {analysis.parsed.received.map((r, i) => <div key={i} className="break-words">{i + 1}. {r.substring(0, 80)}...</div>)}
                                    </div>
                                </div>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">🌐 Discovered IPs</div>
                                    <div className="text-xs space-y-1">
                                        {analysis.ips.length === 0 && <div>—</div>}
                                        {analysis.ips.map((ip, i) => (
                                            <div key={i} className="flex items-center justify-between gap-2 bg-gray-900/20 p-1 rounded">
                                                <span className="font-mono">{ip}</span>
                                                <a className="text-blue-500 underline text-xs" href={`https://ipinfo.io/${ip}`} target="_blank" rel="noreferrer">lookup</a>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">📸 Embedded Images/Pixels</div>
                                    <div className="text-xs space-y-1">
                                        {analysis.imgs.length === 0 && <div>—</div>}
                                        {analysis.imgs.map((u, i) => <div key={i} className="break-words font-mono text-xs"><a className="text-blue-500 underline" href={u} target="_blank" rel="noreferrer">{u.substring(0, 60)}...</a></div>)}
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default EmailTrackerTool;
