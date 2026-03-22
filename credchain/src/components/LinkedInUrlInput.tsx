'use client';

import { useState } from 'react';
import { Linkedin, Search, Link, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react';
import { analyzeLinkedInFromUrl, isValidLinkedInUrl } from '@/lib/linkedin-scraper';

interface LinkedInUrlInputProps {
  onProfileData: (data: any) => void;
  loading: boolean;
}

export default function LinkedInUrlInput({ onProfileData, loading }: LinkedInUrlInputProps) {
  const [url, setUrl] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validateAndExtract = async () => {
    if (!url.trim()) {
      setError('Please enter a LinkedIn URL');
      return;
    }

    setIsValidating(true);
    setError('');
    setSuccess(false);

    try {
      if (!isValidLinkedInUrl(url)) {
        setError('Please enter a valid LinkedIn URL (e.g., https://www.linkedin.com/in/username)');
        return;
      }

      // Fetch the scraped raw text from our new puppeteer API endpoint
      const response = await fetch('/api/scrape/linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() })
      });

      const scrapeData = await response.json();

      if (!response.ok || scrapeData.error) {
        throw new Error(scrapeData.error || 'Failed to scrape LinkedIn profile.');
      }

      // Analyze the raw dumped text from the website
      const analysis = await analyzeLinkedInFromUrl(scrapeData.text);
      
      setSuccess(true);
      onProfileData(analysis);
      
    } catch (err: any) {
      setError(err.message || 'Failed to analyze LinkedIn profile. The profile may be private or blocked by login walls.');
      console.error('LinkedIn analysis error:', err);
    } finally {
      setIsValidating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      validateAndExtract();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Linkedin className="w-4 h-4" />
        <span>Enter LinkedIn profile URL for instant analysis</span>
      </div>
      
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Link className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="https://www.linkedin.com/in/username"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={loading || isValidating}
            />
          </div>
          
          <button
            onClick={validateAndExtract}
            disabled={loading || isValidating || !url.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isValidating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Analyze
              </>
            )}
          </button>
        </div>
        
        {/* URL validation indicator */}
        {url && (
          <div className="absolute top-1 right-1">
            {isValidating ? (
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            ) : isValidLinkedInUrl(url) ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
          <div className="text-sm text-green-700">
            <p className="font-medium">LinkedIn profile analyzed successfully!</p>
            <p className="text-xs mt-1">Trust score and insights are ready.</p>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">How to get your LinkedIn profile URL:</h4>
        <ol className="text-sm text-blue-800 space-y-1">
          <li>1. Go to your LinkedIn profile</li>
          <li>2. Click on your profile picture or name</li>
          <li>3. Copy the URL from your browser's address bar</li>
          <li>4. Paste it here for instant analysis</li>
        </ol>
        <p className="text-xs text-blue-600 mt-2">
          Example: https://www.linkedin.com/in/johndoe
        </p>
      </div>
    </div>
  );
}
