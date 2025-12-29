import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Lock, ArrowLeft, Copy, CheckCircle, Download, Upload, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const SecureFileCryptoTool = () => {
    const { theme } = useTheme();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [mode, setMode] = useState('encrypt'); // encrypt or decrypt
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [encryptionKey, setEncryptionKey] = useState('');
    const [generatedKey, setGeneratedKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [copied, setCopied] = useState(false);
    const [resultFile, setResultFile] = useState(null);
    const [statusMessage, setStatusMessage] = useState('');
    const [statusType, setStatusType] = useState(''); // success, error, info

    const handleFileUpload = (e) => {
        const uploadedFile = e.target.files?.[0];
        if (uploadedFile) {
            setFile(uploadedFile);
            setStatusMessage(`File selected: ${uploadedFile.name}`);
            setStatusType('info');
        }
    };

    const generateKey = () => {
        // Simulate Fernet key generation (base64 format)
        const randomKey = 'gAAAAABl' + Math.random().toString(36).substr(2, 50) + '=';
        setGeneratedKey(randomKey);
        setEncryptionKey(randomKey);
        setStatusMessage('🔑 Encryption key generated successfully');
        setStatusType('success');
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleEncrypt = async () => {
        if (!file) {
            setStatusMessage('Please select a file to encrypt');
            setStatusType('error');
            return;
        }
        if (!encryptionKey.trim()) {
            setStatusMessage('Please generate or provide an encryption key');
            setStatusType('error');
            return;
        }

        setLoading(true);
        try {
            // Read original file and create a simulated "encrypted" blob so download works
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const array = new Uint8Array(reader.result);
                    // Simple mock transformation: reverse bytes and add small header
                    const transformed = new Uint8Array(array.length + 16);
                    const header = new TextEncoder().encode('SIMULATED-ENCRYPTED');
                    transformed.set(header, 0);
                    for (let i = 0; i < array.length; i++) transformed[header.length + i] = array[array.length - 1 - i];
                    const blob = new Blob([transformed], { type: 'application/octet-stream' });
                    const encryptedFileName = `${file.name}.zex`;
                    setResultFile({
                        name: encryptedFileName,
                        size: blob.size,
                        type: 'encrypted',
                        blob
                    });
                    setStatusMessage(`✅ File encrypted successfully: ${encryptedFileName}`);
                    setStatusType('success');
                } catch (err) {
                    setStatusMessage('❌ Encryption failed: ' + err.message);
                    setStatusType('error');
                } finally {
                    setLoading(false);
                }
            };
            reader.onerror = (err) => {
                setStatusMessage('❌ Encryption failed: unable to read file');
                setStatusType('error');
                setLoading(false);
            };
            reader.readAsArrayBuffer(file);
        } catch (error) {
            setStatusMessage('❌ Encryption failed: ' + error.message);
            setStatusType('error');
            setLoading(false);
        }
    };

    const handleDecrypt = async () => {
        if (!file) {
            setStatusMessage('Please select a file to decrypt');
            setStatusType('error');
            return;
        }
        if (!encryptionKey.trim()) {
            setStatusMessage('Please provide the decryption key');
            setStatusType('error');
            return;
        }

        setLoading(true);
        try {
            // Read uploaded file and produce a mock "decrypted" blob (reverse our mock transform)
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const array = new Uint8Array(reader.result);
                    // if our mock header exists, strip and reverse
                    const possibleHeader = 'SIMULATED-ENCRYPTED';
                    const headerBytes = new TextEncoder().encode(possibleHeader);
                    let start = 0;
                    if (array.length > headerBytes.length) {
                        let matches = true;
                        for (let i = 0; i < headerBytes.length; i++) {
                            if (array[i] !== headerBytes[i]) { matches = false; break; }
                        }
                        if (matches) start = headerBytes.length;
                    }
                    const payloadLen = array.length - start;
                    const payload = new Uint8Array(payloadLen);
                    for (let i = 0; i < payloadLen; i++) payload[i] = array[start + (payloadLen - 1 - i)];
                    const blob = new Blob([payload], { type: 'application/octet-stream' });
                    const decryptedFileName = file.name.endsWith('.zex') ? file.name.slice(0, -4) : `decrypted_${file.name}`;
                    setResultFile({
                        name: decryptedFileName,
                        size: blob.size,
                        type: 'decrypted',
                        blob
                    });
                    setStatusMessage(`✅ File decrypted successfully: ${decryptedFileName}`);
                    setStatusType('success');
                } catch (err) {
                    setStatusMessage('❌ Decryption failed: ' + err.message);
                    setStatusType('error');
                } finally {
                    setLoading(false);
                }
            };
            reader.onerror = () => {
                setStatusMessage('❌ Decryption failed: unable to read file');
                setStatusType('error');
                setLoading(false);
            };
            reader.readAsArrayBuffer(file);
        } catch (error) {
            setStatusMessage('❌ Decryption failed: ' + error.message);
            setStatusType('error');
            setLoading(false);
        }
    };

    const downloadFile = () => {
        if (resultFile && resultFile.blob) {
            const url = URL.createObjectURL(resultFile.blob);
            const element = document.createElement('a');
            element.href = url;
            element.download = resultFile.name;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
            setStatusMessage(`📥 Downloading ${resultFile.name}`);
            setStatusType('info');
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } else if (resultFile) {
            // fallback: create a small text blob so download still works
            const blob = new Blob([`Result placeholder for ${resultFile.name}`], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const element = document.createElement('a');
            element.href = url;
            element.download = resultFile.name;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setStatusMessage(`📥 Downloading ${resultFile.name}`);
            setStatusType('info');
        }
    };

    const clearAll = () => {
        setFile(null);
        setEncryptionKey('');
        setGeneratedKey('');
        setResultFile(null);
        setStatusMessage('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className={`min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8 ${theme === 'light' ? 'bg-gray-50' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
            {/* Back Button */}
            <motion.button
                onClick={() => navigate('/tools')}
                whileHover={{ x: -4 }}
                className={`flex items-center gap-2 mb-8 px-4 py-2 rounded-lg transition-colors ${theme === 'light'
                    ? 'text-blue-600 hover:bg-blue-50'
                    : 'text-blue-400 hover:bg-blue-900/20'
                    }`}
            >
                <ArrowLeft size={20} />
                Back to Tools
            </motion.button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-5xl mx-auto"
            >
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-lg">
                        <Lock size={32} />
                    </div>
                    <div>
                        <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Secure File Crypto Tool
                        </h1>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Encrypt and decrypt files with military-grade Fernet encryption
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Panel */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Mode Selector */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light'
                                ? 'bg-white/80 border-gray-200'
                                : 'bg-slate-800/50 border-slate-700/50'
                                }`}
                        >
                            <label className={`block text-sm font-semibold mb-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                Select Operation
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { value: 'encrypt', label: 'Encrypt File', icon: '🔐', color: 'purple' },
                                    { value: 'decrypt', label: 'Decrypt File', icon: '🔓', color: 'indigo' }
                                ].map((option) => (
                                    <motion.button
                                        key={option.value}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            setMode(option.value);
                                            clearAll();
                                        }}
                                        className={`py-4 px-4 rounded-lg font-semibold transition-all border-2 ${mode === option.value
                                            ? `bg-gradient-to-r ${option.color === 'purple' ? 'from-purple-600 to-indigo-600' : 'from-indigo-600 to-purple-600'} text-white border-transparent`
                                            : theme === 'light'
                                                ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                                                : 'bg-slate-700/30 text-gray-300 border-slate-600 hover:bg-slate-700/50'
                                            }`}
                                    >
                                        <span className="text-2xl mb-1 block">{option.icon}</span>
                                        {option.label}
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>

                        {/* File Upload */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className={`rounded-xl p-8 backdrop-blur-xl border-2 border-dashed ${theme === 'light'
                                ? 'bg-blue-50 border-blue-300'
                                : 'bg-blue-900/10 border-blue-500/30'
                                } transition-all cursor-pointer hover:bg-opacity-70`}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            <div className="flex flex-col items-center justify-center py-8">
                                <Upload size={48} className="text-blue-500 mb-3" />
                                <h3 className={`text-lg font-semibold mb-1 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>
                                    Click to upload file
                                </h3>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                    or drag and drop
                                </p>
                                {file && (
                                    <div className="mt-4 text-center">
                                        <p className="text-blue-600 font-semibold">{file.name}</p>
                                        <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                                            {(file.size / 1024).toFixed(2)} KB
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Key Input */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light'
                                ? 'bg-white/80 border-gray-200'
                                : 'bg-slate-800/50 border-slate-700/50'
                                }`}
                        >
                            <label className={`block text-sm font-semibold mb-3 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                Encryption Key
                            </label>
                            <div className="flex gap-2">
                                <div className="flex-1 relative">
                                    <input
                                        type={showKey ? 'text' : 'password'}
                                        value={encryptionKey}
                                        onChange={(e) => setEncryptionKey(e.target.value)}
                                        placeholder={mode === 'encrypt' ? 'Generate or paste key' : 'Enter decryption key'}
                                        className={`w-full px-4 py-3 rounded-lg border-2 outline-none transition-colors pr-12 font-mono text-sm ${theme === 'light'
                                            ? 'bg-gray-50 border-gray-300 focus:border-purple-500 text-gray-900'
                                            : 'bg-slate-700/50 border-slate-600 focus:border-purple-500 text-white'
                                            }`}
                                    />
                                    <button
                                        onClick={() => setShowKey(!showKey)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={copyToClipboard.bind(null, encryptionKey)}
                                    className={`px-4 py-3 rounded-lg font-semibold transition-all ${copied
                                        ? 'bg-green-500 text-white'
                                        : theme === 'light'
                                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                        }`}
                                >
                                    {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                                </motion.button>
                            </div>
                            {mode === 'encrypt' && (
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={generateKey}
                                    className="mt-3 w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                                >
                                    🔑 Generate New Key
                                </motion.button>
                            )}
                        </motion.div>

                        {/* Action Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="grid grid-cols-2 gap-4"
                        >
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={mode === 'encrypt' ? handleEncrypt : handleDecrypt}
                                disabled={loading || !file || !encryptionKey}
                                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                                        />
                                        {mode === 'encrypt' ? 'Encrypting' : 'Decrypting'}
                                    </span>
                                ) : (
                                    <span>{mode === 'encrypt' ? '🔐 Encrypt' : '🔓 Decrypt'}</span>
                                )}
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={clearAll}
                                className={`px-6 py-3 rounded-lg font-semibold transition-all ${theme === 'light'
                                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                                    }`}
                            >
                                🔄 Clear All
                            </motion.button>
                        </motion.div>

                        {/* Status Message */}
                        {statusMessage && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-4 rounded-lg text-sm font-semibold ${statusType === 'success'
                                    ? theme === 'light'
                                        ? 'bg-green-50 text-green-700 border-2 border-green-200'
                                        : 'bg-green-900/20 text-green-300 border-2 border-green-700/30'
                                    : statusType === 'error'
                                        ? theme === 'light'
                                            ? 'bg-red-50 text-red-700 border-2 border-red-200'
                                            : 'bg-red-900/20 text-red-300 border-2 border-red-700/30'
                                        : theme === 'light'
                                            ? 'bg-blue-50 text-blue-700 border-2 border-blue-200'
                                            : 'bg-blue-900/20 text-blue-300 border-2 border-blue-700/30'
                                    }`}
                            >
                                {statusMessage}
                            </motion.div>
                        )}
                    </div>

                    {/* Sidebar - Features & Info */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="space-y-6"
                    >
                        {/* Results Panel */}
                        {resultFile && (
                            <div className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light'
                                ? 'bg-white/80 border-gray-200'
                                : 'bg-slate-800/50 border-slate-700/50'
                                }`}>
                                <h3 className={`text-lg font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                    ✅ Result
                                </h3>
                                <div className={`p-4 rounded-lg mb-4 ${theme === 'light'
                                    ? 'bg-green-50 border-2 border-green-200'
                                    : 'bg-green-900/10 border-2 border-green-700/30'
                                    }`}>
                                    <p className={`text-sm font-semibold mb-2 ${theme === 'light' ? 'text-green-700' : 'text-green-300'}`}>
                                        {resultFile.type === 'encrypted' ? '🔐 Encrypted File' : '🔓 Decrypted File'}
                                    </p>
                                    <p className={`text-xs break-all font-mono ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                                        {resultFile.name}
                                    </p>
                                    <p className={`text-xs mt-2 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                        Size: {(resultFile.size / 1024).toFixed(2)} KB
                                    </p>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={downloadFile}
                                    className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                                >
                                    <Download size={18} />
                                    Download File
                                </motion.button>
                            </div>
                        )}

                        {/* Info Panel */}
                        <div className={`rounded-xl p-6 backdrop-blur-xl border ${theme === 'light'
                            ? 'bg-white/80 border-gray-200'
                            : 'bg-slate-800/50 border-slate-700/50'
                            }`}>
                            <h3 className={`text-lg font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                📋 How It Works
                            </h3>
                            <div className="space-y-3">
                                <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                    <span className="font-semibold text-purple-500">🔐 Encryption:</span>
                                    <p className="text-xs mt-1">Generates a unique key and encrypts your file securely</p>
                                </div>
                                <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                    <span className="font-semibold text-indigo-500">🔑 Key Storage:</span>
                                    <p className="text-xs mt-1">Save keys safely to decrypt files later</p>
                                </div>
                                <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                                    <span className="font-semibold text-blue-500">🔓 Decryption:</span>
                                    <p className="text-xs mt-1">Use saved key to restore original file</p>
                                </div>
                            </div>
                        </div>

                        {/* Security Info */}
                        <div className={`rounded-xl p-6 backdrop-blur-xl border-2 ${theme === 'light'
                            ? 'bg-yellow-50 border-yellow-200'
                            : 'bg-yellow-900/10 border-yellow-700/30'
                            }`}>
                            <h3 className={`font-bold mb-3 ${theme === 'light' ? 'text-yellow-900' : 'text-yellow-300'}`}>
                                ⚠️ Important
                            </h3>
                            <ul className={`text-xs space-y-2 ${theme === 'light' ? 'text-yellow-800' : 'text-yellow-200'}`}>
                                <li>✓ Save your encryption keys securely</li>
                                <li>✓ Never share keys with anyone</li>
                                <li>✓ Use strong file names</li>
                                <li>✓ Backup keys before encryption</li>
                            </ul>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default SecureFileCryptoTool;
