import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Shield, Terminal, Lock, Cpu, Activity, ChevronRight, Server, Globe, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import NavLink from '../components/NavLink';
import api from '../utils/api';
import animeHackerGirl from '../assets/anime_hacker_girl.png';
import animeTechBoy from '../assets/anime_tech_boy.png';

const FeatureCard = ({ icon, title, description, delay, color }) => {
    const { theme } = useTheme();
    // Map color name to actual tailored classes if needed, or use inline styles for dynamic colors
    const colorClasses = {
        'blue': 'text-google-blue bg-google-blue/10 group-hover:bg-google-blue/20',
        'red': 'text-google-red bg-google-red/10 group-hover:bg-google-red/20',
        'yellow': 'text-google-yellow bg-google-yellow/10 group-hover:bg-google-yellow/20',
        'green': 'text-google-green bg-google-green/10 group-hover:bg-google-green/20',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay }}
            className={`p-6 rounded-2xl border transition-all duration-300 group ${theme === 'light'
                ? 'bg-white border-gray-100 hover:shadow-lg hover:border-google-blue/30'
                : 'bg-[#202124] border-gray-800 hover:border-google-blue/30'
                }`}
        >
            <div className={`mb-4 p-3 rounded-xl w-fit transition-transform duration-300 group-hover:scale-110 ${colorClasses[color] || colorClasses['blue']}`}>
                {icon}
            </div>
            <h3 className={`text-xl font-bold mb-2 ${theme === 'light' ? 'text-gray-800' : 'text-gray-100'}`}>
                {title}
            </h3>
            <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                {description}
            </p>
        </motion.div>
    );
};

const StatCard = ({ label, value, icon }) => {
    const { theme } = useTheme();
    return (
        <div className={`flex items-center gap-4 p-4 rounded-xl border ${theme === 'light' ? 'bg-white border-gray-100 shadow-sm' : 'bg-[#202124] border-gray-800'
            }`}>
            <div className="p-3 rounded-lg bg-google-blue/10 text-google-blue">
                {icon}
            </div>
            <div>
                <p className={`text-sm font-medium ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>{label}</p>
                <p className={`text-2xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>{value}</p>
            </div>
        </div>
    )
}

const Home = () => {
    const { theme } = useTheme();
    const { isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const { scrollY } = useScroll();
    const y1 = useTransform(scrollY, [0, 500], [0, 200]);
    const y2 = useTransform(scrollY, [0, 500], [0, -150]);
    const rotate = useTransform(scrollY, [0, 500], [0, 10]);

    const [labStatus, setLabStatus] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await api.get('/vulnerabilities/states').catch(() => ({
                    data: {
                        'CrossSiteScriptingXSS': false,
                        'Injection': false,
                        'BrokenAuthentication': false
                    }
                }));
                // Only update if mounted (conceptually, though React handles basic cleanup if we return the interval clear)
                setLabStatus(res.data || {});
            } catch (e) {
                console.error("Failed to fetch lab status");
            } finally {
                setLoading(false);
            }
        };

        fetchStatus();
        const interval = setInterval(fetchStatus, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const activeLabsCount = Object.values(labStatus).filter(Boolean).length;

    return (
        <div className="relative w-full overflow-hidden">
            {/* Hero Section */}
            <section className={`relative min-h-screen flex items-center justify-center pt-20 px-4 ${theme === 'light' ? 'bg-white' : 'bg-[#202124]'}`}>
                {/* Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <motion.div
                        style={{ y: y1, rotate }}
                        className="absolute top-[10%] left-[5%] w-64 h-64 rounded-full bg-google-blue/5 blur-[80px]"
                    />
                    <motion.div
                        style={{ y: y2 }}
                        className="absolute bottom-[10%] right-[5%] w-96 h-96 rounded-full bg-google-red/5 blur-[100px]"
                    />
                </div>

                <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="relative z-20"
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-google-blue/10 text-google-blue text-sm font-medium mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-google-blue"></span>
                            </span>
                            v2.0 Now Available
                        </div>
                        <h1 className={`text-5xl md:text-7xl font-bold mb-6 leading-tight ${theme === 'light' ? 'text-gray-800' : 'text-white'}`}>
                            Master the Art of <br />
                            <span>
                                <span className="text-google-blue">Web</span> <span className="text-google-red">Security</span>
                            </span>
                        </h1>
                        <p className={`text-xl mb-8 leading-relaxed max-w-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                            An advanced, interactive pentesting laboratory designed for modern security professionals. Practice real-world vulnerabilities in a safe, controlled environment.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <NavLink to="/website/vulnerabilities" text="Start Hacking" icon={<Terminal size={20} />} />
                            <NavLink to="/about" text="Learn More" icon={<ChevronRight size={20} />} />
                        </div>

                        <div className="mt-12 grid grid-cols-2 gap-4 max-w-md">
                            <StatCard label="Active Labs" value={activeLabsCount} icon={<Activity size={20} />} />
                            <StatCard label="Total Modules" value="10+" icon={<Database size={20} />} />
                        </div>
                    </motion.div>

                    {/* Anime & 3D Visual Element */}
                    <div className="relative h-[600px] flex items-center justify-center perspective-1000">
                        {/* Anime Character - Hacker Girl (Left/Behind) */}
                        <motion.img
                            src={animeHackerGirl}
                            alt="Cyberpunk Hacker Girl"
                            initial={{ opacity: 0, x: -100 }}
                            animate={{ opacity: 1, x: 0, y: [0, -20, 0] }}
                            transition={{
                                opacity: { duration: 1 },
                                x: { duration: 1 },
                                y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                            }}
                            className="absolute left-[-50px] bottom-0 h-[500px] object-contain z-10 hidden lg:block drop-shadow-2xl"
                        />

                        {/* Anime Character - Tech Boy (Right/Front) */}
                        <motion.img
                            src={animeTechBoy}
                            alt="Tech Genius Boy"
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0, y: [0, -15, 0] }}
                            transition={{
                                opacity: { duration: 1, delay: 0.2 },
                                x: { duration: 1, delay: 0.2 },
                                y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }
                            }}
                            className="absolute right-[-50px] bottom-10 h-[450px] object-contain z-30 hidden lg:block drop-shadow-2xl"
                        />
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className={`py-24 px-4 ${theme === 'light' ? 'bg-google-gray' : 'bg-[#171717]'}`}>
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className={`text-4xl font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                            Enterprise-Grade Security Labs
                        </h2>
                        <p className={`text-xl max-w-2xl mx-auto ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Explore a comprehensive suite of vulnerability modules designed to test and improve your security posture.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<Shield />}
                            title="Vulnerability Labs"
                            description="Hands-on labs for OWASP Top 10 vulnerabilities including XSS, SQLi, and more."
                            delay={0.1}
                            color="blue"
                        />
                        <FeatureCard
                            icon={<Lock />}
                            title="Secure Authentication"
                            description="Test and verify authentication mechanisms with JWT handling and role-based access control."
                            delay={0.2}
                            color="red"
                        />
                        <FeatureCard
                            icon={<Activity />}
                            title="Real-time Monitoring"
                            description="Admin dashboard with live tracking of login attempts, user activity, and system health."
                            delay={0.3}
                            color="yellow"
                        />
                        <FeatureCard
                            icon={<Terminal />}
                            title="Interactive Console"
                            description="Execute commands and payloads in a simulated environment to understand attack vectors."
                            delay={0.4}
                            color="green"
                        />
                        <FeatureCard
                            icon={<Globe />}
                            title="Modern Web Stack"
                            description="Built with React, Node.js, and MongoDB, demonstrating security in modern architectures."
                            delay={0.5}
                            color="blue"
                        />
                        <FeatureCard
                            icon={<Cpu />}
                            title="Performance Optimized"
                            description="Lightweight and fast, ensuring a smooth experience while running complex simulations."
                            delay={0.6}
                            color="red"
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

// Helper for 3D cube icon
const Database = ({ size }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
);

export default Home;
