import React, { useState } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import { Send, Hash, FileText, CheckCircle2 } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const [targetSubreddit, setTargetSubreddit] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  const maxTitleLength = 300;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!targetSubreddit.trim() || !title.trim() || !content.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setIsPublishing(true);
    const loadingToast = toast.loading('Sending Draft to Bridge...');

    try {
      const payload = {
        targetSubreddit: targetSubreddit.replace(/^r\//, '').trim(),
        title: title.trim(),
        content: content.trim()
      };

      // Hit our internal Node.js SaaS orchestration proxy
      const response = await axios.post('http://localhost:3001/api/posts/schedule', payload);

      if (response.data.success) {
        toast.success('Bridged via Devvit Sandbox Success', { id: loadingToast });
        // Optional: clear form
        setTargetSubreddit('');
        setTitle('');
        setContent('');
      } else {
        toast.error('Unexpected response from bridge.', { id: loadingToast });
      }
    } catch (error: any) {
      console.error('Publishing error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Failed to connect to bridge.';
      toast.error(`Error: ${errorMsg}`, { id: loadingToast });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <Toaster position="top-right" />
      
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center gap-3">
            <Send className="w-10 h-10 text-orange-500" />
            B2B Reddit Publisher
          </h1>
          <p className="mt-3 text-lg text-slate-600">
            Securely bridge your drafts to the Devvit native execution sandbox.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          <form onSubmit={handlePublish} className="p-8 space-y-8">
            
            {/* Subreddit Input */}
            <div>
              <label htmlFor="subreddit" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <Hash className="w-4 h-4 text-slate-400" />
                Target Subreddit
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-slate-500 sm:text-sm font-medium">r/</span>
                </div>
                <input
                  type="text"
                  id="subreddit"
                  className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-8 sm:text-sm border-slate-300 rounded-lg bg-slate-50 p-3 transition-colors outline-none border focus:bg-white"
                  placeholder="saas, startup, cto..."
                  value={targetSubreddit}
                  onChange={(e) => setTargetSubreddit(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Title Input */}
            <div>
              <div className="flex justify-between mb-2">
                <label htmlFor="title" className="block text-sm font-semibold text-slate-700">
                  Post Title
                </label>
                <span className={`text-xs font-medium ${title.length > maxTitleLength ? 'text-red-500' : 'text-slate-400'}`}>
                  {title.length} / {maxTitleLength}
                </span>
              </div>
              <input
                type="text"
                id="title"
                className="focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-slate-300 rounded-lg bg-slate-50 p-3 transition-colors outline-none border focus:bg-white"
                placeholder="Write an engaging title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={maxTitleLength}
                required
              />
            </div>

            {/* Content Textarea */}
            <div>
              <label htmlFor="content" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" />
                Post Body (Markdown Supported)
              </label>
              <textarea
                id="content"
                rows={8}
                className="focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-slate-300 rounded-lg bg-slate-50 p-3 transition-colors outline-none border focus:bg-white font-mono text-sm leading-relaxed"
                placeholder="Write your B2B insight here. Markdown formatting is fully supported..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            {/* Submit Action */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center text-sm text-slate-500">
                <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
                Auth: Managed via Devvit Sandbox
              </div>
              <button
                type="submit"
                disabled={isPublishing || title.length > maxTitleLength}
                className={`inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white transition-all shadow-md
                  ${isPublishing 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : 'bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 hover:shadow-lg hover:-translate-y-0.5'
                  }`}
              >
                {isPublishing ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending to Bridge...
                  </>
                ) : (
                  'Publish Live to Reddit'
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
