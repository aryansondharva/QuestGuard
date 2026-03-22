'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Loader2, ArrowLeft, Search, Clock, Target, AlertTriangle, Upload, File, X, Check } from 'lucide-react';
import { analyzeResume, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';

const loadingMessages = [
  'Parsing resume content...',
  'Extracting employment timeline...',
  'Analyzing skills alignment...',
  'Checking career progression...',
  'Detecting potential flags...',
  'Computing Trust Score...',
];

export default function ResumeSubmitPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [uploadMode, setUploadMode] = useState<'text' | 'pdf'>('text');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedImages, setExtractedImages] = useState<string[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const router = useRouter();

  const handlePdfUpload = useCallback(async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setPdfFile(file);
    setExtracting(true);

    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await fetch('/api/extract-pdf', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to extract text from PDF');
      }

      const { extractedText, images, hasImages } = await response.json();
      setText(extractedText);
      setExtractedImages(images || []);
      toast.success(`PDF text extracted successfully!${hasImages ? ` Found ${images.length} image(s).` : ''}`);
    } catch (error) {
      console.error('PDF extraction error:', error);
      toast.error('Failed to extract text from PDF');
      setPdfFile(null);
      setExtractedImages([]);
    } finally {
      setExtracting(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handlePdfUpload(file);
    }
  }, [handlePdfUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      toast.error('Please provide resume text');
      return;
    }
    if (text.trim().split(/\s+/).length < 20) {
      toast.error('Please provide a more complete resume (at least 20 words)');
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 400);

    try {
      const result = await analyzeResume(text.trim(), selectedPersona || undefined);
      storeAnalysis(result);
      clearInterval(interval);
      toast.success('Resume analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error('Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        {/* Back Link */}
        <Link
          href="/submit"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Submit Hub
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 mb-4">
            <FileText className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium text-blue-600">Resume Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Analyze Your Resume
          </h1>
          <p className="text-gray-600">
            Upload a PDF or paste your resume text for AI-powered analysis
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setUploadMode('text')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                uploadMode === 'text'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Paste Text
            </button>
            <button
              onClick={() => setUploadMode('pdf')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                uploadMode === 'pdf'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Upload PDF
            </button>
          </div>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-6">
              {/* Persona Selection */}
              <PersonaSelector
                selectedPersona={selectedPersona}
                onPersonaSelect={setSelectedPersona}
              />

              {selectedPersona && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              {/* Mode Toggle */}
              <div className="flex justify-center">
                <div className="inline-flex rounded-xl bg-gray-100 p-1">
                  <button
                    onClick={() => setUploadMode('text')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      uploadMode === 'text'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Paste Text
                  </button>
                  <button
                    onClick={() => setUploadMode('pdf')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      uploadMode === 'pdf'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Upload PDF
                  </button>
                </div>
              </div>

              {uploadMode === 'pdf' ? (
                /* PDF Upload Section */
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Resume PDF
                  </label>
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                      extracting
                        ? 'border-blue-300 bg-blue-50'
                        : pdfFile
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {extracting ? (
                      <div className="space-y-3">
                        <Loader2 className="w-12 h-12 text-blue-500 mx-auto animate-spin" />
                        <p className="text-sm text-blue-600 font-medium">Extracting text from PDF...</p>
                      </div>
                    ) : pdfFile ? (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                          <Check className="w-8 h-8 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{pdfFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPdfFile(null);
                            setText('');
                            setExtractedImages([]);
                          }}
                          className="inline-flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                          Remove file
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Drop your PDF here or click to browse
                          </p>
                          <p className="text-xs text-gray-500">Maximum file size: 10MB</p>
                        </div>
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handlePdfUpload(file);
                          }}
                          className="hidden"
                          id="pdf-upload"
                        />
                        <label
                          htmlFor="pdf-upload"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                        >
                          <File className="w-4 h-4" />
                          Choose PDF
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Text Input Section */
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Resume / LinkedIn Text
                    </label>
                    <span className={`text-xs font-medium ${wordCount < 20 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {wordCount} words
                    </span>
                  </div>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste your resume text, LinkedIn summary, or professional profile here...

Example:
Software Engineer with 5+ years of experience in full-stack development. Led a team of 4 to build a microservices platform handling 10M+ requests/day. Proficient in TypeScript, Python, and Go..."
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm h-64 resize-none"
                    autoFocus
                  />
                </div>
              )}

              {/* Extracted Images Preview */}
              {extractedImages.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Extracted Images
                  </label>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-600 mb-3">
                      {extractedImages.length} image(s) found in PDF. Select profile photo if available:
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {extractedImages.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={image}
                            alt={`Extracted image ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200 cursor-pointer hover:border-blue-400 transition-colors"
                            onClick={() => {
                              // Handle image selection if needed
                              console.log(`Image ${index + 1} selected`);
                            }}
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all duration-200 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* What we analyze */}
              <div className="bg-blue-50 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">What we detect:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Clock, label: 'Timeline Gaps' },
                    { icon: Target, label: 'Skills Alignment' },
                    { icon: AlertTriangle, label: 'Red Flags' },
                    { icon: Search, label: 'Career Progression' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs text-gray-600">
                      <item.icon className="w-3.5 h-3.5 text-blue-400" />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={(!pdfFile && wordCount < 20) || extracting || !selectedPersona}
                className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5"
              >
                <Search className="w-5 h-5" />
                {extracting ? 'Extracting PDF...' : 'Analyze Resume'}
              </button>
            </div>
            )}
            </div>
          </form>
        ) : (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-blue-600 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analyzing Resume</h2>
            <p className="text-sm text-blue-500 font-medium animate-pulse">
              {loadingMessages[loadingStep]}
            </p>

            <div className="mt-8 space-y-3">
              {loadingMessages.map((msg, i) => (
                <div
                  key={msg}
                  className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 ${
                    i < loadingStep
                      ? 'bg-emerald-50 border border-emerald-200'
                      : i === loadingStep
                      ? 'bg-blue-50 border border-blue-200'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                      i < loadingStep
                        ? 'bg-emerald-500'
                        : i === loadingStep
                        ? 'bg-blue-500'
                        : 'bg-gray-200'
                    }`}
                  >
                    {i < loadingStep ? (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : i === loadingStep ? (
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-gray-400" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      i < loadingStep ? 'text-emerald-700' : i === loadingStep ? 'text-blue-700' : 'text-gray-400'
                    }`}
                  >
                    {msg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
