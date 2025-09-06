import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import DocumentTitle from '../hooks/DocumentTitle';

const Register = () => {
    DocumentTitle('QUMAA | Register');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();
    const { register } = useAuth();

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Password dan konfirmasi password tidak cocok.');
            return;
        }

        setIsSubmitting(true);

        setTimeout(async () => {
            const result = await register(fullName, email, password);

            setIsSubmitting(false);

            if (result.success) {
                toast.success(result.message);
                setFullName('');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                navigate('/login');
            } else {
                toast.error(result.message);
            }
        }, 2000);
    };

    const getButtonContent = () => {
        if (isSubmitting) {
            return (
                <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Mendaftar . . .
                </div>
            );
        }

        return 'Daftar';
    };

    const getButtonStyle = () => {
        if (isSubmitting) {
            return "w-full mt-6 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-400 cursor-not-allowed transition duration-150 ease-in-out";
        }

        return "w-full mt-6 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition duration-150 ease-in-out";
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-emerald-100 md:px-0 px-4">
            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg border border-gray-200">
                <div className="text-center mb-6">
                    <h1 className="text-4xl font-extrabold text-emerald-600 mb-3">
                        QUMAA
                    </h1>
                    <h1 className="text-lg font-semibold text-emerald-400">Daftar Akun Baru</h1>
                </div>

                <form onSubmit={handleRegister} className="space-y-3">
                    <div>
                        <label htmlFor="full-name" className="block text-sm font-medium text-gray-700 mb-1">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            id="full-name"
                            name="fullName"
                            className="mt-1 block w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            disabled={isSubmitting}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            className="mt-1 block w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isSubmitting}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className="mt-1 block w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isSubmitting}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                            Konfirmasi Password
                        </label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            className="mt-1 block w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition duration-200 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            disabled={isSubmitting}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className={getButtonStyle()}
                        disabled={isSubmitting}
                    >
                        {getButtonContent()}
                    </button>

                    <p className="mt-6 text-center text-sm text-gray-600">
                        Sudah punya akun? <Link to="/login" className={`font-medium transition duration-200 ${isSubmitting ? 'text-gray-400 cursor-not-allowed pointer-events-none' : 'text-cyan-500 hover:text-cyan-700 cursor-pointer'}`}>Login sekarang</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;