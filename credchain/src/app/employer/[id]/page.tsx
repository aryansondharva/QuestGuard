'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { hasSupabaseEnv, supabase } from '@/lib/supabase';
import type { Employer, Rating } from '@/lib/supabase';
import RatingStars from '@/components/RatingStars';
import { Building2, Star, Loader2, Send, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmployerPage() {
  const params = useParams();
  const employerId = params.id as string;
  const [employer, setEmployer] = useState<Employer | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newReview, setNewReview] = useState('');

  useEffect(() => {
    fetchData();
  }, [employerId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (!supabase) {
        setEmployer(null);
        setRatings([]);
        return;
      }

      // Fetch employer
      const { data: empData } = await supabase
        .from('employers')
        .select('*')
        .eq('id', employerId)
        .single();

      setEmployer(empData);

      // Fetch ratings
      const { data: ratingsData } = await supabase
        .from('ratings')
        .select('*')
        .eq('employer_id', employerId)
        .order('created_at', { ascending: false });

      setRatings(ratingsData || []);
    } catch (err) {
      console.error('Error fetching employer:', err);
    } finally {
      setLoading(false);
    }
  };

  const averageRating = ratings.length
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
    : 0;

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newRating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      if (!supabase) {
        throw new Error('Supabase is not configured');
      }

      const { error } = await supabase.from('ratings').insert({
        employer_id: employerId,
        rating: newRating,
        review: newReview || null,
      });

      if (error) throw error;

      toast.success('Rating submitted!');
      setNewRating(0);
      setNewReview('');
      fetchData();
    } catch (err) {
      console.error('Rating error:', err);
      toast.error('Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!employer) {
    return (
      <div className="min-h-screen py-20">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
            <Building2 className="w-10 h-10 text-red-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            {hasSupabaseEnv ? 'Employer Not Found' : 'Supabase Not Configured'}
          </h2>
          <p className="text-gray-500">
            {hasSupabaseEnv
              ? 'The requested employer profile does not exist'
              : 'Add Supabase environment variables to use the employer profile and rating flow.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Employer Header */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sm:p-8 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200 flex-shrink-0">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{employer.name}</h1>
              {employer.wallet && (
                <p className="text-xs text-gray-400 font-mono">
                  {employer.wallet.slice(0, 8)}...{employer.wallet.slice(-6)}
                </p>
              )}
            </div>
          </div>

          {/* Trust Score */}
          <div className="mt-6 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl border border-amber-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-700">Trust Score</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-4xl font-extrabold text-amber-600">
                    {averageRating.toFixed(1)}
                  </span>
                  <div>
                    <RatingStars rating={averageRating} size="md" />
                    <p className="text-xs text-gray-500 mt-0.5">{ratings.length} reviews</p>
                  </div>
                </div>
              </div>
              <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center">
                <Star className="w-7 h-7 text-amber-500 fill-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Rating Form */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-500" />
            Rate this Employer
          </h2>
          <form onSubmit={handleSubmitRating} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
              <RatingStars rating={newRating} interactive onChange={setNewRating} size="lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review (optional)
              </label>
              <textarea
                value={newReview}
                onChange={(e) => setNewReview(e.target.value)}
                placeholder="Share your experience working with this employer..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || newRating === 0}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Submit Rating
            </button>
          </form>
        </div>

        {/* Reviews List */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Reviews ({ratings.length})
          </h2>
          {ratings.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No reviews yet. Be the first!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ratings.map((r) => (
                <div key={r.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <RatingStars rating={r.rating} size="sm" />
                    <span className="text-xs text-gray-400">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {r.review && (
                    <p className="text-sm text-gray-700">{r.review}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
