import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchEducationDataFromSupabase, saveEducationBookmarkToSupabase, saveEducationCertificateToSupabase, saveContentSubmissionToSupabase } from '../lib/supabaseService';
import type { EducationalArticle, EducationCourse, EducationQuiz, EducationBookmark, EducationCertificate, EducationResearchUpdate, EducationHealthNews, ContentSubmission } from '../types';
import {
  BookOpen,
  Search,
  Award,
  Sparkles,
  GraduationCap,
  Microscope,
  Newspaper,
  Bookmark,
  Brain,
  ShieldCheck,
  ClipboardList,
  HeartPulse,
  BookMarked,
  CheckCircle2,
  PlayCircle,
} from 'lucide-react';

const defaultCourses: EducationCourse[] = [
  { id: 'course-1', title: 'Understanding Sickle Cell Disease', subtitle: 'Foundations for patients and families', category: 'Basics', level: 'Beginner', lessonsCount: 8, durationHours: 2, progressPercent: 72, description: 'Learn what sickle cell disease is, common symptoms, and self-management basics.', tags: ['Basics', 'Home Care', 'Nigeria'], audience: 'Patients', isFeatured: true },
  { id: 'course-2', title: 'Hydration and Pain Prevention', subtitle: 'Practical daily habits for staying well', category: 'Hydration', level: 'Intermediate', lessonsCount: 7, durationHours: 3, progressPercent: 46, description: 'Explore how water, heat, and environmental factors can shape pain crises.', tags: ['Hydration', 'Pain', 'Prevention'], audience: 'Caregivers' },
  { id: 'course-3', title: 'Hydroxyurea and Medication Adherence', subtitle: 'Evidence-based medicine learning', category: 'Medication', level: 'Advanced', lessonsCount: 10, durationHours: 4, progressPercent: 28, description: 'Understand hydroxyurea, adherence, and what questions to ask your clinician.', tags: ['Medication', 'Hydroxyurea', 'Adherence'], audience: 'Healthcare Professionals' },
];

const defaultQuizzes: EducationQuiz[] = [
  { id: 'quiz-1', title: 'Myth or Fact', category: 'Myths', question: 'Sickle cell disease is contagious.', options: ['True', 'False'], correctAnswer: 'False', explanation: 'Sickle cell disease is inherited and is not spread by contact.', difficulty: 'Beginner', durationMinutes: 3 },
  { id: 'quiz-2', title: 'Pain Crisis Basics', category: 'Pain', question: 'What is a common self-care action during a pain crisis?', options: ['Ignore symptoms', 'Drink fluids and rest', 'Stop all medication', 'Avoid medical help'], correctAnswer: 'Drink fluids and rest', explanation: 'Rest and hydration are part of supportive care, though medical advice may still be needed.', difficulty: 'Intermediate', durationMinutes: 4 },
];

export const EducationAcademyModule: React.FC = () => {
  const { articles, userProfile } = useApp();
  const [courses, setCourses] = useState<EducationCourse[]>(defaultCourses);
  const [quizzes, setQuizzes] = useState<EducationQuiz[]>(defaultQuizzes);
  const [research, setResearch] = useState<EducationResearchUpdate[]>([]);
  const [news, setNews] = useState<EducationHealthNews[]>([]);
  const [bookmarks, setBookmarks] = useState<EducationBookmark[]>([]);
  const [certificates, setCertificates] = useState<EducationCertificate[]>([]);
  const [submissions, setSubmissions] = useState<ContentSubmission[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'academy' | 'research' | 'news' | 'quiz' | 'community'>('academy');

  useEffect(() => {
    const load = async () => {
      const remote = await fetchEducationDataFromSupabase();
      if (!remote) return;
      if (remote.courses?.length) setCourses(remote.courses as EducationCourse[]);
      if (remote.quizzes?.length) setQuizzes(remote.quizzes as EducationQuiz[]);
      if (remote.research?.length) setResearch(remote.research as EducationResearchUpdate[]);
      if (remote.news?.length) setNews(remote.news as EducationHealthNews[]);
      if (remote.bookmarks?.length) setBookmarks(remote.bookmarks as EducationBookmark[]);
      if (remote.certificates?.length) setCertificates(remote.certificates as EducationCertificate[]);
      if (remote.submissions?.length) setSubmissions(remote.submissions as ContentSubmission[]);
    };
    void load();
  }, []);

  const filteredArticles = useMemo(() => articles.filter((article) => {
    const q = searchQuery.toLowerCase();
    return !q || article.title.toLowerCase().includes(q) || article.summary.toLowerCase().includes(q) || article.category.toLowerCase().includes(q);
  }), [articles, searchQuery]);

  const addBookmark = async (item: EducationalArticle) => {
    const bookmark: EducationBookmark = {
      id: `bookmark-${Date.now()}`,
      userId: userProfile.id,
      itemType: 'article',
      itemId: item.id,
      title: item.title,
      category: item.category,
      createdAt: new Date().toISOString(),
    };
    setBookmarks((prev) => [bookmark, ...prev]);
    await saveEducationBookmarkToSupabase(bookmark);
  };

  const awardCertificate = async () => {
    const certificate: EducationCertificate = {
      id: `cert-${Date.now()}`,
      userId: userProfile.id,
      title: 'Course Completion Certificate',
      issuedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      level: 'Beginner',
    };
    setCertificates((prev) => [certificate, ...prev]);
    await saveEducationCertificateToSupabase(certificate);
  };

  const submitResource = async () => {
    const submission: ContentSubmission = {
      id: `submission-${Date.now()}`,
      submittedBy: userProfile.name,
      title: 'New education resource',
      type: 'Educational Resource',
      summary: 'Shared from the academy workspace for editorial review.',
      status: 'Pending Review',
      submittedAt: new Date().toISOString(),
    };
    setSubmissions((prev) => [submission, ...prev]);
    await saveContentSubmissionToSupabase(submission);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-950 via-slate-900 to-emerald-950 p-6 text-white shadow-lg dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.3em] text-sky-200"><GraduationCap className="h-4 w-4" /> Education Academy</div>
            <h2 className="mt-2 text-2xl font-black">Sickle Cell Education Hub & Research Centre</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">Trustworthy, evidence-informed learning for patients, parents, caregivers, teachers, clinicians, and the broader public in Nigeria.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['academy','research','news','quiz','community'].map((item) => (
              <button key={item} onClick={() => setSelectedTab(item as any)} className={`rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-wide ${selectedTab === item ? 'bg-white text-slate-900' : 'bg-white/15 text-white'}`}>
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Continue Learning', value: 'Hydration Basics', icon: <BookOpen className="h-4 w-4 text-sky-600" /> },
          { label: 'Learning Progress', value: '72%', icon: <GraduationCap className="h-4 w-4 text-emerald-600" /> },
          { label: 'Certificates', value: `${certificates.length}`, icon: <Award className="h-4 w-4 text-violet-600" /> },
          { label: 'Bookmarks', value: `${bookmarks.length}`, icon: <Bookmark className="h-4 w-4 text-amber-600" /> },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{card.label}</p>
              {card.icon}
            </div>
            <p className="mt-3 text-xl font-black text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search articles, videos, research, FAQs, and courses" className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm dark:border-slate-600 dark:bg-slate-900" />
        </div>
      </div>

      {selectedTab === 'academy' && (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><BookOpen className="h-4 w-4 text-sky-600" /> Recommended courses</div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {courses.map((course) => (
                  <div key={course.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-slate-500"><span>{course.level}</span><span>{course.lessonsCount} lessons</span></div>
                    <h3 className="mt-2 text-sm font-black text-slate-900 dark:text-white">{course.title}</h3>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{course.description}</p>
                    <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-700"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${course.progressPercent}%` }} /></div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500"><span>{course.audience}</span><button onClick={awardCertificate} className="font-bold text-sky-600">Complete</button></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Brain className="h-4 w-4 text-violet-600" /> AI learning recommendation</div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">For today’s support, we recommend a short lesson on hydroxyurea, hydration habits, and ways to spot a pain crisis early. This is educational guidance, not medical diagnosis.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ClipboardList className="h-4 w-4 text-emerald-600" /> Learning paths</div>
              <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300">
                {['Beginner','Intermediate','Advanced','Parent & Caregiver','Children','Teenagers','Healthcare Professionals','Teachers & Schools'].map((path) => <div key={path} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">{path}</div>)}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><HeartPulse className="h-4 w-4 text-rose-600" /> Today’s learning tip</div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Use warm fluids and comfortable clothing during cool weather to reduce the chance of a pain flare. Seek care early if you have breathing problems or severe pain.</p>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'research' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Microscope className="h-4 w-4 text-violet-600" /> Research Centre</div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(research.length ? research : [{ id: 'r1', title: 'Gene therapy and sickle cell disease', category: 'Gene Therapy' as const, summary: 'Research is ongoing and should be discussed with a specialist.', evidenceLevel: 'Ongoing research' as const, relevanceForNigeria: 'Potential future access pathways in Nigeria.', date: '2026-07-26' }]).map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500">{item.evidenceLevel}</p><h3 className="mt-2 text-sm font-black text-slate-900 dark:text-white">{item.title}</h3><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{item.summary}</p></div>)}
          </div>
        </div>
      )}

      {selectedTab === 'news' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Newspaper className="h-4 w-4 text-emerald-600" /> Health News</div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(news.length ? news : [{ id: 'n1', title: 'World Sickle Cell Day awareness campaign', issuer: 'Nigerian Sickle Cell Support Network', category: 'World Sickle Cell Day' as const, summary: 'Community awareness and screening campaigns are expanding across Nigeria.', publishedAt: '2026-07-26' }]).map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900"><h3 className="text-sm font-black text-slate-900 dark:text-white">{item.title}</h3><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{item.summary}</p></div>)}
          </div>
        </div>
      )}

      {selectedTab === 'quiz' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-sky-600" /> Interactive quizzes</div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{quiz.category}</p>
                <h3 className="mt-2 text-sm font-black text-slate-900 dark:text-white">{quiz.question}</h3>
                <div className="mt-3 space-y-2">
                  {quiz.options.map((option) => <div key={option} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-800">{option}</div>)}
                </div>
                <div className="mt-3 text-xs text-slate-600 dark:text-slate-300">Answer: {quiz.correctAnswer}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'community' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Bookmark className="h-4 w-4 text-amber-600" /> Bookmarks</div>
            <div className="mt-4 space-y-2">
              {bookmarks.length ? bookmarks.map((bookmark) => <div key={bookmark.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900">{bookmark.title}</div>) : <p className="text-sm text-slate-500">Save articles, videos, and research for later here.</p>}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><BookMarked className="h-4 w-4 text-sky-600" /> Submit resource</div>
            <div className="mt-4 space-y-3">
              <button onClick={submitResource} className="rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white">Submit educational resource for review</button>
              {submissions.length ? submissions.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.status}</p></div>) : <p className="text-sm text-slate-500">Experts can submit resources for editorial review.</p>}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><PlayCircle className="h-4 w-4 text-sky-600" /> Learning content library</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {filteredArticles.map((article) => (
            <div key={article.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{article.category}</p>
                <button onClick={() => addBookmark(article)} className="rounded-full bg-white p-2 shadow-sm dark:bg-slate-800"><Bookmark className="h-3.5 w-3.5 text-amber-600" /></button>
              </div>
              <h3 className="mt-2 text-sm font-black text-slate-900 dark:text-white">{article.title}</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{article.summary}</p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500"><span>{article.readTimeMinutes} min read</span><span className="font-bold text-emerald-600">Verified</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
