import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const GenerateContext = createContext();

export const GenerateProvider = ({ children }) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedContent, setGeneratedContent] = useState(null);
    const [error, setError] = useState(null);
    const [dataId, setDataId] = useState(null);

    // Function to clear previous localStorage data
    const clearPreviousData = () => {
        localStorage.removeItem('generateMetadata');
        localStorage.removeItem('generatedContent');
    };

    // Function to prepare files (send files to prepare endpoint)
    const prepareFiles = async (files) => {
        try {
            const formData = new FormData();
            console.log('Files received:', files);
            console.log('Files length:', files.length);

            // Generate a unique vec_id for each user
            const vec_id = crypto.randomUUID();

            // Append files and the unique vec_id to the FormData
            files.forEach(file => {
                if (file instanceof File) {
                    formData.append('files', file);
                }
            });
            formData.append('vec_id', vec_id); // Append the unique vec_id

            const response = await axios.post(`${API_BASE_URL}/prepare`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    accept: 'application/json',
                },
                withCredentials: true,
                timeout: 120000,
            });
            setDataId(vec_id);
            localStorage.setItem('current_vec_id', vec_id);

            return response.data;

        } catch (error) {
            console.error('Error preparing files:', error);
            let errorMessage = 'Terjadi kesalahan saat mempersiapkan file';

            if (error.code === 'ECONNABORTED') {
                errorMessage = 'Request timeout. Proses persiapan file memakan waktu terlalu lama.';
            } else if (error.response) {
                const { status, data } = error.response;
                if (status === 400) {
                    errorMessage = 'File yang dikirim tidak valid.';
                } else if (status === 413) {
                    errorMessage = 'File terlalu besar untuk diproses.';
                } else if (status === 500) {
                    errorMessage = 'Terjadi kesalahan pada server. Silakan coba lagi nanti.';
                } else {
                    errorMessage = data?.detail || data?.message || `Server error (${status})`;
                }
            } else if (error.request) {
                errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            toast.error(errorMessage);
            throw new Error(errorMessage);
        }
    };

    const handleFileUpload = (files) => {
        clearPreviousData();
        setGeneratedContent(null);
        setError(null);
        return files;
    };

    const handleGenerate = async ({
        questionType,
        questionLevel,
        questionCount,
        subject
    }) => {
        try {
            if (!questionType) {
                toast.warn('Silakan pilih tipe soal terlebih dahulu');
                return;
            }

            if (!questionLevel.trim()) {
                toast.warn('Silakan masukan tingkat kesulitan soal');
                return;
            }
            if (!questionCount || questionCount <= 0) {
                toast.warn('Silakan masukkan jumlah soal yang valid');
                return;
            }

            if (questionCount > 30) {
                toast.warn('Jumlah soal maksimal 30');
                return;
            }

            if (!dataId) {
                toast.error('Silakan unggah file terlebih dahulu.');
                return;
            }

            setIsGenerating(true);
            setError(null);
            clearPreviousData();

            const payload = {
                vec_id: dataId,
                jumlah: parseInt(questionCount),
                tipe: questionType,
                level: questionLevel
            };

            const response = await axios.post(`${API_BASE_URL}/buatsoal`, payload, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    accept: 'application/json',
                },
                withCredentials: true,
                timeout: 120000,
            });

            setGeneratedContent(response.data);

            const metadata = {
                subject,
                questionType,
                questionLevel,
                questionCount,
                timestamp: new Date().toISOString(),
            };
            localStorage.setItem('generateMetadata', JSON.stringify(metadata));

            toast.success("Generate soal berhasil!");
            return true;

        } catch (error) {
            console.error('Error generating questions:', error);
            let errorMessage = 'Terjadi kesalahan tidak terduga';

            if (error.code === 'ECONNABORTED') {
                errorMessage = 'Request timeout. Proses pembuatan soal memakan waktu terlalu lama.';
            } else if (error.response) {
                const { status, data } = error.response;
                if (status === 400) {
                    errorMessage = 'Data yang dikirim tidak valid. Periksa kembali form Anda.';
                } else if (status === 422) {
                    errorMessage = data?.detail || 'Format data tidak sesuai. Periksa kembali input Anda.';
                } else if (status === 413) {
                    errorMessage = data?.detail || 'File terlalu besar untuk diproses.';
                } else if (status === 500) {
                    errorMessage = 'Terjadi kesalahan pada server. Silakan coba lagi nanti.';
                } else {
                    errorMessage = data?.detail || data?.message || `Server error (${status})`;
                }
            } else if (error.request) {
                errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <GenerateContext.Provider
            value={{
                isGenerating,
                generatedContent,
                error,
                dataId,
                handleGenerate,
                setGeneratedContent,
                handleFileUpload,
                clearPreviousData,
                prepareFiles,
                setDataId,
            }}
        >
            {children}
        </GenerateContext.Provider>
    );
};

export const useGenerate = () => useContext(GenerateContext);