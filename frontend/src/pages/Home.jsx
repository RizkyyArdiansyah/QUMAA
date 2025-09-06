import React, { useState, useEffect } from 'react';
import { BookOpen, FileText, NotebookPen, School, GraduationCap, ArrowRight, BookMarked } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';

const LogoCarousel = () => {
    // Daftar logo, pastikan path gambarnya benar
    const logos = [
        { src: 'assets/2025/logo_diktisaintek.jpg', alt: 'Logo Diktisaintek' },
        { src: 'assets/2025/logo_lppm.jpg', alt: 'Logo LPPM Nusamandiri' },
        { src: 'assets/2025/logo_sagi.jpg', alt: 'Logo Sagi' },
        { src: 'assets/2025/logo_tut_wuri.jpg', alt: 'Logo Tut Wuri Handayani' },
        { src: 'assets/2025/logo_nusamandiri.webp', alt: 'Logo Nusamandiri' },
    ];

    return (
        <div className="w-screen left-1/2 -translate-x-1/2 overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 shadow-lg relative">
            {/* Gradient overlay untuk fade effect */}
            <div className="absolute inset-y-0 left-0 w-8 sm:w-12 md:w-16 lg:w-20 bg-gradient-to-r from-white/50 to-transparent z-10 pointer-events-none"></div>
            <div className="absolute inset-y-0 right-0 w-8 sm:w-12 md:w-16 lg:w-20 bg-gradient-to-l from-white/50 to-transparent z-10 pointer-events-none"></div>

            <div className="flex animate-infinite-scroll py-3 sm:py-4 md:py-6">
                {[...Array(3)].map((_, setIndex) => (
                    <div key={setIndex} className="flex items-center justify-center min-w-full">
                        {logos.map((logo, logoIndex) => (
                            <div key={`${setIndex}-${logoIndex}`} className="flex-shrink-0 mx-5 md:mx-10 lg:mx-16 xl:mx-20 2xl:mx-28">
                                <img
                                    src={logo.src}
                                    alt={logo.alt}
                                    className="h-10 md:h-20 lg:h-30 xl:h-40 2xl:h-40 w-auto object-contain opacity-90 hover:opacity-100 transition-all duration-300 filter"
                                />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

const HomePage = () => {
    const { isAuthenticated, isLoading } = useAuth();
    const [typedText, setTypedText] = useState('');
    const [isTypingComplete, setIsTypingComplete] = useState(false);
    const navigate = useNavigate();

    const fullText = 'Selamat Datang di QUMAA!';

    useEffect(() => {
        let timeout;
        if (typedText.length < fullText.length) {
            timeout = setTimeout(() => {
                setTypedText(fullText.slice(0, typedText.length + 1));
            }, 100);
        } else {
            setIsTypingComplete(true);
        }
        return () => clearTimeout(timeout);
    }, [typedText, fullText]);

    useEffect(() => {
        const wasAuthenticated = sessionStorage.getItem('wasAuthenticated');
        if (wasAuthenticated && !isAuthenticated && !isLoading) {
            toast.success('Logout berhasil!');
            sessionStorage.removeItem('wasAuthenticated');
        }
        if (isAuthenticated) {
            sessionStorage.setItem('wasAuthenticated', 'true');
        }
    }, [isAuthenticated, isLoading]);

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col overflow-hidden select-none">
            <Navbar />

            {/* Elemen Latar Belakang Dekoratif */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Background circles - responsive positioning */}
                <div className="absolute bottom-4 sm:bottom-6 left-1 w-16 sm:w-20 md:w-24 lg:w-28 xl:w-32 h-16 sm:h-20 md:h-24 lg:h-28 xl:h-32 bg-gradient-to-br from-red-custom/70 to-transparent rounded-full animate-float-slow"></div>
                <div className="absolute bottom-4 sm:bottom-6 right-1 w-16 sm:w-20 md:w-24 lg:w-28 xl:w-32 h-16 sm:h-20 md:h-24 lg:h-28 xl:h-32 bg-gradient-to-bl from-blue-custom/70 to-transparent rounded-full animate-float-slow"></div>

                {/* Floating icons - responsive sizes and positioning */}
                <div className="hidden sm:block absolute top-[10%] right-[15%] md:right-[20%] text-soft-blue/50 animate-book-float-1">
                    <BookOpen className="w-6 sm:w-8 md:w-10 lg:w-12 xl:w-14 h-6 sm:h-8 md:h-10 lg:h-12 xl:h-14" />
                </div>
                <div className="hidden sm:block absolute top-[25%] md:top-[30%] right-[8%] md:right-[10%] text-soft-blue/50 animate-book-float-1">
                    <NotebookPen className="w-6 sm:w-8 md:w-10 lg:w-12 xl:w-14 h-6 sm:h-8 md:h-10 lg:h-12 xl:h-14" />
                </div>
                <div className="hidden sm:block absolute top-[25%] md:top-[30%] left-[8%] md:left-[10%] text-red-custom/50 animate-book-float-2">
                    <GraduationCap className="w-6 sm:w-8 md:w-10 lg:w-12 xl:w-14 h-6 sm:h-8 md:h-10 lg:h-12 xl:h-14" />
                </div>
                <div className="hidden sm:block absolute top-[10%] left-[15%] md:left-[20%] text-red-custom/50 animate-book-float-2">
                    <School className="w-5 sm:w-6 md:w-8 lg:w-10 xl:w-12 h-5 sm:h-6 md:h-8 lg:h-10 xl:h-12" />
                </div>
            </div>

            {/* Konten Utama */}
            <main className="flex-grow max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-20 md:py-12 lg:py-16 relative z-10 w-full">

                {/* Hero Section */}
                <section className="text-center mt-10 md:mt-14 lg:mt-10 mb-8 sm:mb-10 select-none animate-fade-in-up">
                    <h1 className='font-bold text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl mb-4 sm:mb-5 md:mb-6 text-black/80 min-h-[1.5rem] sm:min-h-[2rem] md:min-h-[2.5rem] lg:min-h-[3rem] xl:min-h-[3.5rem] 2xl:min-h-[4rem]'>
                        {typedText.split('QUMAA!').map((part, index) => (
                            <span key={index}>
                                {part}
                                {index === 0 && typedText.includes('QUMAA!') && (
                                    <span className='bg-gradient-to-r from-red-custom from-10% via-emerald-500 via-40% to-blue-custom to-80% bg-clip-text text-transparent animate-gradient-pulse'>
                                        QUMAA!
                                    </span>
                                )}
                            </span>
                        ))}
                        {!isTypingComplete && (
                            <span className="animate-cursor-blink text-red-custom">|</span>
                        )}
                    </h1>
                    <p className="text-md md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl text-slate-700 max-w-xs sm:max-w-sm md:max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto px-2 sm:px-4 font-medium leading-relaxed">
                        Solusi cerdas untuk membuat soal berkualitas <br className="hidden sm:block" /> hanya dalam hitungan menit.
                    </p>
                </section>

                <hr className="my-8 sm:my-10 md:my-12 border-gray-200" />

                {/* Logo Carousel Section */}
                <section className="py-12 md:py-10 lg:py-12 animate-fade-in-up-delay">
                    <h2 className="text-center text-sm md:text-lg lg:text-2xl xl:text-2xl 2xl:text-3xl font-semibold text-gray-500 mt-40 md:mt-20 lg:mt-20 xl:mt-14 2xl:mt-0 mb-3 sm:mb-4 px-2">
                        Hibah Kemdiktisaintek-DPPM Tahun 2025
                    </h2>
                    <div className="relative">
                        <LogoCarousel />
                    </div>
                </section>

                <hr className="my-8 sm:my-10 md:my-12 border-gray-200" />

                {/* Fitur Utama Section */}
                <section className="py-8 sm:py-10 md:py-12 lg:py-16">
                    <div className="bg-emerald-100/30 border border-emerald-500 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden transform transition-all duration-500 hover:shadow-2xl max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl 2xl:max-w-4xl mx-auto">
                        <div className="flex justify-center items-center p-4 sm:p-6 md:p-8 lg:p-10">
                            <div className="animate-fade-in-up items-center justify-center flex flex-col">
                                {/* Icon container - responsive */}
                                <div className="inline-flex items-center justify-center w-10 sm:w-12 md:w-14 lg:w-16 xl:w-18 2xl:w-20 h-10 sm:h-12 md:h-14 lg:h-16 xl:h-18 2xl:h-20 bg-gradient-to-r from-red-custom to-orange-500 rounded-xl sm:rounded-2xl mb-4 sm:mb-6 md:mb-8 text-white shadow-lg">
                                    <FileText className="w-5 sm:w-6 md:w-7 lg:w-8 xl:w-9 2xl:w-10 h-5 sm:h-6 md:h-7 lg:h-8 xl:h-9 2xl:h-10" />
                                </div>

                                {/* Title - responsive text sizes */}
                                <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-bold text-gray-800 mb-3 sm:mb-4 text-center px-2">
                                    Fitur Unggulan, Beragam Kemudahan
                                </h2>

                                {/* Description - responsive text and spacing */}
                                <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl text-gray-600 leading-relaxed sm:leading-relaxed md:leading-7 lg:leading-8 xl:leading-9 2xl:leading-10 mb-6 sm:mb-7 md:mb-8 text-justify px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10">
                                    Tinggalkan cara lama yang memakan waktu dalam menyusun soal. Dengan QUMAA, Anda cukup mengunggah materi ajar (PDF atau DOCX), dan sistem kecerdasan buatan akan secara otomatis menghasilkan soal-soal yang relevan untuk mengukur pemahaman siswa secara komprehensif.
                                </p>

                                {/* Button - responsive sizing */}
                                <button
                                    onClick={() => navigate('/generate')}
                                    className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl inline-flex justify-center items-center gap-1 sm:gap-2 bg-white text-emerald-500 font-semibold py-2 sm:py-2.5 md:py-3 lg:py-3.5 xl:py-4 2xl:py-5 px-4 sm:px-5 md:px-6 lg:px-7 xl:px-8 2xl:px-10 rounded-full shadow-lg hover:bg-emerald-500 hover:text-white transition-transform duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 sm:focus:ring-4 border-2 border-emerald-500 focus:ring-emerald-500 cursor-pointer"
                                >
                                    Buat Soal Sekarang
                                    <ArrowRight className="w-3 sm:w-4 md:w-5 lg:w-6 xl:w-7 2xl:w-8 h-3 sm:h-4 md:h-5 lg:h-6 xl:h-7 2xl:h-8" />
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                <hr className="my-8 sm:my-10 md:my-12 border-gray-200" />

                {/* Dokumentasi / Cara Penggunaan Section */}
                <section className="text-center py-8 sm:py-10 md:py-12 lg:py-16 animate-fade-in-up">
                    <div className="bg-blue-50/50 border border-blue-200 rounded-2xl sm:rounded-3xl shadow-xl hover:shadow-2xl p-4 sm:p-6 md:p-8 lg:p-10 xl:p-12 2xl:p-16 max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl 2xl:max-w-4xl mx-auto">
                        {/* Icon - responsive */}
                        <BookMarked className="w-8 sm:w-9 md:w-10 lg:w-11 xl:w-12 2xl:w-14 h-8 sm:h-9 md:h-10 lg:h-11 xl:h-12 2xl:h-14 text-blue-custom mx-auto mb-3 sm:mb-4" />

                        {/* Title - responsive */}
                        <h3 className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl font-bold text-gray-800 mb-2 sm:mb-3 px-2">
                            Bingung Cara Memulainya?
                        </h3>

                        {/* Description - responsive */}
                        <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl text-gray-600 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-2xl 2xl:max-w-3xl mx-auto mb-6 sm:mb-7 md:mb-8 text-justify px-1 sm:px-2 leading-relaxed sm:leading-relaxed md:leading-7 lg:leading-8 xl:leading-9">
                            Kami telah menyiapkan panduan lengkap langkah demi langkah untuk membantu Anda memaksimalkan setiap fitur yang ada di QUMAA.
                        </p>

                        {/* Button - responsive */}
                        <button
                            onClick={() => navigate('/petunjuk-penggunaan')}
                            className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl bg-white text-blue-custom font-semibold py-2 sm:py-2.5 md:py-3 lg:py-3.5 xl:py-4 2xl:py-5 px-4 sm:px-5 md:px-6 lg:px-7 xl:px-8 2xl:px-10 rounded-full border-2 border-blue-custom shadow-sm hover:bg-blue-custom hover:text-white focus:outline-none focus:ring-2 sm:focus:ring-4 focus:ring-blue-custom transition-all duration-300 transform hover:scale-105 cursor-pointer"
                        >
                            Lihat Cara Penggunaan
                        </button>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="bg-emerald-200/10 backdrop-blur-3xl shadow-inner relative z-10">
                <div className="max-w-7xl mx-auto py-4 md:py-4 px-6 md:px-0">
                    <div className="flex items-center justify-center">
                        <p className="text-gray-700 text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-bold text-center px-2">
                            © 2025 QUMAA - Dibuat dengan ❤️ untuk semua guru di Indonesia.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default HomePage;