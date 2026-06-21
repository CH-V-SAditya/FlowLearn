"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from "./Sidebar";
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import { useSessionStore } from '@/store/useSessionStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();
  const { setSessions } = useSessionStore();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push('/login');
      } else {
        const fetchSessions = async () => {
          try {
            const { data, error } = await supabase.from('sessions')
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false });

            if (error) {
              console.error("Supabase fetch error:", error);
            }
            if (data) {
              console.log("FETCH SESSIONS:", data);
              setSessions(data.map(d => ({
                id: d.id,
                name: d.concept,
                goal: d.goal || '',
                status: d.status,
                currentPhase: d.current_phase,
                data: d.data
              })));
            }
          } finally {
            setIsHydrated(true);
          }
        };
        fetchSessions();
      }
    });
  }, [router, setSessions]);

  if (!isHydrated) {
    return (
      <div className="flex h-screen w-full bg-zinc-950 overflow-hidden font-sans text-zinc-50">
        <aside className="w-[260px] h-full border-r border-zinc-800 bg-zinc-900 p-6 flex flex-col gap-4 animate-pulse">
          <div className="h-8 bg-zinc-800 rounded w-2/3 mb-6"></div>
          <div className="h-4 bg-zinc-800 rounded w-1/3 mb-2"></div>
          <div className="h-16 bg-zinc-800 rounded-xl w-full"></div>
          <div className="h-16 bg-zinc-800 rounded-xl w-full"></div>
        </aside>
        <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-zinc-950">
          <div className="animate-spin w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full opacity-50"></div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-zinc-950 overflow-hidden font-sans selection:bg-purple-500/30 text-zinc-50">
      <Sidebar />
      <main className="flex-1 flex flex-col relative overflow-y-auto bg-zinc-950">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full relative"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
