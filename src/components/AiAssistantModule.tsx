import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { buildAssistantReply, buildHealthSnapshot } from '../lib/aiAssistant';
import {
  Bot,
  Send,
  AlertTriangle,
  Sparkles,
  HelpCircle,
  FileText,
  User,
  Zap,
  Activity,
  Volume2,
  Copy,
  Check,
  Printer,
  RefreshCw,
  Info,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  Droplets,
  Award,
  Mic,
  Paperclip,
  CalendarDays,
  Target,
} from 'lucide-react';

type AiTab = 'home' | 'chat' | 'risk' | 'doctor' | 'labs';

type ChatMessage = { role: 'user' | 'assistant'; text: string; redFlag?: boolean; timestamp?: string };

export const AiAssistantModule: React.FC = () => {
  const {
    userProfile,
    triggerEmergencySOS,
    addNotification,
    waterIntakeLiters,
    waterGoalLiters,
    medications,
    painHistory,
    labResults,
    appointments,
    dailyCheckins,
    healthScore,
    journalEntries,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AiTab>('home');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Hello ${userProfile.name || 'Warrior'} 👋 I am your SickleCare AI Health Assistant.

I help you understand your health plan, explain education topics, prepare for appointments, and guide you toward safe next steps. I do not diagnose illness or replace your doctors.

Try one of the quick prompts below or ask me anything about your care plan.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [language, setLanguage] = useState<'English' | 'Hausa' | 'Yoruba' | 'Igbo' | 'Pidgin'>('English');
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [riskInputs, setRiskInputs] = useState({
    hydrationLitres: 3.0,
    painScore: 2,
    sleepHours: 7,
    weatherTemp: 32,
    weatherHumidity: 70,
    hbLevel: 8.2,
    stressLevel: 'Moderate',
  });
  const [loadingRisk, setLoadingRisk] = useState(false);
  const [riskResult, setRiskResult] = useState<{ wellnessScore: number; crisisRiskLevel: 'LOW' | 'MODERATE' | 'HIGH'; riskFactors: string[]; recommendations: string[] } | null>(null);

  const [doctorInputs, setDoctorInputs] = useState({
    recentCrisisCount: 1,
    avgPainScore: 3,
    currentMeds: 'Hydroxyurea 1000mg, Folic Acid 5mg, Proguanil 100mg',
    recentHb: '8.2 g/dL',
    primaryConcerns: 'Fatigue during rainy season weather changes and joint stiffness',
  });
  const [loadingDoctor, setLoadingDoctor] = useState(false);
  const [doctorQuestions, setDoctorQuestions] = useState<string[] | null>(null);

  const [labText, setLabText] = useState('');
  const [labCategory, setLabCategory] = useState('Full Blood Count (FBC) & Electrophoresis');
  const [loadingLab, setLoadingLab] = useState(false);
  const [labAnalysis, setLabAnalysis] = useState<{ summary: string; keyFindings: string[]; clinicalSignificance: string; questionsForDoctor: string[] } | null>(null);

  const healthSnapshot = useMemo(() => buildHealthSnapshot({
    hydrationLiters: waterIntakeLiters,
    waterGoalLiters: waterGoalLiters,
    medicationCount: medications.length,
    medicationsTakenToday: medications.filter((med) => med.takenToday).length,
    latestPainScore: painHistory[0]?.score ?? 0,
    latestLabHb: labResults[0]?.haemoglobin ?? null,
    latestRetic: labResults[0]?.reticulocytesPct ?? null,
    nextAppointment: appointments[0]?.date ?? null,
    healthScore,
    sleepHours: dailyCheckins[0]?.sleepHours ?? 7,
    moodScore: dailyCheckins[0]?.scores?.overallWellnessScore ? Math.round(dailyCheckins[0].scores.overallWellnessScore / 20) : 3,
    location: userProfile.location,
    username: userProfile.name,
    genotype: userProfile.genotype,
    bloodGroup: userProfile.bloodGroup,
  }), [appointments, dailyCheckins, healthScore, labResults, medications, painHistory, userProfile.bloodGroup, userProfile.genotype, userProfile.location, userProfile.name, waterGoalLiters, waterIntakeLiters]);

  const assistantHomeSummary = useMemo(() => buildAssistantReply('show me my health summary', healthSnapshot), [healthSnapshot]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    if (!textToSend) setInputMessage('');
    const userMsg: ChatMessage = {
      role: 'user',
      text: attachmentName ? `${text}\n\n[Attachment: ${attachmentName}]` : text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setAttachmentName(null);
    setLoadingChat(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages,
          userProfile,
          context: { healthSnapshot },
        }),
      });

      const data = await res.json();
      const reply = data.response || assistantHomeSummary.response;
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: reply,
          redFlag: data.redFlagAlert || false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      console.error(err);
      const fallbackReply = buildAssistantReply(text, healthSnapshot);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: fallbackReply.response,
          redFlag: fallbackReply.redFlagAlert,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSpeakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      addNotification('Reading response aloud...');
    } else {
      addNotification('Text-to-speech is not supported in this browser.');
    }
  };

  const handleCopyMessage = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    addNotification('Text copied to clipboard.');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleVoiceInput = () => {
    const SpeechRecognitionCtor = (window as Window & typeof globalThis & { webkitSpeechRecognition?: any; SpeechRecognition?: any }).SpeechRecognition || (window as Window & typeof globalThis & { webkitSpeechRecognition?: any; SpeechRecognition?: any }).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      addNotification('Voice input is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-NG';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event: { results: ArrayLike<{ transcript: string }> }) => {
      const transcript = Array.from(event.results).map((item) => item[0]?.transcript || '').join(' ');
      setInputMessage(transcript);
      addNotification('Voice input captured.');
    };
    recognition.onerror = () => addNotification('Voice input could not be started.');
    recognition.start();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    addNotification(`Attachment ready: ${file.name}`);
  };

  const handleCalculateRisk = async () => {
    setLoadingRisk(true);
    try {
      const res = await fetch('/api/ai/health-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(riskInputs),
      });
      const data = await res.json();
      setRiskResult(data);
      addNotification('Daily wellness assessment complete.');
    } catch (err) {
      console.error(err);
      addNotification('Calculated fallback risk assessment.');
    } finally {
      setLoadingRisk(false);
    }
  };

  const handleGenerateDoctorQuestions = async () => {
    setLoadingDoctor(true);
    try {
      const res = await fetch('/api/ai/doctor-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doctorInputs),
      });
      const data = await res.json();
      setDoctorQuestions(data.questions || []);
      addNotification('Generated tailored questions for your doctor visit.');
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDoctor(false);
    }
  };

  const handleAnalyzeLab = async () => {
    if (!labText.trim()) return;
    setLoadingLab(true);
    try {
      const res = await fetch('/api/ai/lab-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ labText, labType: labCategory }),
      });
      const data = await res.json();
      setLabAnalysis(data.analysis);
      addNotification('Lab report educational breakdown generated.');
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLab(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-sky-800/60 bg-gradient-to-r from-slate-900 via-sky-950 to-teal-950 p-5 text-white shadow-lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-sky-500/30 bg-sky-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                <span className="inline-flex items-center gap-1"><Bot className="h-3 w-3 text-sky-400" /> SickleCare AI Companion</span>
              </span>
              <span className="rounded border border-teal-500/30 bg-teal-500/20 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                Evidence-informed · Supportive · Safe
              </span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">Intelligent Health Assistant</h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
              Your central intelligence layer for education, coaching, trend review, appointment preparation, lab understanding, and safe support for Sickle Cell care in Nigeria.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={triggerEmergencySOS} className="flex items-center gap-1.5 rounded-xl border border-rose-400 bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-md transition hover:bg-rose-500">
              <AlertTriangle className="h-4 w-4 animate-bounce" /> Emergency SOS
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-700/80 pt-3">
          <button onClick={() => setActiveTab('home')} className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${activeTab === 'home' ? 'bg-sky-500 text-white shadow-md' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}><Bot className="h-4 w-4" /> AI Home</button>
          <button onClick={() => setActiveTab('chat')} className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${activeTab === 'chat' ? 'bg-sky-500 text-white shadow-md' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}><Bot className="h-4 w-4 text-sky-200" /> Chat & Coaching</button>
          <button onClick={() => setActiveTab('risk')} className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${activeTab === 'risk' ? 'bg-teal-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}><Activity className="h-4 w-4 text-teal-200" /> Risk Review</button>
          <button onClick={() => setActiveTab('doctor')} className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${activeTab === 'doctor' ? 'bg-purple-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}><HelpCircle className="h-4 w-4 text-purple-200" /> Appointment Prep</button>
          <button onClick={() => setActiveTab('labs')} className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${activeTab === 'labs' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}><FileText className="h-4 w-4 text-emerald-200" /> Lab Explainer</button>
        </div>
      </div>

      {activeTab === 'home' && (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Sparkles className="h-4 w-4 text-amber-500" /> Today’s health summary</h3>
                  <p className="mt-1 text-xs text-slate-500">A personalised overview created from your current care data.</p>
                </div>
                <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[10px] font-bold text-sky-700">{language}</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Hydration</p>
                  <p className="mt-1 text-xl font-black text-sky-700 dark:text-sky-300">{waterIntakeLiters.toFixed(1)}L / {waterGoalLiters.toFixed(1)}L</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Medications</p>
                  <p className="mt-1 text-xl font-black text-emerald-700 dark:text-emerald-300">{medications.filter((med) => med.takenToday).length}/{medications.length} marked</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Pain</p>
                  <p className="mt-1 text-xl font-black text-rose-700 dark:text-rose-300">{painHistory[0]?.score ?? 0}/10</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Health score</p>
                  <p className="mt-1 text-xl font-black text-violet-700 dark:text-violet-300">{healthScore}/100</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Target className="h-4 w-4 text-emerald-600" /> Suggested actions</h3>
              <div className="mt-4 space-y-2">
                {assistantHomeSummary.suggestedActions.map((action) => (
                  <div key={action} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">{action}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><HeartPulse className="h-4 w-4 text-rose-600" /> AI insight</h3>
              <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm text-violet-900 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
                <p>{assistantHomeSummary.response}</p>
              </div>
              <div className="mt-3 grid gap-2">
                {assistantHomeSummary.insightCards.map((card) => (
                  <div key={card.title} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{card.title}</span>
                      <span className={`text-[11px] font-bold ${card.tone === 'good' ? 'text-emerald-600' : card.tone === 'warning' ? 'text-amber-600' : 'text-slate-500'}`}>{card.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><CalendarDays className="h-4 w-4 text-sky-600" /> Quick prompts</h3>
                <select value={language} onChange={(e) => setLanguage(e.target.value as typeof language)} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900">
                  <option value="English">English</option>
                  <option value="Hausa">Hausa</option>
                  <option value="Yoruba">Yoruba</option>
                  <option value="Igbo">Igbo</option>
                  <option value="Pidgin">Pidgin</option>
                </select>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {assistantHomeSummary.quickPrompts.map((prompt) => (
                  <button key={prompt} onClick={() => { setActiveTab('chat'); void handleSendMessage(prompt); }} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">{prompt}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {[
                'I have chest pain, fever, and shortness of breath',
                'What West African foods are highest in natural folate?',
                'How can I protect my hydration in hot weather?',
                'What should I ask my doctor about hydroxyurea?',
              ].map((promptText) => (
                <button key={promptText} onClick={() => handleSendMessage(promptText)} className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-sky-50 dark:border-slate-600 dark:bg-slate-700/70 dark:text-slate-200">{promptText}</button>
              ))}
            </div>

            <div className="mt-4 h-[420px] space-y-4 overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-3 text-xs ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-teal-700 text-white shadow-xs"><Bot className="h-4 w-4" /></div>}
                  <div className={`max-w-2xl rounded-2xl p-4 whitespace-pre-wrap shadow-sm ${msg.role === 'user' ? 'rounded-br-xs bg-sky-600 text-white' : msg.redFlag ? 'rounded-bl-xs border-2 border-rose-500 bg-rose-50 text-slate-900 dark:bg-rose-950/70 dark:text-slate-100' : 'rounded-bl-xs border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
                    {msg.redFlag && <div className="mb-2 flex items-center justify-between rounded-xl bg-rose-600 px-2.5 py-2 text-[10px] font-bold text-white"><span className="flex items-center gap-1.5"><AlertTriangle className="h-4 w-4 animate-pulse" /> Red flag notice</span><button onClick={triggerEmergencySOS} className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase text-rose-700">Emergency</button></div>}
                    <p className="leading-relaxed">{msg.text}</p>
                    {msg.role === 'assistant' && <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400 dark:border-slate-700">
                      <span>🕒 {msg.timestamp || 'Just now'}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleSpeakText(msg.text)} className="flex items-center gap-1 font-bold hover:text-sky-600"><Volume2 className="h-3.5 w-3.5 text-sky-500" /> Read</button>
                        <button onClick={() => handleCopyMessage(msg.text, idx)} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200">{copiedIndex === idx ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}{copiedIndex === idx ? 'Copied' : 'Copy'}</button>
                      </div>
                    </div>}
                  </div>
                  {msg.role === 'user' && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white shadow-xs"><User className="h-4 w-4" /></div>}
                </div>
              ))}
              {loadingChat && <div className="flex items-center gap-2 p-2 text-xs font-bold text-sky-600 dark:text-sky-400"><Bot className="h-4 w-4 animate-spin" /> SickleCare AI is preparing a safe educational response...</div>}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><Paperclip className="h-3.5 w-3.5" /> Attach</button>
              <button onClick={handleVoiceInput} className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><Mic className="h-3.5 w-3.5" /> Voice</button>
              {attachmentName && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">{attachmentName}</span>}
            </div>
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />

            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="mt-3 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
              <input type="text" value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} placeholder="Ask about symptoms, hydration, nutrition, appointments, or lab questions..." className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
              <button type="submit" disabled={loadingChat} className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-6 py-3 text-xs font-extrabold text-white shadow-md transition hover:bg-sky-700 disabled:opacity-50"><Send className="h-4 w-4" /> Send</button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
            <div className="flex items-start gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" /><p><strong>Educational disclaimer:</strong> SickleCare AI provides education, coaching, and support. It does not diagnose illness or replace your doctor. Seek urgent medical attention for chest pain, breathing difficulty, stroke-like symptoms, fever, or severe pain.</p></div>
          </div>
        </div>
      )}

      {activeTab === 'risk' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 animate-in fade-in">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2"><Activity className="h-4 w-4 text-teal-600" /> Daily wellness input</h3>
            <div className="space-y-3 text-xs">
              <div><div className="mb-1 flex justify-between font-bold text-slate-700 dark:text-slate-300"><span>Hydration intake (L)</span><span className="text-sky-600 font-extrabold">{riskInputs.hydrationLitres} L</span></div><input type="range" min="1.0" max="5.0" step="0.25" value={riskInputs.hydrationLitres} onChange={(e) => setRiskInputs({ ...riskInputs, hydrationLitres: parseFloat(e.target.value) })} className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-600 dark:bg-slate-700" /></div>
              <div><div className="mb-1 flex justify-between font-bold text-slate-700 dark:text-slate-300"><span>Current pain level</span><span className="text-rose-600 font-extrabold">{riskInputs.painScore}/10</span></div><input type="range" min="0" max="10" step="1" value={riskInputs.painScore} onChange={(e) => setRiskInputs({ ...riskInputs, painScore: parseInt(e.target.value) })} className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-rose-600 dark:bg-slate-700" /></div>
              <div><div className="mb-1 flex justify-between font-bold text-slate-700 dark:text-slate-300"><span>Sleep last night (hrs)</span><span className="text-purple-600 font-extrabold">{riskInputs.sleepHours} hrs</span></div><input type="range" min="3" max="12" step="0.5" value={riskInputs.sleepHours} onChange={(e) => setRiskInputs({ ...riskInputs, sleepHours: parseFloat(e.target.value) })} className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-purple-600 dark:bg-slate-700" /></div>
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Ambient weather temperature (°C)</label><input type="number" value={riskInputs.weatherTemp} onChange={(e) => setRiskInputs({ ...riskInputs, weatherTemp: parseInt(e.target.value) || 30 })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Recent haemoglobin (g/dL)</label><input type="number" step="0.1" value={riskInputs.hbLevel} onChange={(e) => setRiskInputs({ ...riskInputs, hbLevel: parseFloat(e.target.value) || 8.0 })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
              <button onClick={handleCalculateRisk} disabled={loadingRisk} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-3 text-xs font-extrabold text-white shadow-md transition hover:bg-teal-700 disabled:opacity-50">
                {loadingRisk ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {loadingRisk ? 'Evaluating...' : 'Run wellness review'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            {!riskResult ? <div className="rounded-2xl border-2 border-dashed border-slate-200 py-16 text-center dark:border-slate-700"><Activity className="mx-auto h-10 w-10 animate-pulse text-teal-500" /><h4 className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-300">Ready to review your daily wellness indicators</h4><p className="mx-auto mt-2 max-w-sm text-xs text-slate-400">A quick educational overview will appear here with supportive reminders and gentle next steps.</p></div> : <div className="space-y-5"><div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 to-teal-950 p-5 text-white sm:flex-row"><div><span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-300">Overall wellness index</span><div className="mt-1 flex items-baseline gap-2"><span className="text-4xl font-black">{riskResult.wellnessScore}</span><span className="text-sm font-bold text-slate-300">/ 100</span></div></div><div className="text-right"><p className="text-[10px] font-bold uppercase text-slate-300">Risk level</p><span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-black uppercase ${riskResult.crisisRiskLevel === 'HIGH' ? 'bg-rose-500 text-white' : riskResult.crisisRiskLevel === 'MODERATE' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-white'}`}>{riskResult.crisisRiskLevel} risk</span></div></div><div className="space-y-2"><h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">Key factors</h4><div className="grid gap-2 sm:grid-cols-2">{riskResult.riskFactors.map((factor, i) => <div key={i} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-700/50 dark:text-slate-200"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" /><span>{factor}</span></div>)}</div></div><div className="space-y-2"><h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">Supportive recommendations</h4><div className="space-y-2">{riskResult.recommendations.map((rec, i) => <div key={i} className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50/60 p-3 text-xs font-medium text-teal-950 dark:border-teal-800 dark:bg-teal-950/30 dark:text-teal-200"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" /><span>{rec}</span></div>)}</div></div></div>}
          </div>
        </div>
      )}

      {activeTab === 'doctor' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <div><h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2"><HelpCircle className="h-4 w-4 text-purple-600" /> Appointment preparation assistant</h3><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Build a simple, supportive list of questions before your next consultation.</p></div>
              <button onClick={handleGenerateDoctorQuestions} disabled={loadingDoctor} className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-purple-700 disabled:opacity-50">{loadingDoctor ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{loadingDoctor ? 'Generating...' : 'Generate questions'}</button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Crises in past 3 months</label><input type="number" value={doctorInputs.recentCrisisCount} onChange={(e) => setDoctorInputs({ ...doctorInputs, recentCrisisCount: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Average pain score</label><input type="number" value={doctorInputs.avgPainScore} onChange={(e) => setDoctorInputs({ ...doctorInputs, avgPainScore: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Recent haemoglobin</label><input type="text" value={doctorInputs.recentHb} onChange={(e) => setDoctorInputs({ ...doctorInputs, recentHb: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
              <div className="sm:col-span-3"><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Primary concerns</label><input type="text" value={doctorInputs.primaryConcerns} onChange={(e) => setDoctorInputs({ ...doctorInputs, primaryConcerns: e.target.value })} placeholder="Joint pain, fatigue, cold-weather sensitivity, medicine questions" className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-medium text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
            </div>
          </div>
          {doctorQuestions && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><div className="flex items-center justify-between"><h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-950 dark:text-purple-300"><Stethoscope className="h-4 w-4 text-purple-600" /> Questions for your clinic visit</h4><button onClick={() => window.print()} className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200"><Printer className="h-3.5 w-3.5" /> Print</button></div><div className="mt-4 space-y-3">{doctorQuestions.map((q, i) => <div key={i} className="flex items-start justify-between gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4 text-xs font-bold text-purple-950 dark:border-purple-800/60 dark:bg-purple-950/30 dark:text-purple-200"><div className="flex items-start gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-600 text-[11px] font-black text-white">Q{i+1}</span><p className="mt-0.5 leading-relaxed">{q}</p></div><button onClick={() => handleCopyMessage(q, i+100)} className="shrink-0 text-purple-600 hover:text-purple-800">Copy</button></div>)}</div></div>}
        </div>
      )}

      {activeTab === 'labs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 animate-in fade-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2"><FileText className="h-4 w-4 text-emerald-600" /> Paste lab findings</h3>
            <div className="mt-4 space-y-3 text-xs">
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Select test category</label><select value={labCategory} onChange={(e) => setLabCategory(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white"><option value="Full Blood Count (FBC) & Electrophoresis">Full Blood Count (FBC) & Hb Electrophoresis</option><option value="Kidney & Liver Function Test (EUCR / LFT)">Renal & Liver Function Tests</option><option value="Transcranial Doppler (TCD) Scan Report">Transcranial Doppler (TCD) Scan</option><option value="Urinalysis & Reticulocyte Count">Urinalysis & Reticulocyte Count</option></select></div>
              <div><label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">Enter doctor notes or lab values</label><textarea rows={5} value={labText} onChange={(e) => setLabText(e.target.value)} placeholder="Hb: 8.1 g/dL, WBC: 12.4 x10^9/L, Reticulocytes: 8%, Creatinine: 72 umol/L" className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white" /></div>
              <button onClick={handleAnalyzeLab} disabled={loadingLab || !labText.trim()} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-extrabold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50">{loadingLab ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{loadingLab ? 'Analyzing...' : 'Explain lab results'}</button>
            </div>
          </div>
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            {!labAnalysis ? <div className="rounded-2xl border-2 border-dashed border-slate-200 py-16 text-center dark:border-slate-700"><FileText className="mx-auto h-10 w-10 animate-pulse text-emerald-500" /><h4 className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-300">Ready to explain your lab results in plain language</h4><p className="mx-auto mt-2 max-w-sm text-xs text-slate-400">The assistant will highlight what the results mean, why they may be ordered, and what questions to discuss with your doctor.</p></div> : <div className="space-y-4"><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"><h4 className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"><Check className="h-4 w-4 text-emerald-600" /> Laboratory summary</h4><p className="text-xs font-medium leading-relaxed">{labAnalysis.summary}</p></div><div className="space-y-2"><h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">Key findings</h4><div className="space-y-1.5">{labAnalysis.keyFindings.map((finding, idx) => <div key={idx} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-700/50 dark:text-slate-200"><Award className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" /><span>{finding}</span></div>)}</div></div><div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-xs dark:border-slate-600 dark:bg-slate-700/60"><h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">Clinical significance</h4><p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">{labAnalysis.clinicalSignificance}</p></div></div>}
          </div>
        </div>
      )}
    </div>
  );
};
