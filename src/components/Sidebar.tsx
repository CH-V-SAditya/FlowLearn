"use client";

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import SessionCard from './SessionCard';
import CreateConceptModal from './CreateConceptModal';
import { useSessionStore } from '@/store/useSessionStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { sessions, addSession } = useSessionStore();

  const handleCreate = (name: string, goal: string) => {
    const newSession = {
      id: crypto.randomUUID(),
      name,
      goal,
      status: 'New' as const
    };
    addSession(newSession);
    setIsModalOpen(false);
    router.push(`/session/${newSession.id}`);
  };

  return (
    <>
      <aside className={`flex-shrink-0 h-full border-r border-zinc-800 flex flex-col relative bg-zinc-900 z-20 transition-all duration-300 ${isCollapsed ? 'w-[80px]' : 'w-[260px]'}`}>
        {/* Top Section */}
        <div className="p-6 flex items-center justify-between border-b border-zinc-800">
          {!isCollapsed && (
            <div 
              onClick={() => router.push('/dashboard')} 
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity whitespace-nowrap overflow-hidden"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)] shrink-0">
                <span className="text-white font-black text-sm">F</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-zinc-50">FlowLearn</span>
            </div>
          )}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className="text-zinc-500 hover:text-zinc-50 p-1 rounded-md hover:bg-zinc-800 transition-colors mx-auto shrink-0"
          >
             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points={isCollapsed ? "9 18 15 12 9 6" : "15 18 9 12 15 6"}></polyline></svg>
          </button>
        </div>

        {/* Sessions Section */}
        {!isCollapsed && (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Sessions</h2>
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50 mt-4">
                <p className="text-sm font-medium text-zinc-400 mb-3">No learning sessions yet</p>
                <button onClick={() => setIsModalOpen(true)} className="text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors">
                  Create your first concept →
                </button>
              </div>
            ) : (
              sessions.map((session) => (
                <SessionCard 
                  key={session.id} 
                  id={session.id}
                  title={session.name} 
                  status={session.status} 
                  isActive={pathname === `/session/${session.id}`}
                />
              ))
            )}
          </div>
        )}

        {/* Floating Action Button */}
        <div className={`absolute bottom-32 transition-all duration-300 ${isCollapsed ? 'left-1/2 -translate-x-1/2' : 'right-6'}`}>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-105 transition-transform duration-200"
            title="Create New Concept"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>

        {/* Bottom Profile Section (Settings Removed) */}
        <div className="mt-auto border-t border-zinc-800 bg-zinc-950/50 p-4 relative z-30">
          <button 
            onClick={async () => {
              const { supabase } = await import('@/lib/supabase');
              await supabase.auth.signOut();
              router.push('/');
            }}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} w-full hover:bg-zinc-800 p-2 rounded-xl transition-colors text-zinc-400 hover:text-zinc-50`}
            title="Logout"
          >
            <div className="w-8 h-8 shrink-0 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 text-sm font-bold shadow-inner">
              U
            </div>
            {!isCollapsed && <span className="font-medium text-sm text-left">Logout</span>}
          </button>
        </div>
      </aside>
      
      <CreateConceptModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreate={handleCreate}
      />
    </>
  );
}
