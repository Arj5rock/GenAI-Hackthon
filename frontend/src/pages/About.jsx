import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const About = () => {
    const { theme } = useTheme();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto py-12"
        >
            <h2 className={`text-4xl font-bold mb-8 text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                About CyberGuard Solutions
            </h2>

            <div className={`p-8 rounded-2xl shadow-lg border backdrop-blur-sm ${theme === 'light'
                    ? 'bg-white/80 border-gray-200'
                    : 'bg-white/5 border-white/10'
                }`}>
                <p className={`text-lg mb-6 leading-relaxed ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                    CyberGuard Solutions is a premier cybersecurity firm dedicated to protecting businesses from evolving digital threats.
                    Founded by a team of elite ethical hackers and security researchers, we bring a proactive mindset to security.
                </p>
                <p className={`text-lg mb-6 leading-relaxed ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                    Our mission is to democratize web security knowledge through our interactive labs and provide top-tier security assessments for enterprises.
                    We believe that understanding the attacker's perspective is the key to building resilient defenses.
                </p>
                <p className={`text-lg leading-relaxed ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                    Whether you are a developer looking to secure your code, or a company needing a full-scope penetration test, CyberGuard Solutions is your trusted partner in the digital battlefield.
                </p>
            </div>
        </motion.div>
    );
};

export default About;
