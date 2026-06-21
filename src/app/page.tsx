"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function LandingPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const { scrollYProgress } = useScroll();
  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user);
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-50 overflow-x-hidden font-sans selection:bg-purple-500/30">
      
      {/* 🟣 1. NAVBAR */}
      <nav className="w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center font-black text-xl shadow-[0_0_20px_rgba(168,85,247,0.4)]">F</div>
            <span className="text-2xl font-bold tracking-tight">FlowLearn</span>
          </div>
          
          <div className="flex items-center gap-6">
            {user ? (
              <>
                <button onClick={handleLogout} className="text-zinc-400 hover:text-zinc-50 transition-colors text-sm font-medium">Logout</button>
                <button 
                  onClick={() => router.push('/dashboard')} 
                  className="bg-white text-zinc-950 hover:bg-zinc-200 font-bold rounded-xl px-6 py-2.5 transition-all shadow-sm hover:scale-105"
                >
                  Dashboard
                </button>
              </>
            ) : (
              <>
                <button onClick={() => router.push('/login')} className="text-zinc-400 hover:text-zinc-50 font-medium transition-colors">
                  Login
                </button>
                <button 
                  onClick={() => router.push('/login')} 
                  className="bg-gradient-to-r from-purple-600 to-pink-500 hover:scale-105 text-white font-bold rounded-xl px-6 py-2.5 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                >
                  Start Learning
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 🟣 2. HERO SECTION */}
      <section className="relative pt-32 pb-32 px-6 overflow-hidden flex flex-col items-center text-center min-h-[90vh] justify-center">
        <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
          <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 backdrop-blur-md">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 font-bold text-sm tracking-wide uppercase">
              The Future of Active Learning
            </span>
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.1] mb-8 text-zinc-50">
            Learn Concepts Like You're Being <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 drop-shadow-sm">Taught</span> — Not Told.
          </h1>
          
          <p className="text-xl md:text-2xl text-zinc-400 max-w-3xl mb-12 font-medium leading-relaxed">
            FlowLearn uses real-time AI, guided Socratic thinking, and interactive learning workflows to help you truly understand complex topics.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto">
            <button 
              onClick={() => router.push(user ? '/dashboard' : '/login')}
              className="bg-white text-zinc-950 font-bold text-lg rounded-2xl px-10 py-5 hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
            >
              Start Learning Free <span className="text-xl">→</span>
            </button>
            <button 
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-50 font-bold text-lg rounded-2xl px-10 py-5 transition-all flex items-center justify-center gap-2"
            >
              See How It Works
            </button>
          </div>
        </div>
      </section>

      {/* 🟣 3. HOW IT WORKS */}
      <section id="how-it-works" className="py-32 px-6 relative border-t border-slate-200 dark:border-white/5 bg-slate-100/50 dark:bg-black/20 transition-colors duration-500">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white">How FlowLearn Works</h2>
            <p className="text-xl text-slate-600 dark:text-gray-400">A structured, active-learning journey designed for true retention.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-1/2 left-10 right-10 h-0.5 bg-gradient-to-r from-purple-500/0 via-purple-500/50 to-pink-500/0 -translate-y-1/2 z-0"></div>
            
            {[
              { step: 1, title: "Ask", desc: "Type any concept you want to master.", icon: "🧠" },
              { step: 2, title: "Breakdown", desc: "AI maps the What, Why, and Where.", icon: "🧩" },
              { step: 3, title: "Visual Flow", desc: "Learn via step-by-step process flows.", icon: "📊" },
              { step: 4, title: "Guided Q&A", desc: "Nexis tests your logic interactively.", icon: "💬" },
              { step: 5, title: "Retention", desc: "Get a printable master infographic.", icon: "💎" },
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
                className="bg-white dark:bg-[#121826] border border-slate-200 dark:border-white/10 rounded-3xl p-8 relative z-10 hover:border-purple-400 dark:hover:border-purple-500/50 hover:bg-slate-50 dark:hover:bg-[#1a2235] transition-colors group shadow-lg dark:shadow-xl"
              >
                <div className="absolute -top-4 -left-4 w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center font-bold text-white shadow-lg border-4 border-slate-50 dark:border-[#0b0f19]">
                  {item.step}
                </div>
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform origin-left">{item.icon}</div>
                <h3 className="font-bold text-xl mb-3 text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-slate-500 dark:text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 🟣 4. TECHNOLOGY STACK */}
      <section className="py-32 px-6 relative">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-pink-500/5 rounded-full blur-[150px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-20 md:w-2/3"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight text-slate-900 dark:text-white">Built with Modern AI & Scalable Architecture</h2>
            <p className="text-xl text-slate-600 dark:text-gray-400">FlowLearn combines massive language models with real-time web retrieval to ensure you never learn outdated information.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: "🧠", title: "AI Engine", stack: "Gemini 2.5 Flash", desc: "Powered by meticulously prompt-engineered learning phases and the stateful Nexis guidance assistant." },
              { icon: "🔍", title: "Retrieval System", stack: "Serper API + Cheerio", desc: "Real-time Web RAG pipeline. We search, fetch, chunk, rank, and inject live data into the LLM safely." },
              { icon: "⚙️", title: "Backend", stack: "Next.js App Router", desc: "Serverless edge functions executing strict JSON pipelines and robust asynchronous fallback handling." },
              { icon: "💾", title: "Data Layer", stack: "Supabase (Postgres)", desc: "Secure authentication, session persistence, and stateful memory tracking inside JSONB blocks." },
              { icon: "🎨", title: "Frontend", stack: "React 19 + Tailwind", desc: "Lightning-fast hydration, modular component architecture, and Zustand for snappy global state." },
              { icon: "🎞️", title: "Experience Layer", stack: "Framer Motion", desc: "Silky smooth layout transitions, physics-based micro-interactions, and canvas confetti." },
            ].map((tech, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:border-purple-400 dark:hover:border-purple-500/30 rounded-3xl p-8 backdrop-blur-md transition-all group shadow-sm dark:shadow-none"
              >
                <div className="text-4xl mb-6 bg-slate-100 dark:bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20 transition-colors">{tech.icon}</div>
                <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">{tech.title}</h3>
                <p className="text-purple-600 dark:text-purple-400 font-bold text-sm mb-4 tracking-wider uppercase">{tech.stack}</p>
                <p className="text-slate-500 dark:text-gray-400 leading-relaxed">{tech.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 🟣 5. WHY FLOWLEARN IS DIFFERENT */}
      <section className="py-32 px-6 relative bg-gradient-to-b from-slate-50 to-purple-100/50 dark:from-[#0b0f19] dark:to-purple-900/10 border-t border-slate-200 dark:border-white/5 transition-colors duration-500">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white">Why We Built This</h2>
            <p className="text-xl text-slate-600 dark:text-gray-400">Traditional learning tools feed you information. FlowLearn forces you to think.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {[
              { bad: "Passive Reading", good: "Active Thinking" },
              { bad: "Static Content", good: "Interactive Flow" },
              { bad: "Raw Information", good: "Deep Understanding" },
              { bad: "AI giving direct answers", good: "AI guiding your logic" }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center bg-white dark:bg-[#121826] rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-lg"
              >
                <div className="flex-1 p-8 bg-red-50 dark:bg-red-500/5 border-r border-slate-200 dark:border-white/5 flex flex-col items-center text-center">
                  <span className="text-3xl mb-3 opacity-50">❌</span>
                  <span className="text-slate-600 dark:text-gray-400 font-medium">{item.bad}</span>
                </div>
                <div className="flex-1 p-8 bg-green-50 dark:bg-green-500/5 flex flex-col items-center text-center">
                  <span className="text-3xl mb-3">✅</span>
                  <span className="text-slate-900 dark:text-white font-bold">{item.good}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 🟣 6. LIVE FEATURES PREVIEW */}
      <section className="py-32 px-6 relative border-t border-slate-200 dark:border-white/5 overflow-hidden transition-colors duration-500">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-16 text-slate-900 dark:text-white">Designed for Focus</h2>
          
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto max-w-5xl rounded-3xl overflow-hidden border border-slate-300 dark:border-white/20 shadow-2xl dark:shadow-[0_0_50px_rgba(168,85,247,0.2)] bg-slate-100 dark:bg-[#121826] aspect-video flex items-center justify-center group"
          >
            {/* Mock UI Preview */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] dark:opacity-5"></div>
            
            <div className="relative z-10 w-full h-full flex flex-col">
              <div className="h-12 border-b border-slate-300 dark:border-white/10 flex items-center px-4 gap-2 bg-slate-200/50 dark:bg-black/40">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
              <div className="flex-1 flex p-8 gap-8 items-center justify-center">
                 <div className="flex-1 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 h-full rounded-2xl p-6 flex flex-col items-center justify-center group-hover:border-purple-400 dark:group-hover:border-purple-500/50 transition-colors shadow-sm dark:shadow-none">
                    <div className="w-20 h-20 bg-purple-100 dark:bg-purple-500/20 rounded-full flex items-center justify-center mb-6">
                      <div className="w-10 h-10 bg-purple-500 rounded-full animate-pulse"></div>
                    </div>
                    <div className="h-4 w-3/4 bg-slate-200 dark:bg-white/10 rounded mb-4"></div>
                    <div className="h-4 w-1/2 bg-slate-200 dark:bg-white/10 rounded"></div>
                 </div>
                 <div className="w-[300px] bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 h-full rounded-2xl p-6 flex flex-col shadow-sm dark:shadow-none">
                    <div className="h-4 w-1/3 bg-purple-300 dark:bg-purple-500/50 rounded mb-8"></div>
                    <div className="flex-1 flex flex-col gap-4">
                      <div className="h-12 w-3/4 bg-slate-200 dark:bg-white/5 rounded-xl self-start"></div>
                      <div className="h-12 w-3/4 bg-purple-200 dark:bg-purple-500/20 rounded-xl self-end"></div>
                      <div className="h-12 w-2/3 bg-slate-200 dark:bg-white/5 rounded-xl self-start"></div>
                    </div>
                 </div>
              </div>
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-slate-100 via-transparent to-transparent dark:from-[#0b0f19]"></div>
          </motion.div>
        </div>
      </section>

      {/* 🟣 7. FINAL CTA */}
      <section className="py-32 px-6 relative text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-purple-600/20 to-pink-500/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-3xl mx-auto bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-16 rounded-[3rem] backdrop-blur-xl shadow-2xl"
        >
          <h2 className="text-5xl md:text-6xl font-black tracking-tight mb-8 text-slate-900 dark:text-white">Start Learning Smarter.</h2>
          <p className="text-xl text-slate-600 dark:text-gray-400 mb-12">Join FlowLearn today and transform how you master new concepts.</p>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push(user ? '/dashboard' : '/login')}
            className="bg-slate-900 text-white dark:bg-white dark:text-black hover:bg-slate-800 dark:hover:bg-gray-200 font-bold text-xl rounded-2xl px-12 py-6 transition-all shadow-xl dark:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
          >
            Launch FlowLearn 🚀
          </motion.button>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 dark:border-white/10 py-12 px-6 text-center bg-slate-100 dark:bg-black/40 relative z-10 transition-colors duration-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white">
            <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-md flex items-center justify-center font-bold text-xs text-white">F</div>
            <span className="font-bold tracking-wide">FlowLearn</span>
          </div>
          <p className="text-slate-500 dark:text-gray-500 text-sm">© 2026 FlowLearn. Built for deep understanding.</p>
          <div className="flex gap-6 text-sm text-slate-500 dark:text-gray-400">
            <span className="hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors">Twitter</span>
            <span className="hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors">GitHub</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
