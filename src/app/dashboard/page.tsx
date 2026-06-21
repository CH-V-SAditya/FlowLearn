"use client";

import React, { useEffect } from 'react';
import InputBar from '@/components/InputBar';
import AppLayout from '@/components/AppLayout';
import { useSessionStore } from '@/store/useSessionStore';
import { motion } from 'framer-motion';

export default function Dashboard() {
  return (
    <AppLayout>
      <div className="flex-1 flex flex-col items-center justify-center relative h-full bg-zinc-950">
        <div className="max-w-5xl mx-auto px-6 py-12 z-10 flex flex-col items-center w-full">
          <div className="mb-10 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-zinc-50 mb-4 tracking-tight">
              What do you want to <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 drop-shadow-sm">master</span> today?
            </h1>
            <p className="text-zinc-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
              Type a concept, tool, or framework. FlowLearn will build your personalized path.
            </p>
          </div>

          <InputBar />

          <div className="mt-16 w-full max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out delay-200 fill-mode-both">
            <p className="text-center text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-6">Trending Topics</p>
            <div className="flex flex-wrap justify-center gap-3">
              {['Quantum Computing', 'Docker Containers', 'Microservices', 'React Server Components', 'JWT Authentication'].map((tag) => (
                <button 
                  key={tag}
                  onClick={() => {
                    const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                    if (input) {
                      input.value = tag;
                      input.focus();
                    }
                  }}
                  className="px-4 py-2 rounded-full border border-zinc-800 bg-zinc-900/50 text-zinc-300 text-sm hover:border-purple-500/50 hover:bg-purple-500/10 transition-colors shadow-sm"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
