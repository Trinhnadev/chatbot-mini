import React, { createContext, useState, useContext, useEffect } from 'react';
import { User } from '../types';
import * as api from '../services/api';
import { saveToken, getToken, deleteToken, clearCache } from '../services/storage';
import { connectSocket, disconnectSocket } from '../services/socket';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        try {
            const token = await getToken();
            if (token) {
                const response = await api.getMe();
                setUser(response.user);
                await connectSocket();
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            await deleteToken();
        } finally {
            setIsLoading(false);
        }
    }

    async function login(email: string, password: string) {
        try {
            const response = await api.login(email, password);
            await saveToken(response.token);
            setUser(response.user);
            await connectSocket();
        } catch (error) {
            throw error;
        }
    }

    async function register(email: string, password: string) {
        try {
            console.log('🔵 Starting registration for:', email);
            console.log('🔵 API URL:', require('../constants/config').API_URL);

            const response = await api.register(email, password);
            console.log('✅ Registration successful:', response);

            await saveToken(response.token);
            console.log('✅ Token saved');

            setUser(response.user);
            console.log('✅ User set:', response.user);

            await connectSocket();
            console.log('✅ Socket connected');
        } catch (error) {
            console.error('❌ Registration error:', error);
            if (error instanceof Error) {
                console.error('❌ Error message:', error.message);
                console.error('❌ Error stack:', error.stack);
            }
            throw error;
        }
    }

    async function logout() {
        try {
            disconnectSocket();
            await deleteToken();
            await clearCache();
            setUser(null);
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
