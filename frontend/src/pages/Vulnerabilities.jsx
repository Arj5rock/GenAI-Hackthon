import React, { useRef } from 'react';
import { Bug, Database, Lock, EyeOff, Code, User, Settings, Server, Shield, BarChart, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const TiltCard = ({ children, to, className }) => {
    const ref = useRef(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

    const handleMouseMove = (e) => {
        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateY,
                rotateX,
                transformStyle: "preserve-3d",
            }}
            className="relative h-full w-full"
        >
            <Link
                to={to}
                className={className}
                style={{
                    transform: "translateZ(75px)",
                    transformStyle: "preserve-3d",
                }}
            >
                {children}
            </Link>
        </motion.div>
    );
};

const Vulnerabilities = () => {
    const { theme } = useTheme();

    const owaspTop10Links = [
        { name: 'Cross-Site Scripting (XSS)', path: '/website/vulnerabilities/xss', icon: <Bug size={40} /> },
        { name: 'SQL Injection', path: '/website/vulnerabilities/sqli', icon: <Database size={40} /> },
        { name: 'Broken Authentication', path: '/website/vulnerabilities/broken-auth', icon: <Lock size={40} /> },
        { name: 'Sensitive Data Exposure', path: '/website/vulnerabilities/sensitive-data-exposure', icon: <EyeOff size={40} /> },
        { name: 'XML External Entities (XXE)', path: '/website/vulnerabilities/xxe', icon: <Code size={40} /> },
        { name: 'Broken Access Control', path: '/website/vulnerabilities/broken-access-control', icon: <User size={40} /> },
        { name: 'Security Misconfiguration', path: '/website/vulnerabilities/security-misconfiguration', icon: <Settings size={40} /> },
        { name: 'Insecure Deserialization', path: '/website/vulnerabilities/insecure-deserialization', icon: <Server size={40} /> },
        { name: 'Using Components with Known Vulnerabilities', path: '/website/vulnerabilities/known-vulnerabilities', icon: <Shield size={40} /> },
        { name: 'Insufficient Logging & Monitoring', path: '/website/vulnerabilities/logging-monitoring', icon: <BarChart size={40} /> },
        { name: 'Client-Side Scripting', path: '/website/vulnerabilities/client-side-scripting', icon: <Monitor size={40} /> },
    ];

    return (
        <div className="relative min-h-screen py-12 px-4 overflow-hidden perspective-1000">
            {/* Dynamic Background Particles */}
            <div className="absolute inset-0 pointer-events-none z-0">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className={`absolute rounded-full ${theme === 'light' ? 'bg-blue-500/10' : 'bg-blue-500/20'}`}
                        initial={{
                            x: Math.random() * window.innerWidth,
                            y: Math.random() * window.innerHeight,
                            scale: Math.random() * 0.5 + 0.5,
                        }}
                        animate={{
                            y: [null, Math.random() * -100],
                            x: [null, (Math.random() - 0.5) * 50],
                        }}
                        transition={{
                            duration: Math.random() * 10 + 10,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        style={{
                            width: Math.random() * 100 + 50,
                            height: Math.random() * 100 + 50,
                        }}
                    />
                ))}
            </div>

            <div className="relative z-10 text-center mb-16">
                <motion.h2
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, type: "spring" }}
                    className={`text-5xl font-extrabold mb-6 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}
                >
                    Interactive Security Labs
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className={`text-xl max-w-3xl mx-auto leading-relaxed ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}
                >
                    Dive into our 3D-enhanced simulation environment. Select a module to begin your training.
                </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-7xl mx-auto relative z-10">
                {owaspTop10Links.map((vuln, index) => (
                    <motion.div
                        key={vuln.name}
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        className="h-64" // Fixed height for card container
                    >
                        <TiltCard
                            to={vuln.path}
                            className={`h-full w-full p-8 rounded-2xl shadow-xl border backdrop-blur-md flex flex-col items-center justify-center transition-colors duration-300 ${theme === 'light'
                                ? 'bg-white/60 border-gray-200 hover:border-blue-400 hover:bg-white/80'
                                : 'bg-white/5 border-white/10 hover:border-blue-500/50 hover:bg-white/10'
                                }`}
                        >
                            <div
                                className={`mb-6 p-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 ${theme === 'light' ? 'text-blue-600' : 'text-blue-400'}`}
                                style={{ transform: "translateZ(50px)" }}
                            >
                                {vuln.icon}
                            </div>
                            <span
                                className={`text-2xl font-bold text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}
                                style={{ transform: "translateZ(30px)" }}
                            >
                                {vuln.name}
                            </span>
                        </TiltCard>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Vulnerabilities;
