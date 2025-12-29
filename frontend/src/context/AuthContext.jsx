import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await api.login(email, password);
        const userData = {
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            role: response.role,
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return response;
    };

    const register = async (data) => {
        const response = await api.register(data);
        const userData = {
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            role: response.role,
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return response;
    };

    const logout = () => {
        api.logout();
        setUser(null);
        localStorage.removeItem('user');
    };

    const isAdmin = () => user?.role === 'ADMIN';
    const isAuthenticated = () => !!user;

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            register,
            logout,
            isAdmin,
            isAuthenticated
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
