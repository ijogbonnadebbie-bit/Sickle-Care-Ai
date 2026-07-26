import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, BookOpen, Newspaper, Lightbulb, ChevronRight, RefreshCw } from 'lucide-react';

export const AiSummaryTipsWidget: React.FC = () => {
  const { breakthroughs, articles, healthScore, userProfile, setActiveTab } = useApp();
  const [activeTab, setWidgetTab] = useState<'ai' | 'tip' | 'news'>('ai');
  const [isGenerating, setIsGenerating] = useState(false);

  const educationalTip = articles[0] || {
    title: 'Rainy Season Crisis Prevention for Nigerian Warriors',
    summary: 'Sudden temperature drops in South-West and South-East Nigeria trigger peripheral vasospasms. Always wear thick socks, drink warm water, and avoid cold baths after heavy rainfall.',
    category: 'Weather & Climate',
  };

  const latestNews = breakthroughs[0] || {
    title: 'CASGEVY & Lyfgenia Gene Therapies Regional Expansion',
    source: 'National Institute for Medical Research (NIMR Yaba)',
    date: '2026-07-10',
    summary: 'Nigerian medical centers partnering to build regional stem cell facilities for curative gene editing.',
  };

  const handleRefreshAiSummary = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 1200);
  };

  return (
    <div id="widget-ai-summary-tips" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      {/* Header Tabs */}
      <div>
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setWidgetTab('ai')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'ai'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Health Summary
            </button>
            <button
              onClick={() => setWidgetTab('tip')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'tip'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" /> Today's Tip
            </button>
            <button
              onClick={() => setWidgetTab('news')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'news'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" /> Scientific News
            </button>
          </div>

          {activeTab === 'ai' && (
            <button
              onClick={handleRefreshAiSummary}
              className={`p-1.5 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 rounded-lg transition-all ${
                isGenerating ? 'animate-spin' : ''
              }`}
              title="Regenerate AI Health Assessment"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* AI Health Summary Tab */}
        {activeTab === 'ai' && (
          <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-purple-900 dark:text-purple-300">
              <span className="flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Gemini AI Personalised Health Assessment
              </span>
              <span className="text-[10px] bg-purple-200 dark:bg-purple-900 px-2 py-0.5 rounded">
                Health Score: {healthScore}/100
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Hello {userProfile.name.split(' ')[0]}! Your current hydration level is steady at 2.50L. Given Lagos rainy weather humidity, you have a slight risk of cold-induced vasospasms. Your Hydroxyurea adherence is 100% and your baseline Hb is stable at 8.2 g/dL. Keep up warm fluids and 8 hours rest tonight.
            </p>
          </div>
        )}

        {/* Today's Educational Tip Tab */}
        {activeTab === 'tip' && (
          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-300">
              <span className="flex items-center gap-1">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                {educationalTip.title}
              </span>
              <span className="text-[10px] bg-amber-200 dark:bg-amber-900 px-2 py-0.5 rounded">
                {educationalTip.category}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {educationalTip.summary}
            </p>
          </div>
        )}

        {/* Scientific News Tab */}
        {activeTab === 'news' && (
          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-blue-900 dark:text-blue-300">
              <span className="flex items-center gap-1">
                <Newspaper className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                {latestNews.title}
              </span>
              <span className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold">{latestNews.date}</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {latestNews.summary}
            </p>
            <div className="text-[10px] font-bold text-blue-800 dark:text-blue-300">
              Source: {latestNews.source}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 text-right">
        <button
          onClick={() => setActiveTab('education')}
          className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
        >
          Explore All Articles & Research <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
