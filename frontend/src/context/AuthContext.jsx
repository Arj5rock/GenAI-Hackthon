import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import api from '../utils/api';
import { useNotifications } from './NotificationsContext';


const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [profile, setProfile] = useState(null);
    // We cannot use useNavigate here because AuthProvider is usually wrapped inside Router in App.js
    // But if AuthProvider is outside Router, we can't use useNavigate.
    // Usually AuthProvider is inside Router.
    // However, to be safe and follow the pattern in App.js, I'll assume it's inside Router.
    // If not, I'll have to move Router wrapping.

    // Actually, in App.js, AuthProvider was inside Router?
    // Let's check App.js structure.
    // It was: Router -> AuthProvider -> ThemeProvider -> Routes.
    // So useNavigate is valid if AuthProvider is a child of Router.

    // Wait, useNavigate might not work if AuthProvider is the one rendering Router?
    // No, App.js renders Router.

    // Let's check if I can use useNavigate here.
    // If AuthProvider is used in App.js inside <Router>, then yes.

    // But wait, I'll need to pass navigate to logout or handle it in the component calling logout.
    // The original App.js used navigate inside AuthProvider (line 34).
    // So AuthProvider must be inside Router.

    // I will use a ref or just not use useNavigate here and let the component handle redirection?
    // No, logout usually redirects.
    // I'll stick to the original logic but be careful about where AuthProvider is placed.

    const checkAuthStatus = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decodedToken = JSON.parse(atob(token.split('.')[1]));
                if (decodedToken.exp * 1000 > Date.now()) {
                    setIsLoggedIn(true);
                    setUserRole(decodedToken.user.role);
                } else {
                    localStorage.removeItem('token');
                    setIsLoggedIn(false);
                    setUserRole(null);
                }
            } catch (error) {
                console.error('Failed to decode token:', error);
                localStorage.removeItem('token');
                setIsLoggedIn(false);
                setUserRole(null);
            }
        } else {
            setIsLoggedIn(false);
            setUserRole(null);
        }
    }, []);

    useEffect(() => {
        checkAuthStatus();
    }, [checkAuthStatus]);

    // useNotifications is available because NotificationsProvider wraps AuthProvider in App.js
    const { addNotification } = useNotifications();

    const login = async (token) => {
        localStorage.setItem('token', token);
        await checkAuthStatus();

        // fetch profile and update streak
        try {
            const profileData = await getProfile();
            const username = profileData?.username || profileData?.user?.username || (JSON.parse(atob(token.split('.')[1])).user?.username);

            if (username) {
                const lastKey = `lastLogin_${username}`;
                const streakKey = `loginStreak_${username}`;
                const last = localStorage.getItem(lastKey);
                const today = new Date().toISOString().slice(0, 10);
                let streak = parseInt(localStorage.getItem(streakKey) || '0', 10) || 0;

                if (last === today) {
                    // already counted today
                } else {
                    if (last) {
                        const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
                        if (last === yesterday.toISOString().slice(0, 10)) {
                            streak = streak + 1;
                        } else {
                            streak = 1;
                        }
                    } else {
                        streak = 1;
                    }
                    localStorage.setItem(streakKey, String(streak));
                    localStorage.setItem(lastKey, today);
                }

                // merge streak into profile state
                setProfile(prev => prev ? { ...prev, streak } : { ...profileData, streak });

                // welcome notification
                let role = 'user';
                try {
                    const decoded = JSON.parse(atob(token.split('.')[1]));
                    role = decoded.user?.role || 'user';
                } catch (e) {
                    console.error('Error decoding token for role', e);
                }

                const avatar = profileData?.avatar || profileData?.user?.avatar || (profile && profile.avatar);
                addNotification({
                    type: 'welcome',
                    category: role === 'admin' ? 'admin' : 'user',
                    title: 'Welcome',
                    image: avatar, // Add avatar image
                    message: `Welcome back, ${username}!`,
                    meta: { username }
                });
            }
        } catch (err) {
            console.error('Error during post-login profile fetch', err);
        }
    };

    const getProfile = useCallback(async () => {
        try {
            const res = await api.get('/auth/profile');
            // Merge any locally stored avatar data URL and streak
            const username = res.data?.username || res.data?.user?.username;
            if (username) {
                const avatarKey = `avatar_${username}`;
                const avatarData = localStorage.getItem(avatarKey);
                const streakKey = `loginStreak_${username}`;
                const streak = parseInt(localStorage.getItem(streakKey) || '0', 10) || res.data.streak || 0;

                const merged = { ...res.data, streak };
                if (avatarData) merged.localAvatar = avatarData;
                console.debug('[Auth] Fetched profile', merged);
                setProfile(merged);
                return merged;
            }

            console.debug('[Auth] Fetched profile', res.data);
            setProfile(res.data);
            return res.data;
        } catch (err) {
            console.error('Failed to fetch profile', err);
            return null;
        }
    }, []);

    // Refresh profile when other tabs or admin actions signal an update
    useEffect(() => {
        const handler = (e) => {
            if (!e) return;
            if (e.key === 'profileUpdateSignal') {
                getProfile().catch(err => console.warn('Failed to refresh profile from storage event', err));
            }
        };
        window.addEventListener('storage', handler);
        return () => window.removeEventListener('storage', handler);
    }, [getProfile]);

    const logout = () => {
        localStorage.removeItem('token');
        setIsLoggedIn(false);
        setUserRole(null);
        // We'll handle navigation in the component calling logout or use a callback
        // Or we can use window.location.href = '/login' if outside router context, but better to avoid full reload.
    };

    return (
        <AuthContext.Provider value={{ isLoggedIn, userRole, login, logout, checkAuthStatus, profile, getProfile }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
