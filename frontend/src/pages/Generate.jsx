import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, File, X, Download, ArrowLeft, Copy, Sparkles, Settings, BadgeCheck, FileUp, FileCog, BarChart3, RotateCcw, AlertCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import { toast } from 'react-toastify';
import { useGenerate } from '../contexts/GenerateContext';

const GeneratePage = () => {
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [subject, setSubject] = useState('');
    const [questionLevel, setQuestionLevel] = useState('Easy');
    const [questionType, setQuestionType] = useState('Pilihan Ganda');
    const [questionCount, setQuestionCount] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const [showNotification, setShowNotification] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [savedContent, setSavedContent] = useState(null);
    const [currentStep, setCurrentStep] = useState(0);
    const [progressPercentage, setProgressPercentage] = useState(0);
    const [generationComplete, setGenerationComplete] = useState(false);
    const [isProcessingFiles, setIsProcessingFiles] = useState(false);
    const STORAGE_KEY = 'generated_content_cache';
    const STEP_STORAGE_KEY = 'generate_current_step';

    const {
        isGenerating,
        generatedContent,
        error,
        handleGenerate,
        setGeneratedContent,
        prepareFiles,
        setDataId
    } = useGenerate();

    // Function to save current step to localStorage
    const saveCurrentStep = (step) => {
        try {
            localStorage.setItem(STEP_STORAGE_KEY, JSON.stringify({
                step,
                timestamp: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Error saving current step:', error);
        }
    };

    // Function to load saved step from localStorage
    const loadSavedStep = () => {
        try {
            const saved = localStorage.getItem(STEP_STORAGE_KEY);
            if (saved) {
                const parsedStep = JSON.parse(saved);
                // Check if step data is not too old (expire after 1 hour)
                const expiredAt = new Date(parsedStep.timestamp);
                expiredAt.setHours(expiredAt.getHours() + 1);
                const now = new Date();

                if (now <= expiredAt) {
                    return parsedStep.step;
                } else {
                    localStorage.removeItem(STEP_STORAGE_KEY);
                }
            }
        } catch (error) {
            console.error('Error loading saved step:', error);
            localStorage.removeItem(STEP_STORAGE_KEY);
        }
        return 0;
    };

    // Function to handle generate button click
    const onGenerate = async () => {
        const success = await handleGenerate({
            subject,
            questionType,
            questionLevel,
            uploadedFiles,
            questionCount,
            timestamp: new Date().toISOString(),
        });

        if (success) {
            setSubject('');
            setQuestionType('pg');
            setQuestionLevel('mudah');
            setUploadedFiles([]);
            setQuestionCount('');
            setCurrentStep(2);
            setGenerationComplete(true);
            saveCurrentStep(2);
        }
    };

    useEffect(() => {
        const savedDataId = localStorage.getItem('current_vec_id');
        if (savedDataId) {
            setDataId(savedDataId);
        }
    }, []);

    const handleProcessFiles = async () => {
        if (uploadedFiles.length === 0) return;

        setIsProcessingFiles(true);
        try {
            const response = await prepareFiles(uploadedFiles);

            if (response?.response === "success") {
                toast.success("Materi berhasil diproses!");
                setCurrentStep(1);
                saveCurrentStep(1);
            }
        } catch (error) {
            console.error("Error in handleProcessFiles:", error);
        } finally {
            setIsProcessingFiles(false);
        }
    };


    // Load saved content and step on component mount
    useEffect(() => {
        const loadSavedContent = () => {
            try {
                const saved = localStorage.getItem(STORAGE_KEY);
                if (saved) {
                    const parsedContent = JSON.parse(saved);
                    const expiredAt = new Date(parsedContent.timestamp);
                    expiredAt.setHours(expiredAt.getHours() + 12);
                    const now = new Date();

                    if (now > expiredAt) {
                        localStorage.removeItem(STORAGE_KEY);
                        return;
                    }

                    setSavedContent(parsedContent);
                    setCurrentStep(2);
                    setGenerationComplete(true);
                    setProgressPercentage(100);
                    setShowNotification(true);
                    saveCurrentStep(2);
                    setTimeout(() => setShowNotification(false), 2000);
                } else {
                    // If no saved content, load saved step
                    const savedStep = loadSavedStep();
                    setCurrentStep(savedStep);
                }
            } catch (error) {
                console.error('Error loading saved content:', error);
                localStorage.removeItem(STORAGE_KEY);
                const savedStep = loadSavedStep();
                setCurrentStep(savedStep);
            }
        };

        loadSavedContent();
    }, []);

    // Save data to localStorage when generatedContent changes
    useEffect(() => {
        if (generatedContent) {
            try {
                const dataToSave = {
                    content: generatedContent,
                    timestamp: new Date().toISOString(),
                    version: '1.0'
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
                setSavedContent(dataToSave);
            } catch (error) {
                console.error('Error saving content:', error);
                // Jika localStorage penuh, coba hapus data lama
                try {
                    localStorage.removeItem(STORAGE_KEY);
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
                    setSavedContent(dataToSave);
                } catch (retryError) {
                    console.error('Failed to save content after cleanup:', retryError);
                }
            }
        }
    }, [generatedContent]);

    // Show success message when generation completes
    useEffect(() => {
        if (generatedContent && !isGenerating) {
            setShowSuccessMessage(true);
            const timer = setTimeout(() => {
                setShowSuccessMessage(false);
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [generatedContent, isGenerating]);

    // Update progress percentage when currentStep changes
    useEffect(() => {
        if (currentStep === 0) setProgressPercentage(0);
        else if (currentStep === 1) setProgressPercentage(50);
        else if (currentStep === 2) setProgressPercentage(100);
    }, [currentStep]);

    // Computed property untuk menentukan content mana yang ditampilkan
    const currentContent = generatedContent || savedContent?.content;

    // Function untuk menghapus memory dan reset progress
    const handleClearMemory = () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem('generateMetadata');
            localStorage.removeItem(STEP_STORAGE_KEY);
            localStorage.removeItem('current_vec_id');
            setSavedContent(null);
            setGeneratedContent(null);
            setShowSuccessMessage(false);
            // Reset progress step and completion
            setCurrentStep(0);
            setGenerationComplete(false);
            setProgressPercentage(0);
            saveCurrentStep(0);
            toast.success('Soal berhasil dihapus');
        } catch (error) {
            toast.warn('Error clearing memory:', error);
        }
    };

    // Function helper untuk mengecek apakah ada data tersimpan
    const hasStoredData = () => {
        return savedContent !== null || generatedContent !== null;
    };

    // Function helper untuk mendapatkan info terakhir disimpan
    const getLastSavedInfo = () => {
        if (savedContent?.timestamp) {
            return new Date(savedContent.timestamp).toLocaleString('id-ID');
        }
        return null;
    };

    const handleDownloadPDF = async (type) => {
        setIsDownloading(true);

        try {
            const soalData = generatedContent?.response;
            const metadata = JSON.parse(localStorage.getItem('generateMetadata') || '{}');
            const safeSubject = metadata.subject?.trim() || "default";

            if (!soalData || !Array.isArray(soalData) || soalData.length === 0) {
                toast.warn('Data soal tidak tersedia atau sudah kedaluwarsa. Silakan buat soal ulang.', {
                    className: 'text-sm',
                });
                return;
            }

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            if (type === 'questions') {
                // === GENERATE SOAL ===
                const title = `SOAL ${safeSubject.toUpperCase()}`;

                doc.setFontSize(14);
                doc.setFont("helvetica", "bold");
                const textWidth = doc.getTextWidth(title);
                const xCenter = (pageWidth - textWidth) / 2;
                doc.text(title, xCenter, 30);

                let yPosition = 50;
                doc.setFont("helvetica", "normal");
                doc.setFontSize(12);

                soalData.forEach((item, index) => {
                    if (!item || !item.pertanyaan || !item.no_soal) {
                        console.warn(`Soal ${index + 1} tidak valid, dilewati`);
                        return;
                    }

                    if (yPosition > pageHeight - 60) {
                        doc.addPage();
                        yPosition = 30;
                    }

                    const questionText = `${item.no_soal}. ${item.pertanyaan}`;
                    const wrappedQuestion = doc.splitTextToSize(questionText, 170);

                    doc.text(wrappedQuestion, 20, yPosition);
                    yPosition += wrappedQuestion.length * 4 + 5;

                    if (Array.isArray(item.opsi)) {
                        item.opsi.forEach((opsi) => {
                            if (yPosition > pageHeight - 30) {
                                doc.addPage();
                                yPosition = 30;
                            }

                            const wrappedOption = doc.splitTextToSize(opsi, 165);
                            doc.text(wrappedOption, 25, yPosition);
                            yPosition += wrappedOption.length * 6 + 2;
                        });
                    }

                    yPosition += 6;
                });

                doc.save(`Soal ${safeSubject}.pdf`);

            } else if (type === 'answers') {
                // === GENERATE KUNCI JAWABAN ===
                const title = `JAWABAN SOAL ${safeSubject.toUpperCase()}`;

                doc.setFontSize(14);
                doc.setFont("helvetica", "bold");
                const textWidth = doc.getTextWidth(title);
                const xCenter = (pageWidth - textWidth) / 2;
                doc.text(title, xCenter, 30);

                let yPosition = 50;
                doc.setFont("helvetica", "normal");
                doc.setFontSize(12);

                soalData.forEach((item) => {
                    if (!item || !item["kunci jawaban"] || !item.no_soal) {
                        console.warn(`Jawaban untuk soal ${item?.no_soal || 'unknown'} tidak valid, dilewati`);
                        return;
                    }

                    if (yPosition > pageHeight - 40) {
                        doc.addPage();
                        yPosition = 50;
                    }

                    const answerText = `${item.no_soal}. ${item["kunci jawaban"]}`;
                    const wrappedAnswer = doc.splitTextToSize(answerText, 165);
                    doc.text(wrappedAnswer, 25, yPosition);
                    yPosition += wrappedAnswer.length * 6 + 2;
                });

                doc.save(`Jawaban Soal ${safeSubject}.pdf`);
            }

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Terjadi kesalahan saat membuat PDF. Silakan coba lagi.');
        } finally {
            setIsDownloading(false);
        }
    };


    const progressSteps = [
        { id: 0, title: 'Upload Materi', icon: FileUp },
        { id: 1, title: 'Konfigurasi Soal', icon: FileCog },
        { id: 2, title: 'Lihat Hasil Generate', icon: BarChart3 }
    ];

    const questionLevels = [
        { value: 'Easy', label: 'Mudah' },
        { value: 'Medium', label: 'Sedang' },
        { value: 'Hard', label: 'Sulit' },
    ];

    const questionTypes = [
        { value: 'Pilihan Ganda', label: 'Pilihan Ganda' },
        { value: 'Esai', label: 'Essay' },
    ];

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleFiles = (files) => {
        const MAX_TOTAL_SIZE = 5 * 1024 * 1024;
        const validTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'text/plain'
        ];

        const incomingFiles = Array.from(files).filter(file => validTypes.includes(file.type));

        // Hitung total size gabungan file lama + file baru
        const currentSize = uploadedFiles.reduce((sum, f) => sum + f.size, 0);
        let totalSize = currentSize;
        const accepted = [];
        let rejected = null;

        for (const file of incomingFiles) {
            if (totalSize + file.size <= MAX_TOTAL_SIZE) {
                accepted.push(file);
                totalSize += file.size;
            } else {
                rejected = file.name;
                break;
            }
        }

        if (accepted.length > 0) {
            setUploadedFiles(prev => [...prev, ...accepted]);
        }

        if (rejected) {
            toast.warn(`File "${rejected}" ditolak karena upload size melebihi batas total 5MB.`, {
                autoClose: 2000,
                className: 'text-xs',
            });
        }
    };

    const removeFile = (index) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const isFormValid = () => {
        if (uploadedFiles.length === 0) return false;
        if (!subject.trim()) return false;
        if (!questionType) return false;
        if (!questionLevel) return false;
        if (!questionCount || questionCount <= 0 || questionCount > 50) return false;
        return true;
    };

    const handleBack = () => {
        navigate('/');
    };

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
                            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 lg:mb-2">Buat Soal</h1>
                            <p className="hidden lg:block text-xs md:text-sm mx-3 text-gray-700 font-medium">QUMAA siap untuk hasilkan soal beserta kunci jawaban yang siap unduh.</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="w-full max-w-full mx-auto px-4 lg:px-6 xl:px-8 py-4 select-none">
                <div className="flex flex-col md:flex-row gap-4 lg:gap-6 xl:gap-8">
                    {/* Form Section - Responsive width */}
                    <div className="w-full md:w-[50%] 2xl:w-1/3">
                        <div className="rounded-2xl bg-white shadow-lg p-5 sm:p-4 lg:p-6 border-t-red-custom border-t-6">
                            <div className="space-y-4 sm:space-y-5">
                                {/* Progress Bar */}
                                <div className="mb-2 rounded-2xl py-4 px-2">
                                    <div className="relative flex items-center justify-between mb-2 gap-12">
                                        {/* Progress Line Background */}
                                        <div className="absolute top-6 left-6 right-6 h-1 bg-gray-200 rounded-full -translate-y-1/2 z-0"></div>
                                        {/* Progress Line Active */}
                                        <div
                                            className="absolute top-6 left-6 h-1 bg-red-custom rounded-full -translate-y-1/2 transition-all duration-500 ease-out z-0"
                                            style={{
                                                width: generationComplete
                                                    ? `calc(100% - 3rem)`
                                                    : `calc(${progressPercentage}% - 3rem)`
                                            }}
                                        ></div>

                                        {progressSteps.map((step, index) => {
                                            const StepIcon = step.icon;
                                            const isActive = index <= currentStep || (index === 2 && generationComplete);
                                            const isCompleted = index < currentStep || (index === 2 && generationComplete);
                                            const isFinalStepActive = index === 2 && generationComplete;

                                            return (
                                                <div key={step.id} className="flex flex-col items-center flex-1 relative z-10">
                                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${isActive
                                                        ? 'bg-gradient-to-r from-red-500 via-pink-400 to-red-600 text-white shadow-lg'
                                                        : 'bg-gray-200 text-gray-400'
                                                        }`}>
                                                        <StepIcon className="w-6 h-6" />
                                                    </div>
                                                    <h3 className={`text-xs font-semibold text-center ${isActive ? 'text-gray-800' : 'text-gray-400'}`}>
                                                        {step.title}
                                                    </h3>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Step 0: Upload Materi Soal */}
                                {currentStep === 0 && (
                                    <div className="flex flex-col gap-y-3">
                                        <div className="flex gap-2 text-center items-center">
                                            <Upload className='w-5 h-5' />
                                            <label className='text-md font-medium text-gray-700'>Upload Materi Soal</label>
                                        </div>
                                        <div
                                            className={`relative border-2 border-dashed rounded-xl p-4 transition-all duration-200 ${dragActive
                                                ? 'border-blue-400 bg-blue-50'
                                                : 'border-gray-300 hover:border-gray-400'
                                                }`}
                                            onDragEnter={handleDrag}
                                            onDragLeave={handleDrag}
                                            onDragOver={handleDrag}
                                            onDrop={handleDrop}
                                        >
                                            <div className="text-center">
                                                {/* Blue circular upload icon */}
                                                <div className="mx-auto w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mb-3">
                                                    <Upload className="h-5 w-5 text-white" />
                                                </div>

                                                {/* Main heading */}
                                                <h3 className="text-md font-semibold text-gray-900 mb-3">
                                                    Pilih Dokumen
                                                </h3>

                                                {/* Description text */}
                                                <p className="text-sm text-gray-500 mb-3">
                                                    Drag and drop here • limit 5MB per upload
                                                </p>

                                                {/* File type badges */}
                                                <div className="flex justify-center gap-3 mb-3">
                                                    <span className="px-3 py-1.5 bg-blue-100 text-blue-600 text-xs font-medium rounded-lg">
                                                        PDF
                                                    </span>
                                                    <span className="px-3 py-1.5 bg-green-100 text-green-600 text-xs font-medium rounded-lg">
                                                        DOC
                                                    </span>
                                                    <span className="px-3 py-1.5 bg-purple-100 text-purple-600 text-xs font-medium rounded-lg">
                                                        TXT
                                                    </span>
                                                </div>

                                                {/* Browse button (hidden but accessible for click) */}
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="w-full h-full absolute inset-0 opacity-0 cursor-pointer"
                                                    aria-label="Browse files"
                                                />
                                            </div>

                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                multiple
                                                accept=".pdf,.doc,.docx,.txt"
                                                onChange={(e) => handleFiles(e.target.files)}
                                                className="hidden"
                                            />
                                        </div>

                                        {/* Uploaded Files */}
                                        {uploadedFiles.length > 0 && (
                                            <div className="mt-2 space-y-2">
                                                <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                                                    {uploadedFiles.map((file, index) => (
                                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                                                            <div className="flex items-center space-x-2 flex-1 min-w-0">
                                                                <File className="w-3 h-3 text-blue-500 flex-shrink-0" />
                                                                <span className="text-xs font-medium text-gray-700 truncate">
                                                                    {file.name}
                                                                </span>
                                                                <span className="text-xs text-gray-500 flex-shrink-0">
                                                                    ({(file.size / 1024 / 1024).toFixed(1)} MB)
                                                                </span>
                                                            </div>
                                                            <button
                                                                onClick={() => removeFile(index)}
                                                                className="text-red-500 hover:text-red-700 transition-colors duration-200 cursor-pointer flex-shrink-0 ml-2"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Next Button */}
                                        <div className="flex justify-end mt-4">
                                            <button
                                                onClick={handleProcessFiles}
                                                disabled={uploadedFiles.length === 0 || isProcessingFiles}
                                                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-400 ${uploadedFiles.length === 0 || isProcessingFiles
                                                    ? 'bg-gray-400 text-white cursor-not-allowed'
                                                    : 'bg-slate-100 outline-2 outline-red-custom hover:bg-red-custom shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-slate-950/70 hover:text-white cursor-pointer'
                                                    }`}
                                            >
                                                {isProcessingFiles ? (
                                                    <div className="flex items-center justify-center space-x-3">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                        <span className='text-white text-sm'>Memproses...</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm">Proses Materi</span>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Step 1: Konfigurasi Soal */}
                                {currentStep === 1 && (
                                    <div className="flex flex-col gap-y-4">
                                        <div className="flex gap-2 text-center items-center">
                                            <Settings className='w-5 h-5' />
                                            <label className='text-md font-medium text-gray-700'>Konfigurasi Soal</label>
                                        </div>

                                        {/* Subject Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mt-3 mb-2">
                                                Topik Pelajaran
                                            </label>
                                            <input
                                                type="text"
                                                value={subject}
                                                onChange={(e) => setSubject(e.target.value)}
                                                placeholder="Faktorial, Momentum, Energi Kinetik ..."
                                                className="text-xs w-full px-4 py-3 border border-gray-400 rounded-xl focus:ring-2 focus:ring-red-custom focus:border-transparent outline-none transition-all duration-200"
                                            />
                                        </div>

                                        {/* Question Level */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Level Kesulitan
                                            </label>
                                            <select
                                                value={questionLevel}
                                                onChange={(e) => setQuestionLevel(e.target.value)}
                                                className="text-xs w-full px-4 py-3 border border-gray-400 rounded-xl focus:ring-2 focus:ring-red-custom focus:border-transparent outline-none transition-all duration-200"
                                            >
                                                {questionLevels.map((level) => (
                                                    <option key={level.value} value={level.value}>
                                                        {level.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Question Type and Count */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Tipe Soal
                                                </label>
                                                <select
                                                    value={questionType}
                                                    onChange={(e) => setQuestionType(e.target.value)}
                                                    className="text-xs w-full px-4 py-3 border border-gray-400 rounded-xl focus:ring-2 focus:ring-red-custom focus:border-transparent outline-none transition-all duration-200 bg-white"
                                                >
                                                    {questionTypes.map((type) => (
                                                        <option key={type.value} value={type.value}>
                                                            {type.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Jumlah Soal
                                                </label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="30"
                                                    placeholder='Maks 30 soal'
                                                    value={questionCount}
                                                    onChange={(e) => setQuestionCount(Math.max(1, parseInt(e.target.value) || 1))}
                                                    className="text-xs w-full px-4 py-3 border border-gray-400 rounded-xl focus:ring-2 focus:ring-red-custom focus:border-transparent outline-none transition-all duration-200"
                                                />
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-3 mt-4">
                                            {/* Back Button */}
                                            <button
                                                onClick={() => setCurrentStep(0)}
                                                className="flex-1 px-4 py-3 rounded-xl font-semibold transition-all duration-400 bg-gray-100 hover:bg-gray-200 text-gray-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02] cursor-pointer"
                                            >
                                                <span className="text-sm">Kembali</span>
                                            </button>

                                            {/* Generate Button */}
                                            <button
                                                onClick={onGenerate}
                                                disabled={isGenerating || !subject.trim()}
                                                className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all duration-400 ${isGenerating || !subject.trim()
                                                    ? 'bg-gray-400 text-white cursor-not-allowed'
                                                    : 'bg-slate-100 outline-2 outline-red-custom hover:bg-red-custom shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-slate-950/70 hover:text-white cursor-pointer'
                                                    }`}
                                            >
                                                {isGenerating ? (
                                                    <div className="flex items-center justify-center space-x-3">
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                        <span className='text-white text-sm'>Generating...</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex justify-center items-center">
                                                        <span className="mr-2 text-sm">Buat Soal</span>
                                                        <Sparkles className='w-4 h-4' />
                                                    </div>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Results Container */}
                    <div className="w-full md:w-3/5 2xl:w-2/3">
                        <div className="rounded-2xl shadow-lg border-b-red-custom border-b-6 p-3 sm:p-4 lg:p-6 xl:sticky xl:top-24 bg-white max-h-[85vh] overflow-hidden flex flex-col">
                            {!currentContent && !error && !isGenerating && (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <File className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        Upload file materi soal, konfigurasi soal, lalu klik tombol "Buat Soal" untuk memulai proses generate.
                                    </p>
                                </div>
                            )}

                            {isGenerating && (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-custom mb-4"></div>
                                    <h3 className="text-lg font-medium text-gray-700 mb-2">Sedang Membuat Soal...</h3>
                                    <p className="text-sm text-gray-500">
                                        OOGIV sedang menganalisis materi dan membuat soal. Mohon tunggu sebentar.
                                    </p>
                                </div>
                            )}

                            {error && (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                        <AlertCircle className="w-8 h-8 text-red-500" />
                                    </div>
                                    <h3 className="text-lg font-medium text-red-700 mb-2">Error</h3>
                                    <p className="text-sm text-red-600 max-w-md">
                                        {error}
                                    </p>
                                </div>
                            )}

                            {currentContent && !isGenerating && (
                                <div className="space-y-4 flex flex-col min-h-0">
                                    <div className="text-center border-b pb-2 flex-shrink-0">
                                        <h2 className="text-lg font-bold text-gray-800 mb-1">Hasil Generate</h2>
                                        {/* Header dengan tombol Hapus Memory */}
                                        <div className="flex justify-end mt-2">
                                            <button
                                                onClick={handleClearMemory}
                                                className="flex items-center space-x-2 px-3 py-2 text-xs text-white hover:text-white hover:bg-pink-600 rounded-lg transition-colors duration-200 cursor-pointer bg-red-custom active:scale-105"
                                                title="Hapus Cache"
                                            >
                                                <RotateCcw className="w-3 h-3" />
                                                <span>Generate Baru</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Success message */}
                                    {showSuccessMessage && (
                                        <div className="p-4 bg-green-50 border border-green-200 rounded-xl transition-opacity duration-300 flex-shrink-0">
                                            <div className="flex items-center space-x-2 mb-2">
                                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                    <span className="text-white text-xs">✓</span>
                                                </div>
                                                <p className="text-green-700 text-sm font-medium">Berhasil!</p>
                                            </div>
                                            <p className="text-green-600 text-sm">
                                                Soal berhasil dibuat. Anda dapat mengunduh file di bawah ini.
                                            </p>
                                        </div>
                                    )}

                                    {/* Download buttons */}
                                    <div className="flex gap-2 flex-shrink-0">
                                        <div className="flex-1 p-3 bg-blue-50 rounded-xl border border-soft-blue">
                                            <h4 className="font-medium text-sky-500 mb-2 text-xs">Unduh Soal</h4>
                                            <button
                                                onClick={() => handleDownloadPDF('questions')}
                                                disabled={isDownloading}
                                                className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-sky-500 hover:bg-sky-700 text-white rounded-lg transition-colors duration-200 cursor-pointer"
                                            >
                                                <Download className="w-3 h-3" />
                                                <span className="text-xs">{isDownloading ? 'Mengunduh...' : 'Soal (PDF)'}</span>
                                            </button>
                                        </div>

                                        <div className="flex-1 p-3 bg-green-50 rounded-xl border border-emerald-500">
                                            <h4 className="font-medium text-emerald-500 mb-2 text-xs">Unduh Jawaban</h4>
                                            <button
                                                onClick={() => handleDownloadPDF('answers')}
                                                disabled={isDownloading}
                                                className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-emerald-500 hover:bg-emerald-700 text-white rounded-lg transition-colors duration-200 cursor-pointer"
                                            >
                                                <Download className="w-3 h-3" />
                                                <span className="text-xs">{isDownloading ? 'Mengunduh...' : 'Jawaban (PDF)'}</span>
                                            </button>
                                        </div>

                                    </div>

                                    {/* Content preview - Scrollable */}
                                    <div className="relative group p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 overflow-y-auto flex-1 min-h-0">
                                        {/* Copy button */}
                                        <div className="flex flow-row justify-center items-center font-medium absolute top-3 right-3 transition-all duration-300 px-3 py-1 bg-blue-custom text-white text-xs rounded-lg hover:bg-sky-500 active:scale-105 shadow-sm z-10">
                                            <Copy className='w-3 h-3 mr-1' />
                                            <button
                                                className="ml-0.5 cursor-pointer"
                                                onClick={() => {
                                                    const textToCopy = currentContent?.response?.map((item) => {
                                                        const opsiText = item.opsi ? item.opsi.join('\n') : '';
                                                        return `${item["no_soal"]}. ${item.pertanyaan}\n${opsiText}\nJawaban: ${item["kunci jawaban"]}`;
                                                    }).join('\n\n');
                                                    navigator.clipboard.writeText(textToCopy || '');
                                                    toast.success('Soal berhasil disalin!');
                                                }}
                                            >
                                                Salin
                                            </button>
                                        </div>

                                        <h4 className="font-semibold text-gray-800 mb-4 text-sm flex items-center ml-1">
                                            Preview Hasil
                                            <span className="w-2 h-2 bg-blue-500 rounded-full ml-3 animate-ping"></span>
                                        </h4>

                                        <div className="space-y-5">
                                            {Array.isArray(currentContent?.response) ? (
                                                currentContent.response.map((item, index) => (
                                                    <div
                                                        key={index}
                                                        className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                                                    >
                                                        {/* Question Header */}
                                                        <div className="bg-gradient-to-r from-sky-100 to-sky-200 px-4 py-4 border-b border-gray-100">
                                                            <div className="flex items-start gap-3">
                                                                <div className="flex-shrink-0 w-7 h-7 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                                                                    {item["no_soal"]}
                                                                </div>
                                                                <div className="flex-1 my-auto">
                                                                    <p className="text-gray-900 font-semibold text-sm">
                                                                        {item.pertanyaan}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Question Content */}
                                                        <div className="px-3 py-2">
                                                            {/* Multiple Choice Options */}
                                                            {Array.isArray(item.opsi) && (
                                                                <div className="space-y-1 mb-2">
                                                                    {item.opsi.map((opsi, i) => (
                                                                        <div
                                                                            key={i}
                                                                            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors duration-200"
                                                                        >
                                                                            <span className="text-gray-700 text-xs flex-1">{opsi}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {/* Answer Section */}
                                                            {Array.isArray(item.opsi) ? (
                                                                // Multiple Choice Answer Style
                                                                <div className="flex items-center gap-2 p-4 bg-gradient-to-r from-white via-cyan-200 to-emerald-200 border border-green-200 rounded-lg my-2">
                                                                    <div className="flex-shrink-0">
                                                                        <BadgeCheck className='w-5 h-5 text-green-500' />
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <span className="text-green-600 font-medium text-xs">Jawaban: </span>
                                                                        <span className="text-gray-800 font-semibold text-xs">{item["kunci jawaban"]}</span>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                // Essay Answer Style
                                                                <div className="flex items-center gap-2 p-4 bg-gradient-to-r from-white via-slate-100 to-gray-100 border border-gray-200 rounded-lg my-2">
                                                                    <div className="flex-1">
                                                                        <span className="text-green-600 font-medium text-sm">Jawaban: </span>
                                                                        <span className="text-gray-800 font-medium text-sm">{item["kunci jawaban"]}</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
                                                    <div className="text-gray-400 mb-2">
                                                        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                    </div>
                                                    <p className="text-gray-500 text-sm">Tidak ada soal untuk ditampilkan</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div >

    );
};

export default GeneratePage;