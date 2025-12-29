import React, { createContext, useState, useContext, useEffect } from 'react';

const NotificationsContext = createContext();

export const NotificationsProvider = ({ children }) => {
    const [notifications, setNotifications] = useState(() => {
        try {
            const raw = localStorage.getItem('notifications');
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('notifications', JSON.stringify(notifications));
        } catch (e) {
            // ignore
        }
    }, [notifications]);

    const addNotification = (notif) => {
        const n = { id: Date.now() + Math.random(), read: false, timestamp: Date.now(), ...notif };
        setNotifications(prev => [n, ...prev]);
    };

    const markRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <NotificationsContext.Provider value={{ notifications, addNotification, markRead, markAllRead, removeNotification }}>
            {children}
        </NotificationsContext.Provider>
    );
};

export const useNotifications = () => {
    const ctx = useContext(NotificationsContext);
    if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
    return ctx;
};

export default NotificationsContext;
