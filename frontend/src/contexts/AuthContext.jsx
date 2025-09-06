import { useState, useEffect, useContext, createContext } from 'react';
import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_AUTH,
    withCredentials: true
});

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isNewlyAuthenticated, setIsNewlyAuthenticated] = useState(false);

    useEffect(() => {
        const checkAuthentication = async () => {
            try {
                const response = await API.get('/auth/user');

                if (response.data.authenticated) {
                    setUser({
                        full_name: response.data.full_name,
                        email: response.data.email,
                        role: response.data.role
                    });
                } else {
                    setUser(null);
                }
            } catch (error) {
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuthentication();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await API.post('/auth/login', { email, password });
            setUser(response.data.user);
            setIsNewlyAuthenticated(true);
            return {
                success: true,
                message: response.data.message,
                user: response.data.user
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login gagal. Silakan coba lagi.'
            };
        }
    };

    const register = async (fullName, email, password) => {
        try {
            const response = await API.post('/auth/register', {
                full_name: fullName,
                email,
                password
            });
            return {
                success: true,
                message: response.data.message || 'Registrasi berhasil! Silakan login.'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.'
            };
        }
    };

    const logout = async () => {
        try {
            await API.post('/auth/logout');
        } catch (error) {
        } finally {
            setUser(null);
            setIsNewlyAuthenticated(false);
        }
    };

    const value = {
        user,
        isLoading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isNewlyAuthenticated,
        setIsNewlyAuthenticated
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};