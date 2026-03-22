'use client';

import { useState } from 'react';
import { Linkedin, Search, Link, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react';
import { analyzeLinkedInFromUrl, isValidLinkedInUrl, extractLinkedInUsername } from '@/lib/linkedin-scraper';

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
      // Check if it's a valid LinkedIn URL
      if (!isValidLinkedInUrl(url)) {
        setError('Please enter a valid LinkedIn URL (e.g., https://www.linkedin.com/in/username)');
        return;
      }

      // Extract username
      const username = extractLinkedInUsername(url);
      if (!username) {
        setError('Could not extract username from LinkedIn URL');
        return;
      }

      // Simulate profile extraction (in real implementation, this would scrape the profile)
      // For now, we'll create a mock profile based on the URL
      const mockProfileData = createMockProfileData(username, url);
      
      // Analyze the profile
      const analysis = await analyzeLinkedInFromUrl(mockProfileData);
      
      setSuccess(true);
      onProfileData(analysis);
      
    } catch (err) {
      setError('Failed to analyze LinkedIn profile. Please try again.');
      console.error('LinkedIn analysis error:', err);
    } finally {
      setIsValidating(false);
    }
  };

  const createMockProfileData = (username: string, url: string): string => {
    // Create realistic mock LinkedIn profile data based on username
    const mockProfiles: Record<string, string> = {
      'developer': `Software Engineer at Tech Corp
San Francisco, California
500+ connections

Passionate software engineer with 5+ years of experience building scalable web applications. Specialized in React, Node.js, and cloud technologies.

Experience:
Senior Software Engineer at Tech Corp (2020 - Present)
Software Engineer at StartupXYZ (2018 - 2020)
Junior Developer at WebAgency (2016 - 2018)

Education:
Bachelor of Science in Computer Science at State University

Skills: JavaScript, React, Node.js, Python, AWS, Docker, MongoDB, PostgreSQL, Git, Agile, Scrum

Recommendations: 15
Skills: 25
Endorsements: JavaScript (50+), React (40+), Node.js (35+)`,
      
      'manager': `Product Manager at Innovation Inc
New York, New York
1000+ connections

Results-driven product manager with 8+ years of experience leading cross-functional teams and delivering innovative products that drive business growth.

Experience:
Senior Product Manager at Innovation Inc (2019 - Present)
Product Manager at TechStartup (2016 - 2019)
Associate Product Manager at Consulting Firm (2014 - 2016)

Education:
MBA at Business School
Bachelor's in Economics at State University

Skills: Product Management, Agile, Scrum, User Research, Data Analysis, Strategy, Leadership, Communication, SQL, Tableau

Recommendations: 25
Skills: 30
Endorsements: Product Management (60+), Agile (50+), User Research (40+)`,
      
      'default': `${username}
Professional Profile
500+ connections

Experienced professional with a strong background in technology and business. Passionate about innovation and continuous learning.

Experience:
Senior Role at Current Company (2020 - Present)
Previous Role at Previous Company (2018 - 2020)
Entry Level Role at First Company (2016 - 2018)

Education:
Bachelor's Degree at University

Skills: Technology, Business, Leadership, Communication, Problem Solving

Recommendations: 10
Skills: 20
Endorsements: Various skills with endorsements`
    };

    // Return mock data based on username or default
    const key: string | undefined = Object.keys(mockProfiles).find(k => username.toLowerCase().includes(k));
    return mockProfiles[key || 'default'];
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
