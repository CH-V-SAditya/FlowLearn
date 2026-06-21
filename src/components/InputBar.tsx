"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSessionStore } from '@/store/useSessionStore';

export default function InputBar() {
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { addSession } = useSessionStore();

  const handleStartLearning = async () => {
    if (!value.trim() || isLoading) return;
    
    setIsLoading(true);
    
    // Create new session
    const id = crypto.randomUUID();
    await addSession({
      id,
      name: value.trim(),
      goal: '',
      status: 'In Progress'
    });
    
    // Navigate and let SessionPage fetch everything
    router.push(`/session/${id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleStartLearning();
    }
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto mt-8">
      <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 shadow-[0_0_20px_rgba(168,85,247,0.1)] focus-within:border-purple-500/50 focus-within:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all">
        <input 
          type="text" 
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="What do you want to master today?"
          className="flex-1 bg-transparent outline-none text-zinc-50 placeholder-zinc-500 text-lg disabled:opacity-50"
        />
        <button 
          onClick={handleStartLearning}
          disabled={isLoading || !value.trim()}
          className="ml-3 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed text-white font-medium flex items-center justify-center min-w-[120px]"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Starting...
            </span>
          ) : (
            "Begin"
          )}
        </button>
      </div>
    </div>
  );
}
