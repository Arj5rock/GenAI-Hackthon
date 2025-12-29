import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import GradientButton from '../GradientButton';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const UserManagementPanel = ({ showLocalMessage }) => {
    const [users, setUsers] = useState([]);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user', toolsEnabled: false });
    const [editingUser, setEditingUser] = useState(null);
    const { theme } = useTheme();
    const { profile, getProfile } = useAuth();

    const fetchUsers = useCallback(async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (err) {
            showLocalMessage('Failed to fetch users. Please ensure you are logged in as admin and backend routes are correct.', 'error');
            console.error('Error fetching users:', err);
        }
    }, [showLocalMessage]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/users', newUser);
            showLocalMessage('User added successfully!', 'success');
            setNewUser({ username: '', password: '', role: 'user', toolsEnabled: false });
            fetchUsers();
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Failed to add user.';
            showLocalMessage(errorMsg, 'error');
            console.error('Error adding user:', err);
        }
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (!editingUser) return;
        try {
            await api.put(`/admin/users/${editingUser._id}`, {
                username: editingUser.username,
                role: editingUser.role,
                password: editingUser.password
            });
            showLocalMessage('User updated successfully!', 'success');
            setEditingUser(null);
            fetchUsers();
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Failed to update user.';
            showLocalMessage(errorMsg, 'error');
            console.error('Error updating user:', err);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${userId}`);
                showLocalMessage('User deleted successfully!', 'success');
                fetchUsers();
            } catch (err) {
                const errorMsg = err.response?.data?.message || 'Failed to delete user.';
                showLocalMessage(errorMsg, 'error');
                console.error('Error deleting user:', err);
            }
        }
    };

    const inputClasses = `w-full p-3 rounded-lg border outline-none transition-colors duration-300 ${theme === 'light'
        ? 'bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
        : 'bg-slate-800 border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white'
        }`;

    return (
        <>
            <h2 className={`text-3xl font-bold mb-8 text-center ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                User Management
            </h2>

            {/* Add New User Form */}
            <div className={`backdrop-filter backdrop-blur-lg border rounded-2xl shadow-lg p-6 w-full max-w-2xl mb-8 ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <h3 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Add New User
                </h3>
                <form onSubmit={handleAddUser} className="space-y-4">
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="newUsername">Username:</label>
                        <input
                            type="text"
                            id="newUsername"
                            value={newUser.username}
                            onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                            className={inputClasses}
                            placeholder="Enter username"
                            required
                        />
                    </div>
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="newToolsEnabled">Enable Tools for this user:</label>
                        <div className="flex items-center gap-3">
                            <input
                                id="newToolsEnabled"
                                type="checkbox"
                                checked={newUser.toolsEnabled}
                                onChange={(e) => setNewUser({ ...newUser, toolsEnabled: e.target.checked })}
                                className="h-4 w-4"
                            />
                            <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>Allow tools access</span>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="newPassword">Password:</label>
                        <input
                            type="password"
                            id="newPassword"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                            className={inputClasses}
                            placeholder="Enter password"
                            required
                        />
                    </div>
                    <div>
                        <label className={`block text-lg font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} htmlFor="newRole">Role:</label>
                        <select
                            id="newRole"
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                            className={inputClasses}
                        >
                            <option value="user" className="text-gray-900">User</option>
                            <option value="admin" className="text-gray-900">Admin</option>
                        </select>
                    </div>
                    <GradientButton type="submit" className="w-full text-lg">
                        Add User
                    </GradientButton>
                </form>
            </div>

            {/* User List */}
            <div className={`backdrop-filter backdrop-blur-lg border rounded-2xl shadow-lg p-6 w-full max-w-4xl ${theme === 'light' ? 'bg-white/80 border-gray-200' : 'bg-white/5 border-white/10'
                }`}>
                <h3 className={`text-2xl font-bold mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Existing Users
                </h3>
                {users.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className={`min-w-full divide-y ${theme === 'light' ? 'divide-gray-200' : 'divide-white/10'}`}>
                            <thead>
                                <tr>
                                    <th className={`px-4 py-2 text-left text-sm font-medium uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Username</th>
                                    <th className={`px-4 py-2 text-left text-sm font-medium uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Role</th>
                                    <th className={`px-4 py-2 text-left text-sm font-medium uppercase tracking-wider ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'light' ? 'divide-gray-200' : 'divide-white/10'}`}>
                                {users.map((user) => (
                                    <tr key={user._id} className={`transition-colors ${theme === 'light' ? 'hover:bg-gray-50' : 'hover:bg-white/5'}`}>
                                        <td className={`px-4 py-2 whitespace-nowrap ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                            {editingUser && editingUser._id === user._id ? (
                                                <input
                                                    type="text"
                                                    value={editingUser.username}
                                                    onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                                                    className={`p-2 rounded-lg border w-full ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-slate-800 border-slate-700'}`}
                                                />
                                            ) : (
                                                user.username
                                            )}
                                        </td>
                                        <td className={`px-4 py-2 whitespace-nowrap ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                                            {editingUser && editingUser._id === user._id ? (
                                                <select
                                                    value={editingUser.role}
                                                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                                                    className={`p-2 rounded-lg border w-full text-gray-900 ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-slate-800 border-slate-700 text-white'}`}
                                                >
                                                    <option value="user" className="text-gray-900">User</option>
                                                    <option value="admin" className="text-gray-900">Admin</option>
                                                </select>
                                            ) : (
                                                user.role
                                            )}
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <label className="text-sm mr-2">Tools</label>
                                                <button
                                                    className={`px-3 py-1 rounded-lg text-sm font-semibold transition ${user.toolsEnabled ? 'bg-green-600 text-white' : theme === 'light' ? 'bg-gray-100 text-gray-800' : 'bg-slate-700 text-white'}`}
                                                    onClick={async () => {
                                                        try {
                                                            const resp = await api.put(`/admin/users/${user._id}`, { toolsEnabled: !user.toolsEnabled });
                                                            console.debug('[Admin] toggle tools resp', resp.data);
                                                            fetchUsers();
                                                            showLocalMessage(`User ${user.username} tools ${!user.toolsEnabled ? 'enabled' : 'disabled'}`, 'success');
                                                            // Signal other tabs/clients to refresh profile
                                                            try { localStorage.setItem('profileUpdateSignal', String(Date.now())); } catch (e) { /* ignore */ }
                                                            // If the toggled user is the current logged-in user, refresh their profile so UI access updates immediately
                                                            if (profile && (profile._id === user._id || profile.id === user._id)) {
                                                                try {
                                                                    await getProfile();
                                                                } catch (e) {
                                                                    console.warn('Failed to refresh profile after tools toggle', e);
                                                                }
                                                            }
                                                        } catch (err) {
                                                            console.error('Failed to toggle tools', err);
                                                            showLocalMessage('Failed to update user tools setting', 'error');
                                                        }
                                                    }}
                                                >
                                                    {user.toolsEnabled ? 'Enabled' : 'Enable'}
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-2">
                                            {editingUser && editingUser._id === user._id ? (
                                                <GradientButton onClick={handleUpdateUser} className="px-3 py-1 text-sm">Save</GradientButton>
                                            ) : (
                                                <GradientButton onClick={() => setEditingUser({ ...user, password: '' })} className="px-3 py-1 text-sm">Edit</GradientButton>
                                            )}
                                            <GradientButton onClick={() => handleDeleteUser(user._id)} className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 from-red-500 to-red-600">Delete</GradientButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className={`text-lg text-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        No users found. Add a new user above!
                    </p>
                )}
            </div>
        </>
    );
};

export default UserManagementPanel;
