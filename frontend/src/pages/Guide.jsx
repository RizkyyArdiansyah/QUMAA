import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const GuidePage = () => {
    const navigate = useNavigate();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleBack = () => {
        navigate('/');
    };

    const steps = [
        {
            title: "1. Login kedalam website",
            description: "Klik button 'Login' pada halaman utama untuk masuk ke dalam website.",
            image: "/guide/step1.png"
        },
        {
            title: "2. Kunjungi halaman Login",
            description: "Jika anda belum memiliki akun, klik 'Daftar sekarang' pada halaman login. Apabila anda sudah melakukan pendaftaran akun, anda bisa langsung mengisi email dan password yang valid, kemudian klik button 'Login' pada halaman ini.",
            image: "/guide/step2.png"
        },
        {
            title: "3. Mendaftar akun",
            description: "Isi semua inputan pada halaman Register dengan data yang valid. Apabila pendaftaran akun berhasil, anda akan langsung diarahkan kehalaman Login.",
            image: "/guide/step3.png"
        },
        {
            title: "4. Mengunjungi halaman 'Buat Soal'",
            description: "Setelah berhasil login, anda bisa langsung menggunakan fitur 'Buat Soal' dengan klik button 'Buat Soal Sekarang'. Anda tidak bisa menggunakan fitur ini jika anda belum melakukan login.",
            image: "/guide/step4.png"
        },
        {
            title: "5. Upload File Materi",
            description: "Upload file materi yang ingin digunakan sebagai referensi atau bahan informasi untuk soal yang akan dibuat. Anda bisa upload lebih dari 1 file materi dengan batas maksimum total keseluruhan size sebesar 5MB. Kemudian klik button 'Proses Materi' untuk menuju tahap berikutnya.",
            image: "/guide/step5.png"
        },
        {
            title: "6. Konfigurasi Soal",
            description: "Isi semua inputan konfigurasi soal yaitu Topik Pelajaran, Level Kesulitan (mudah, sedang, sulit), Tipe soal (PG atau Essay) dan Jumlah Soal (Maks 30 Soal) yang ingin Anda buat. Kemudian klik button 'Buat Soal' untuk memulai proses pembuatan soal dan tunggu sampai soal selesai dibuat.",
            image: "/guide/step6.png"
        },
        {
            title: "7. Soal Berhasil dibuat",
            description: "Setelah proses pembuatan soal berhasil akan muncul tampilan seperti pada gambar dibawah. Anda bisa melihat daftar soal yang telah dibuat di bagian 'Preview Hasil'. Selain itu Anda juga bisa mendownload file soal serta jawaban yang telah dibuat dalam format PDF. Apabila Anda ingin membuat soal baru, klik button 'Generate Baru' dan ulangi step sebelumnya.",
            image: "/guide/step7.png"
        },
    ];

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-md sticky top-0 z-40">
                <div className="w-auto sm:mx-0 md:mx-4 lg:mx-4 py-4 select-none relative">
                    <div className="flex items-center justify-center">
                        <button
                            onClick={handleBack}
                            className="absolute left-4 sm:left-6 lg:left-0 p-2 hover:bg-red-custom rounded-lg transition-colors duration-200 cursor-pointer text-slate-800 hover:text-white"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div className="text-center">
                            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 lg:mb-2">Petunjuk Penggunaan</h1>
                            <p className="hidden lg:block text-xs md:text-sm mx-3 text-gray-700 font-medium">Berikut adalah cara menggunakan aplikasi QUMAA.</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="w-full max-w-full mx-auto px-5 md:px-10 lg:px-6 xl:px-8 py-4 select-none">
                {steps.map((step, index) => (
                    <div key={index} className="mb-8 p-6 bg-white rounded-lg shadow-sm flex flex-col items-center">
                        <div className="w-full text-left mb-4">
                            <h2 className="text-xl font-semibold text-gray-800 mb-3">{step.title}</h2>
                            <p className="text-gray-600 leading-relaxed text-justify mb-0 md:mb-3">{step.description}</p>
                        </div>
                        <div className="w-full h-auto max-w-2xl bg-gray-200 rounded-lg overflow-hidden flex justify-center items-center mb-0 md:mb-3">
                            {/* Placeholder for image */}
                            <img
                                src={step.image}
                                alt={step.title}
                                className="w-full h-auto object-contain rounded-lg"
                                onError={(e) => { e.target.onerror = null; e.target.src = '/guide/placeholder.png' }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div >
    );
};

export default GuidePage;