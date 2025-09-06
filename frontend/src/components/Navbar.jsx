import React from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

const Navbar = () => {
    const { isAuthenticated, isLoading, logout } = useAuth();
    const navigate = useNavigate();

    if (isLoading) {
        return null;
    }

    const handleLoginClick = () => {
        navigate('/login');
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <nav className="fixed w-full bg-black/10 backdrop-blur-3xl shadow-sm z-50">
            <div className="mx-2.5 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-14">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 flex items-center">
                            <span className="text-2xl font-bold text-emerald-500 mt-1">QUMAA</span>
                        </div>
                    </div>
                    <div className="flex items-center">
                        {isAuthenticated ? (
                            <button
                                onClick={handleLogout}
                                className="flex items-center px-4 py-2 text-xs md:text-sm font-semibold text-red-500 border-2 border-red-500 rounded-lg hover:bg-red-500 active:scale-105 hover:text-white transition-colors duration-200 cursor-pointer"
                            >
                                <LogOut className="w-3 h-3 md:w-5 md:h-5 mr-2 rotate-180" />
                                Logout
                            </button>
                        ) : (
                            <button
                                onClick={handleLoginClick}
                                className="flex items-center px-4 py-2 text-xs md:*:text-sm font-semibold text-sky-500 border-2 border-sky-500 rounded-lg hover:bg-sky-500 active:scale-105 hover:text-white transition-colors duration-200 cursor-pointer"
                            >
                                Login
                                <LogIn className="w-3 h-3 md:w-5 md:h-5 ml-1" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
