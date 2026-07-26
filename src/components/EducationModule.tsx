import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BookOpen,
  Search,
  Award,
  CheckCircle2,
  Share2,
  FileText,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const EducationModule: React.FC = () => {
  const { articles, breakthroughs } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);

  const categories = [
    'All',
    'Basics',
    'Complications',
    'Nutrition',
    'Pregnancy',
    'Children',
    'School & Work',
  ];

  const filteredArticles = articles.filter((art) => {
    const matchesCategory = selectedCategory === 'All' || art.category === selectedCategory;
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-600" /> Medical Education Library & Scientific Breakthroughs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Evidence-based SCD knowledge, Hydroxyurea guides, CRISPR research, and WHO / Nigerian FMoH policy updates.
          </p>
        </div>
      </div>

      {/* Breakthrough Research Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-purple-300 uppercase tracking-wider">
          <Award className="w-4 h-4 text-purple-400" /> Scientific Breakthroughs & Clinical Trials 2026
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {breakthroughs.map((news) => (
            <div
              key={news.id}
              className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 text-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-purple-500/30 text-purple-200 font-extrabold text-[10px]">
                  {news.category}
                </span>
                <span className="text-[10px] text-slate-300">{news.date}</span>
              </div>
              <h3 className="font-bold text-sm text-white">{news.title}</h3>
              <p className="text-slate-200 text-[11px] leading-relaxed">{news.summary}</p>
              <div className="pt-2 border-t border-white/10 text-[10px] text-sky-300 font-semibold">
                🇳🇬 Nigeria Context: {news.relevanceForNigeria}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search Bar & Category Filters */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Hydroxyurea, Acute Chest Syndrome, Pregnancy, Folate, Gene Therapy..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Article List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredArticles.map((art) => (
          <div
            key={art.id}
            onClick={() => setSelectedArticle(art)}
            className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs hover:border-sky-300 transition-all cursor-pointer space-y-3 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                  {art.category}
                </span>
                <span>{art.readTimeMinutes} min read</span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2 leading-snug">
                {art.title}
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {art.summary}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified by {art.verifiedByDoctor}
              </span>
              <span className="text-sky-600 dark:text-sky-400 font-bold">Read Full Article →</span>
            </div>
          </div>
        ))}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="px-2.5 py-1 rounded bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 text-xs font-bold">
                {selectedArticle.category}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
              >
                Close ✕
              </button>
            </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedArticle.title}</h2>

            <div className="text-xs text-slate-700 dark:text-slate-300 space-y-3 whitespace-pre-wrap leading-relaxed">
              {selectedArticle.content}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Key Medical Takeaways:</h4>
              <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                {selectedArticle.keyTakeaways.map((take, idx) => (
                  <li key={idx}>{take}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
