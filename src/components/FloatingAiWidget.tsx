import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bot, X, Send, AlertTriangle, Sparkles, User, Maximize2 } from 'lucide-react';

export const FloatingAiWidget: React.FC = () => {
  const { userProfile, triggerEmergencySOS, setActiveTab } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<
    { role: 'user' | 'assistant'; text: string; redFlag?: boolean }[]
  >([
    {
      role: 'assistant',
      text: `Hello ${userProfile.name}! 👋 I am your Quick SickleCare AI Assistant. How can I help with your symptoms or SCD care right now?`,
    },
  ]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    setInputMessage('');
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: messages,
          userProfile,
        }),
      });

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.response || 'Unable to reach SickleCare AI right now.',
          redFlag: data.redFlagAlert,
        },
      ]);
    } catch (err) {
      console.error('Error in Floating AI Chat:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Network issue. Please verify internet connection.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-50">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="p-3.5 rounded-full bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2 border-2 border-white/30 group"
          title="Open SickleCare AI Assistant"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-white" />
          </div>
          <span className="hidden sm:inline text-xs font-extrabold pr-1">Ask AI Assistant</span>
        </button>
      )}

      {/* Floating Chat Modal Box */}
      {isOpen && (
        <div className="w-[340px] sm:w-[400px] h-[500px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
          {/* Top Bar Header */}
          <div className="p-3.5 bg-gradient-to-r from-sky-700 to-teal-800 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-sky-200" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold flex items-center gap-1">
                  SickleCare AI Assistant <Sparkles className="w-3 h-3 text-amber-300" />
                </h4>
                <p className="text-[10px] text-sky-100">West African SCD Care Specialist</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  setActiveTab('ai');
                }}
                className="p-1 text-sky-200 hover:text-white rounded hover:bg-white/10 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                title="Expand to Full Module"
              >
                <Maximize2 className="w-3.5 h-3.5" /> Full View
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-sky-200 hover:text-white rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Messages List */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 text-[10px]">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] p-2.5 rounded-xl whitespace-pre-wrap space-y-1.5 ${
                    msg.role === 'user'
                      ? 'bg-sky-600 text-white font-medium rounded-br-xs'
                      : msg.redFlag
                      ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-500 text-slate-900 dark:text-slate-100 rounded-bl-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs'
                  }`}
                >
                  {msg.redFlag && (
                    <div className="p-1.5 rounded bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> RED FLAG ALERT
                      </span>
                      <button
                        onClick={triggerEmergencySOS}
                        className="px-1.5 py-0.5 bg-white text-rose-700 rounded text-[9px] font-black uppercase cursor-pointer"
                      >
                        SOS
                      </button>
                    </div>
                  )}
                  <p className="text-[11px] leading-relaxed">{msg.text}</p>
                </div>

                {msg.role === 'user' && (
                  <div className="w-6 h-6 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 text-[10px]">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-[10px] text-slate-400 p-1">
                <Bot className="w-3.5 h-3.5 animate-spin text-sky-500" /> Thinking...
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex gap-1 overflow-x-auto text-[10px] shrink-0">
            {[
              'Chest pain triage',
              'Hydration goal today',
              'Fever >38°C protocol',
              'Ugwu folate benefits',
            ].map((chip) => (
              <button
                key={chip}
                onClick={() => setInputMessage(chip)}
                className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold whitespace-nowrap hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Bottom Input */}
          <form onSubmit={handleSendMessage} className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2 shrink-0">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask SickleCare AI..."
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs shadow-xs cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
