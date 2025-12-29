import React, { useContext } from 'react';
import GradientButton from '../GradientButton';
import { useTheme } from '../../context/ThemeContext';

const DashboardSettingsPanel = ({ showLocalMessage }) => {
    const { theme } = useTheme();

    const handleSaveSettings = () => {
        showLocalMessage('Dashboard settings saved successfully!', 'success');
    };

    const inputClasses = `w-full p-3 rounded-lg border outline-none transition-colors duration-300 ${theme === 'light'
            ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
        }`;

    return (
        <>
            <h2 className={`text-3xl font-bold mb-6 text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                Dashboard Settings
            </h2>
            <p className={`text-lg text-center mb-8 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                Manage various settings for your Admin Dashboard here.
            </p>
            <div className="w-full max-w-xl space-y-6">
                <div>
                    <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="setting1">Setting Option 1:</label>
                    <input
                        type="text"
                        id="setting1"
                        className={inputClasses}
                        placeholder="Enter value for setting 1"
                    />
                </div>
                <div>
                    <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="setting2">Setting Option 2:</label>
                    <select
                        id="setting2"
                        className={inputClasses}
                    >
                        <option value="" className="text-gray-900">Select an option</option>
                        <option value="optionA" className="text-gray-900">Option A</option>
                        <option value="optionB" className="text-gray-900">Option B</option>
                    </select>
                </div>
                <GradientButton onClick={handleSaveSettings} className="w-full text-lg">
                    Save Settings
                </GradientButton>
            </div>
        </>
    );
};

export default DashboardSettingsPanel;
