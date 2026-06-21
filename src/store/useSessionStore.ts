import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export type SessionData = {
  phase1?: any;
  phase2?: any;
  phase3?: any;
  phase4?: any;
  phase5?: any;
};

export type Session = {
  id: string;
  name: string; // concept
  goal: string;
  status: 'New' | 'In Progress' | 'Completed';
  currentPhase?: number;
  data?: SessionData;
};

interface SessionStore {
  sessions: Session[];
  setSessions: (sessions: Session[]) => void;
  addSession: (session: Session) => void;
  updateSession: (id: string, updates: Partial<Session>) => void;
  setActiveSession: (id: string | null) => void;
  activeSession: string | null;
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessions: [],
  activeSession: null,
  setSessions: (sessions) => {
    if (sessions.length === 0) {
      set({
        sessions: [
          {
            id: 'demo-1',
            name: 'Neural Networks (Demo)',
            goal: '',
            status: 'In Progress',
            currentPhase: 1,
            data: {}
          }
        ]
      });
    } else {
      set({ sessions });
    }
  },
  addSession: async (session) => {
    set((state) => ({ sessions: [...state.sessions, session] }));
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const payload = {
        id: session.id,
        user_id: user.id,
        concept: session.name,
        status: session.status,
        current_phase: session.currentPhase || 1,
        data: session.data || {}
      };
      console.log("INSERT SESSION:", payload);
      await supabase.from('sessions').insert(payload);
    }
  },
  updateSession: async (id, updates) => {
    set((state) => ({
      sessions: state.sessions.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const dbUpdates: any = {};
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.currentPhase !== undefined) dbUpdates.current_phase = updates.currentPhase;
      if (updates.data !== undefined) dbUpdates.data = updates.data;
      
      await supabase.from('sessions').update(dbUpdates).eq('id', id);
    }
  },
  setActiveSession: (id) => set({ activeSession: id }),
}));
