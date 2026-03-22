'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Linkedin, Loader2, ArrowLeft, Search, Clock, Target, AlertTriangle, Users, TrendingUp, Award, FileText, ExternalLink } from 'lucide-react';
import { analyzeLinkedIn, storeAnalysis } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import PersonaSelector, { PersonaType } from '@/components/PersonaSelector';
import LinkedInUrlInput from '@/components/LinkedInUrlInput';

const loadingMessages = [
  'Parsing LinkedIn profile...',
  'Extracting work experience...',
  'Analyzing skills and endorsements...',
  'Checking employment timeline...',
  'Validating recommendations...',
  'Computing Trust Score...',
];

export default function LinkedInSubmitPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const [inputMode, setInputMode] = useState<'url' | 'text'>('url');
  const [profileData, setProfileData] = useState<any>(null);
  const router = useRouter();

  const handleProfileData = (data: any) => {
    setProfileData(data);
    // Auto-fill the text area with extracted profile data
    const profileText = generateProfileText(data.profile);
    setText(profileText);
    toast.success('LinkedIn profile extracted successfully!');
  };

  const generateProfileText = (profile: any): string => {
    const lines: string[] = [];
    
    lines.push(profile.name);
    if (profile.headline) lines.push(profile.headline);
    if (profile.location) lines.push(`Location: ${profile.location}`);
    
    lines.push('');
    lines.push('About:');
    lines.push(profile.summary || '');
    
    lines.push('');
    lines.push('Experience:');
    profile.experience.forEach((exp: any) => {
      lines.push(`${exp.title} at ${exp.company}`);
      lines.push(`${exp.duration}`);
      if (exp.description) lines.push(exp.description);
      lines.push('');
    });
    
    if (profile.education.length > 0) {
      lines.push('Education:');
      profile.education.forEach((edu: any) => {
        lines.push(`${edu.degree} at ${edu.school}`);
        lines.push(edu.duration);
        lines.push('');
      });
    }
    
    lines.push(`Skills: ${profile.skills.join(', ')}`);
    lines.push(`Connections: ${profile.connections}`);
    lines.push(`Recommendations: ${profile.recommendations}`);
    
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      toast.error('Please provide LinkedIn profile text or URL');
      return;
    }
    if (text.trim().split(/\s+/).length < 20) {
      toast.error('Please provide a more complete LinkedIn profile (at least 20 words)');
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 400);

    try {
      const result = await analyzeLinkedIn(text.trim(), selectedPersona || undefined);
      storeAnalysis(result);
      clearInterval(interval);
      toast.success('LinkedIn analysis complete!');
      router.push(`/analysis/${result.analysis_id}`);
    } catch (err) {
      console.error('Analysis error:', err);
      clearInterval(interval);
      toast.error('Failed to analyze LinkedIn profile');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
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
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-50 border border-cyan-100 mb-4">
            <Linkedin className="w-4 h-4 text-cyan-600" />
            <span className="text-sm font-medium text-cyan-600">LinkedIn Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Analyze Your LinkedIn Profile
          </h1>
          <p className="text-gray-600">
            Enter your LinkedIn URL or paste profile text for professional verification analysis
          </p>
        </div>

        {/* Persona Selection */}
        <div className="mb-8">
          <PersonaSelector
            selectedPersona={selectedPersona}
            onPersonaSelect={setSelectedPersona}
          />
        </div>

        {/* Input Mode Toggle */}
        <div className="mb-6">
          <div className="flex justify-center">
            <div className="inline-flex rounded-xl bg-gray-100 p-1">
              <button
                onClick={() => setInputMode('url')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  inputMode === 'url'
                    ? 'bg-white text-cyan-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <ExternalLink className="w-4 h-4 inline mr-2" />
                LinkedIn URL
              </button>
              <button
                onClick={() => setInputMode('text')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  inputMode === 'text'
                    ? 'bg-white text-cyan-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Paste Text
              </button>
            </div>
          </div>
        </div>

        {/* Form */}
        {!loading ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-6">
              {/* URL Input Mode */}
              {inputMode === 'url' && (
                <LinkedInUrlInput
                  onProfileData={handleProfileData}
                  loading={loading}
                />
              )}

              {/* Text Input Mode */}
              {inputMode === 'text' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    LinkedIn Profile Text
                  </label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste your LinkedIn profile text here..."
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200 text-base resize-none"
                    rows={8}
                  />
                  <div className="mt-2 text-xs text-gray-500">
                    {text.trim().split(/\s+/).length} words • {text.length} characters
                  </div>
                </div>
              )}

              {/* Profile Data Preview */}
              {profileData && inputMode === 'url' && (
                <div className="bg-cyan-50 rounded-xl p-4 border border-cyan-200">
                  <h4 className="font-medium text-cyan-900 mb-2">Profile Extracted:</h4>
                  <div className="text-sm text-cyan-800 space-y-1">
                    <p><strong>Name:</strong> {profileData.profile.name}</p>
                    <p><strong>Connections:</strong> {profileData.profile.connections.toLocaleString()}</p>
                    <p><strong>Recommendations:</strong> {profileData.profile.recommendations}</p>
                    <p><strong>Trust Score:</strong> {profileData.trustScore}/100</p>
                    <p><strong>Network Strength:</strong> {profileData.analysis.networkStrength}</p>
                  </div>
                </div>
              )}

              {/* What we analyze */}
              <div className="bg-cyan-50 rounded-xl p-4 space-y-3">
                <h4 className="text-sm font-semibold text-gray-700">What we analyze:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Users, label: 'Network Connections' },
                    { icon: Target, label: 'Professional Experience' },
                    { icon: TrendingUp, label: 'Skills & Endorsements' },
                    { icon: Award, label: 'Recommendations' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs text-gray-600">
                      <item.icon className="w-3.5 h-3.5 text-cyan-400" />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-200 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Search className="w-5 h-5" />
              Analyze Profile
            </button>
          </form>
        ) : (
          /* Loading State */
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-cyan-500 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Analyzing LinkedIn Profile</h2>
            <p className="text-sm text-cyan-500 font-medium animate-pulse">
              {loadingMessages[loadingStep]}
            </p>

            {/* Progress Indicators */}
            <div className="mt-8 space-y-3">
              {loadingMessages.map((msg, i) => (
                <div
                  key={msg}
                  className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 ${
                    i < loadingStep
                      ? 'bg-emerald-50 border border-emerald-200'
                      : i === loadingStep
                      ? 'bg-cyan-50 border border-cyan-200'
                      : 'bg-gray-50 border border-gray-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                      i < loadingStep
                        ? 'bg-emerald-500'
                        : i === loadingStep
                        ? 'bg-cyan-500'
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
                      i < loadingStep ? 'text-emerald-700' : i === loadingStep ? 'text-cyan-700' : 'text-gray-400'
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
