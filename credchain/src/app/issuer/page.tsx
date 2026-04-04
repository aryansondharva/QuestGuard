'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, Copy, Check, FileText } from 'lucide-react';
import { issueCredential } from '@/lib/eas';
import { hasSupabaseEnv, supabase } from '@/lib/supabase';
import toast from 'react-hot-toast';

export default function IssuerPage() {
  const [form, setForm] = useState({ name: '', course: '', institute: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [uid, setUid] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.course || !form.institute) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      // Issue credential on-chain (or demo mode)
      const attestationUID = await issueCredential(form);

      // Save to Supabase
      if (supabase) {
        const { error } = await supabase.from('credentials').insert({
          uid: attestationUID,
          name: form.name,
          course: form.course,
          institute: form.institute,
        });

        if (error) {
          console.warn('Supabase save warning:', error);
        }
      }

      setUid(attestationUID);
      setSuccess(true);
      toast.success('Credential issued successfully!');
    } catch (err) {
      console.error('Issuance error:', err);
      toast.error('Failed to issue credential');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUID = async () => {
    await navigator.clipboard.writeText(uid);
    setCopied(true);
    toast.success('UID copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setForm({ name: '', course: '', institute: '' });
    setSuccess(false);
    setUid('');
  };

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-4">
            <FileText className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-medium text-indigo-600">Issuer Portal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Issue a New Credential
          </h1>
          <p className="text-gray-600">
            Create a tamper-proof credential on the blockchain
          </p>
        </div>

        {!hasSupabaseEnv && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Supabase environment variables are missing, so issued credentials will not be saved to the database in this local build.
          </div>
        )}

        {!success ? (
          /* Issuance Form */
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8">
            <div className="space-y-5">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  disabled={loading}
                />
              </div>

              {/* Course Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Course / Skill
                </label>
                <input
                  type="text"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  placeholder="e.g. Computer Science, Web3 Development"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  disabled={loading}
                />
              </div>

              {/* Institute Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Institute Name
                </label>
                <input
                  type="text"
                  value={form.institute}
                  onChange={(e) => setForm({ ...form, institute: e.target.value })}
                  placeholder="e.g. MIT, Stanford University"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Issuing on Blockchain...
                </>
              ) : (
                <>
                  Issue on Blockchain
                </>
              )}
            </button>
          </form>
        ) : (
          /* Success State */
          <div className="bg-white rounded-2xl shadow-md border border-emerald-200 p-6 sm:p-8 animate-in">
            {/* Success Banner */}
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-6 mb-6 text-center border border-emerald-200">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-emerald-100 flex items-center justify-center animate-bounce-subtle">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <h2 className="text-xl font-bold text-emerald-700 mb-1">
                Credential Issued Successfully!
              </h2>
              <p className="text-sm text-emerald-600">
                The credential has been recorded on the blockchain
              </p>
            </div>

            {/* UID Display */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attestation UID
              </label>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <code className="text-xs text-gray-600 truncate flex-1">
                  {uid}
                </code>
                <button
                  onClick={handleCopyUID}
                  className="flex-shrink-0 p-2 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Details */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Name</span>
                <span className="text-gray-900 font-medium">{form.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Course</span>
                <span className="text-gray-900 font-medium">{form.course}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Institute</span>
                <span className="text-gray-900 font-medium">{form.institute}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 transition-all duration-300"
              >
                Issue Another
              </button>
              <a
                href={`/verify/${uid}`}
                className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-center text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-all duration-200"
              >
                View Credential
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
