"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Check your email for confirmation link, or login directly if auto-confirmed!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/dashboard');
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-bg-dark relative overflow-hidden items-center justify-center p-6">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-accent/10 rounded-full blur-[150px] pointer-events-none"></div>
      
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl p-10 shadow-2xl relative z-10 animate-in fade-in zoom-in-95 backdrop-blur-xl">
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-accent to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
            F
          </div>
          <span className="text-3xl font-bold tracking-tight text-white">FlowLearn</span>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">{isSignUp ? 'Create your account' : 'Welcome back'}</h2>
        <p className="text-gray-400 mb-8">{isSignUp ? 'Sign up to start mastering concepts.' : 'Log in to continue your learning journey.'}</p>

        <form onSubmit={handleAuth} className="flex flex-col gap-5">
          <input 
            type="email" 
            placeholder="Email address" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            className="bg-black/30 border border-white/10 rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-accent focus:ring-1 focus:ring-purple-accent transition-all" 
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            className="bg-black/30 border border-white/10 rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-accent focus:ring-1 focus:ring-purple-accent transition-all" 
          />
          <button 
            type="submit" 
            disabled={loading || !email || !password} 
            className="bg-purple-accent hover:bg-purple-accent/90 disabled:opacity-50 disabled:hover:bg-purple-accent text-white font-bold rounded-xl py-4 mt-2 transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]"
          >
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-8 text-sm">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"} 
          <button onClick={() => setIsSignUp(!isSignUp)} className="text-purple-400 font-medium ml-2 hover:text-purple-300 transition-colors">
            {isSignUp ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}
