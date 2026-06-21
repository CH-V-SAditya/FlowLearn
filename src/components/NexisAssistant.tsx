"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useSessionStore } from '@/store/useSessionStore';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';

export default function NexisAssistant({ session }: { session: any }) {
  const { updateSession } = useSessionStore();
  const memory = session.data?.memory || { weakAreas: [], lastConfusion: "", hintLevel: 0, lastHint: "" };
  
  const [messages, setMessages] = useState<{role: 'user'|'assistant', content: string}[]>([
    { role: 'assistant', content: `Hi! I'm Nexis. I'm here to guide you through ${session.name}. What are you stuck on?` }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (customMessage?: string, mode: 'normal' | 'hint' = 'normal') => {
    const textToSend = customMessage || input;
    if (!textToSend.trim() && mode !== 'hint') return;

    const newMessages = mode === 'hint' 
      ? messages 
      : [...messages, { role: 'user' as const, content: textToSend }];
      
    if (mode !== 'hint') setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Short-term history (last 6 messages)
      const history = newMessages.slice(-6);

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          concept: session.name,
          phase: session.currentPhase,
          history,
          memory,
          mode
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Controlled Memory Update
      const newMemory = { ...memory };
      if (mode === 'hint') newMemory.hintLevel = Math.min((newMemory.hintLevel || 0) + 1, 3);
      else newMemory.hintLevel = 0; // reset hint level on normal conversation

      if (data.memory_update_suggestion) {
        if (data.memory_update_suggestion.addWeakArea && !newMemory.weakAreas.includes(data.memory_update_suggestion.addWeakArea)) {
          newMemory.weakAreas = [...(newMemory.weakAreas || []), data.memory_update_suggestion.addWeakArea];
        }
        if (data.memory_update_suggestion.setConfusion) {
          newMemory.lastConfusion = data.memory_update_suggestion.setConfusion;
        }
      }
      newMemory.lastHint = data.reply;

      // Save to store + DB
      updateSession(session.id, {
        data: { ...session.data, memory: newMemory }
      });

      // slight delay for UX
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
        setIsLoading(false);
      }, 400);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having network issues right now. Can we try again?" }]);
      setIsLoading(false);
    }
  };

  return (
    <aside className="w-[350px] flex-shrink-0 h-full bg-bg-card border-l border-white/5 flex flex-col relative z-20">
      {/* Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.4)] relative">
             <span className="text-white font-black text-lg">N</span>
             {isLoading && <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>}
          </div>
          <div>
            <h2 className="font-bold text-lg text-white leading-tight">Nexis</h2>
            <p className="text-xs text-purple-400 font-medium">Guiding your thinking</p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-purple-accent text-white rounded-br-sm shadow-md' 
                : 'bg-white/10 text-gray-200 rounded-bl-sm border border-white/5 prose prose-invert max-w-none prose-sm'
            }`}>
              {msg.role === 'user' ? msg.content : <ReactMarkdown>{msg.content}</ReactMarkdown>}
            </div>
          </div>
        ))}
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex justify-start"
            >
              <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-sm px-4 py-4 flex gap-1.5 items-center">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 bg-purple-400 rounded-full"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/5 bg-black/20">
        <div className="flex gap-2 mb-3">
          <button 
            onClick={() => handleSend('', 'hint')}
            disabled={isLoading}
            className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-purple-300 hover:text-purple-200 text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span className="text-base">💡</span> Give me a Hint
          </button>
        </div>
        <div className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
            placeholder="Ask Nexis for help..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-accent transition-all duration-200 disabled:opacity-50"
          />
          <button 
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-purple-accent text-white rounded-lg hover:bg-purple-accent/90 disabled:opacity-50 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
