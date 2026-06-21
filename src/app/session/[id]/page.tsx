"use client";

import React, { use, useState } from 'react';
import { useSessionStore } from '@/store/useSessionStore';
import { useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import AppLayout from '@/components/AppLayout';
import ExpandableSection from '@/components/ExpandableSection';
import MCQBlock from '@/components/MCQBlock';
import Phase3Block from '@/components/Phase3Block';
import NexisAssistant from '@/components/NexisAssistant';
import InfographicEngine from '@/components/InfographicEngine';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';



export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { sessions, updateSession } = useSessionStore();
  
  const session = sessions.find(s => s.id === id);
  const sessionIndex = sessions.findIndex(s => s.id === id);
  const prevSession = sessionIndex > 0 ? sessions[sessionIndex - 1] : null;
  const nextSession = sessionIndex < sessions.length - 1 && sessionIndex !== -1 ? sessions[sessionIndex + 1] : null;

  const [loading, setLoading] = useState(false);
  const [phase, setPhaseState] = useState(session?.currentPhase || 1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showOverview, setShowOverview] = useState(session?.status === 'Completed');
  const [currentFlowStep, setCurrentFlowStep] = useState(0);

  if (!session) return notFound();

  const data = session.data || {};
  const phase1Data = data.phase1 || {};
  const phase2Data = data.phase2 || {};
  const phase3Data = data.phase3 || {};
  const phase4Data = data.phase4 || {};
  const phase5Data = data.phase5 || {};

  const setPhase = (newPhase: number) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setPhaseState(newPhase);
      updateSession(session.id, { currentPhase: newPhase });
      setIsTransitioning(false);
    }, 500);
  };

  const handleStartLearning = async () => {
    setLoading(true);
    if (session.status === 'New') {
      updateSession(session.id, { status: 'In Progress' });
    }
    try {
      const res = await fetch('/api/generate-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: session.name })
      });
      const allData = await res.json();
      if (!res.ok) throw new Error(allData.error || 'Failed to generate content');
      
      updateSession(session.id, { data: allData, currentPhase: 1 });
      setPhaseState(1);
    } catch (error) {
      console.error(error);
      alert('Failed to generate learning content. Ensure API key is set.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSession = () => {
    updateSession(session.id, { status: 'Completed', currentPhase: 5 });
    
    // Fire confetti!
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#8b5cf6', '#d946ef', '#10b981']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#8b5cf6', '#d946ef', '#10b981']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
    
    setShowCompletion(true);
    setTimeout(() => {
      setShowOverview(true);
      setShowCompletion(false);
    }, 4000);
  };

  if (showOverview) {
    return (
      <AppLayout>
        <div className="flex-1 flex flex-col items-center px-8 py-12 relative overflow-y-auto w-full h-full bg-bg-dark" id="concept-overview">
          <div className="absolute top-0 w-full h-96 bg-gradient-to-b from-purple-accent/10 to-transparent pointer-events-none"></div>
          
          <div className="w-full max-w-5xl z-10 animate-in fade-in zoom-in-95">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 border-b border-white/10 pb-8">
               <div>
                 <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2">{session.name} Mastery</h1>
                 <span className="bg-green-500/20 text-green-400 font-bold px-4 py-1.5 rounded-full text-sm">Completed</span>
               </div>
               <div className="flex gap-4">
                 <button onClick={() => setShowOverview(false)} className="bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl px-6 py-3 transition-colors shadow-sm">
                   Continue
                 </button>
                 <button onClick={() => { updateSession(session.id, { currentPhase: 1, status: 'In Progress' }); setShowOverview(false); setPhaseState(1); }} className="bg-purple-accent hover:bg-purple-accent/90 text-white font-medium rounded-xl px-6 py-3 transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                   Restart
                 </button>
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
                {[
                  { p: 1, title: 'Basics', desc: 'What, Why, Where' },
                  { p: 2, title: 'Visual Flow', desc: 'Process diagrams' },
                  { p: 3, title: 'Guided Loop', desc: 'Interactive Q&A' },
                  { p: 4, title: 'Real World', desc: 'Practical applications' },
                  { p: 5, title: 'Project', desc: 'Implementation steps' }
                ].map(stage => (
                   <div key={stage.p} onClick={() => { setPhaseState(stage.p); setShowOverview(false); }} className="bg-bg-card border border-white/10 hover:border-purple-accent/50 rounded-2xl p-6 cursor-pointer hover:-translate-y-1 transition-all group shadow-lg relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity text-5xl font-black italic">{stage.p}</div>
                      <h3 className="text-2xl font-bold text-white mb-2 relative z-10">Phase {stage.p}</h3>
                      <p className="text-purple-400 font-medium mb-1 relative z-10">{stage.title}</p>
                      <p className="text-sm text-gray-400 relative z-10">{stage.desc}</p>
                   </div>
                ))}
             </div>



             {/* Arrow Navigation */}
             <div className="flex justify-between items-center border-t border-white/10 pt-8 pb-12 mt-auto">
               {prevSession ? (
                 <button onClick={() => router.push(`/session/${prevSession.id}`)} className="text-gray-400 hover:text-white flex items-center gap-3 font-medium transition-colors bg-white/5 hover:bg-white/10 px-6 py-4 rounded-xl">
                   <span className="text-xl">←</span> Previous: {prevSession.name}
                 </button>
               ) : <div></div>}
               {nextSession ? (
                 <button onClick={() => router.push(`/session/${nextSession.id}`)} className="text-gray-400 hover:text-white flex items-center gap-3 font-medium transition-colors bg-white/5 hover:bg-white/10 px-6 py-4 rounded-xl">
                   Next: {nextSession.name} <span className="text-xl">→</span>
                 </button>
               ) : <div></div>}
             </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-full w-full overflow-hidden">
        <div className="flex-1 flex flex-col items-center px-8 py-12 relative overflow-y-auto scroll-smooth">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-accent/5 rounded-full blur-[120px] pointer-events-none fixed"></div>

        <div className="w-full max-w-3xl flex flex-col z-10 relative">
          {(!session.data || Object.keys(session.data).length === 0) && !loading && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in-95 duration-500">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-white text-center">
                {session.name}
              </h1>
              <p className="text-lg text-gray-400 max-w-2xl text-center mb-12">
                {session.goal || "No specific goal set for this session."}
              </p>
              <button 
                onClick={handleStartLearning}
                className="bg-purple-accent hover:bg-purple-accent/90 text-white font-bold text-lg rounded-2xl px-10 py-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(139,92,246,0.3)]"
              >
                Start Guided Learning
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-300">
              <div className="w-16 h-16 border-4 border-purple-accent/20 border-t-purple-accent rounded-full animate-spin mb-6"></div>
              <p className="text-xl text-gray-300 font-medium">Generating full course material...</p>
            </div>
          )}

          {session.data && Object.keys(session.data).length > 0 && (
            <div className="animate-in fade-in duration-700 w-full pb-20 mt-4 relative">
              <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
                <h1 className="text-3xl font-extrabold tracking-tight text-white">
                  {phase1Data.title || session.name}
                </h1>
                <div className="flex items-center gap-3">
                  <span className="text-purple-400 font-bold bg-purple-500/10 border border-purple-500/20 px-5 py-2 rounded-full text-sm shadow-sm whitespace-nowrap">
                    Phase {phase} of 5
                  </span>
                  <button onClick={() => setShowOverview(true)} className="bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors border border-white/10">
                    Overview
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {/* PHASE 1 */}
                {phase === 1 && (
                  <motion.div 
                    key="phase1"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full"
                  >
                    <div className="mb-12">
                      <ExpandableSection title="What is it?" content={phase1Data?.what || phase1Data?.overview || "No data available."} />
                      <ExpandableSection title="Why use it?" content={phase1Data?.why || (phase1Data?.key_points ? phase1Data.key_points[0] : "No data available.")} />
                      <ExpandableSection title="Where is it used?" content={phase1Data?.where || (phase1Data?.key_points ? phase1Data.key_points[1] : "No data available.")} />
                      <ExpandableSection title="How it works" content={phase1Data?.how || "No data available."} />
                    </div>
                    
                    {phase1Data.mcqs && phase1Data.mcqs.length > 0 && (
                      <MCQBlock 
                        mcqs={phase1Data.mcqs.slice(0, 4)} 
                        onComplete={() => {}}
                        actionButton={
                          <motion.button 
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setPhase(2)}
                            className="px-8 py-3 rounded-xl font-bold text-white bg-purple-accent hover:bg-purple-accent/90 shadow-[0_0_15px_rgba(139,92,246,0.4)]"
                          >
                            Continue to Phase 2 →
                          </motion.button>
                        }
                      />
                    )}
                    {(!phase1Data.mcqs || phase1Data.mcqs.length === 0) && (
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setPhase(2)} className="w-full mt-6 bg-purple-accent hover:bg-purple-accent/90 text-white font-bold rounded-xl px-8 py-4 shadow-[0_0_15px_rgba(139,92,246,0.4)]">Continue to Phase 2 →</motion.button>
                    )}
                  </motion.div>
                )}

                {/* PHASE 2 */}
                {phase === 2 && (
                  <motion.div 
                    key="phase2"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full"
                  >
                    <div className="bg-bg-card border border-white/10 rounded-2xl p-8 shadow-xl mb-12 flex flex-col items-center">
                      <h2 className="text-2xl font-bold text-white mb-10 text-center">Process Flow</h2>
                      
                      <InfographicEngine chart={phase2Data?.mermaid || ''} fallbackSteps={phase2Data?.steps || []} />
                      
                      <div className="flex gap-4 mt-12 w-full max-w-lg justify-between">
                        <button 
                          onClick={() => setCurrentFlowStep(Math.max(0, currentFlowStep - 1))}
                          disabled={currentFlowStep === 0}
                          className="bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl px-6 py-3 transition-colors border border-white/10"
                        >
                          ← Previous Step
                        </button>
                        
                        {currentFlowStep < (phase2Data?.steps?.length || 0) - 1 ? (
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setCurrentFlowStep(currentFlowStep + 1)}
                            className="bg-purple-accent hover:bg-purple-accent/90 text-white font-bold rounded-xl px-6 py-3 shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                          >
                            Next Step →
                          </motion.button>
                        ) : (
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setPhase(3)}
                            className="bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl px-6 py-3 shadow-[0_0_15px_rgba(34,197,94,0.3)]"
                          >
                            Continue to Phase 3 →
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* PHASE 3 */}
                {phase === 3 && (
                  <motion.div 
                    key="phase3"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full"
                  >
                    <Phase3Block 
                      concept={session.name} 
                      initialData={phase3Data}
                      onComplete={() => setPhase(4)} 
                    />
                  </motion.div>
                )}

                {/* PHASE 4: Real World */}
                {phase === 4 && (
                  <motion.div 
                    key="phase4"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full"
                  >
                    <div className="bg-bg-card border border-white/10 rounded-2xl p-8 shadow-xl mb-12">
                      <h2 className="text-3xl font-extrabold text-white mb-8">Real World Applications</h2>
                      
                      {(!phase4Data || !phase4Data.applications || !Array.isArray(phase4Data.applications)) ? (
                        <div className="text-gray-400 p-4 text-center">Loading advanced phases...</div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
                          {phase4Data.applications.map((app: string, idx: number) => (
                            <motion.div 
                              key={idx} 
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              whileHover={{ scale: 1.02, y: -5 }}
                              className="bg-white/5 border border-white/10 hover:border-purple-accent/50 rounded-xl p-6 shadow-sm hover:shadow-[0_4px_20px_rgba(139,92,246,0.15)]"
                            >
                              <div className="w-12 h-12 rounded-full bg-purple-accent/20 flex items-center justify-center mb-5">
                                <svg className="text-purple-400" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                              </div>
                              <div className="prose prose-invert max-w-none prose-sm leading-relaxed text-gray-200">
                                <ReactMarkdown>{app}</ReactMarkdown>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setPhase(5)}
                        className="w-full bg-purple-accent text-white font-bold rounded-xl px-8 py-5 shadow-[0_0_20px_rgba(139,92,246,0.4)] text-lg"
                      >
                        Continue to Practical Implementation →
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* PHASE 5: Project */}
                {phase === 5 && (
                  <motion.div 
                    key="phase5"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full"
                  >
                    <div className="bg-bg-card border border-white/10 rounded-2xl p-8 shadow-xl mb-12">
                      <h2 className="text-3xl font-extrabold text-white mb-2">Try It Yourself</h2>
                      
                      {(!phase5Data || !phase5Data.project || !phase5Data.project.title) ? (
                        <div className="text-gray-400 p-4 text-center">Loading advanced phases...</div>
                      ) : (
                        <>
                          <p className="text-purple-400 font-bold text-2xl mb-8">{phase5Data.project.title}</p>
                          
                          <div className="bg-black/20 rounded-xl p-6 mb-10 border border-white/5">
                            <p className="text-gray-300 text-lg leading-relaxed">{phase5Data.project.description}</p>
                          </div>
                          
                          <h3 className="text-xl font-bold text-white mb-6">Steps to build:</h3>
                          <div className="flex flex-col gap-4 mb-12">
                            {phase5Data.project.steps?.map((step: string, idx: number) => (
                              <motion.div 
                                key={idx} 
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="flex gap-5 items-start bg-white/5 rounded-xl p-5 border border-white/5"
                              >
                                <div className="w-10 h-10 rounded-full bg-purple-accent/20 text-purple-400 flex items-center justify-center font-bold text-lg shrink-0 mt-0.5 shadow-inner">
                                  {idx + 1}
                                </div>
                                <div className="prose prose-invert max-w-none text-gray-200 pt-1">
                                  <ReactMarkdown>{step}</ReactMarkdown>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </>
                      )}

                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleCompleteSession}
                        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl px-8 py-5 shadow-[0_8px_30px_rgba(34,197,94,0.3)] text-lg flex items-center justify-center gap-3"
                      >
                        Mark as Completed <span className="text-2xl">✓</span>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Transition Overlay */}
              {isTransitioning && (
                <div className="absolute inset-0 flex items-center justify-center z-50 animate-in fade-in duration-300">
                  <div className="bg-bg-dark/80 backdrop-blur-sm absolute inset-0 rounded-2xl"></div>
                  <div className="flex flex-col items-center z-10">
                    <p className="text-2xl font-bold text-white tracking-widest animate-pulse relative">
                      Moving to next phase...
                    </p>
                  </div>
                </div>
              )}

              {/* COMPLETION OVERLAY */}
              {showCompletion && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center">
                  <div className="absolute inset-0 bg-bg-dark/95 backdrop-blur-md animate-in fade-in duration-500"></div>
                  
                  {/* SVG Confetti Effect */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[...Array(40)].map((_, i) => (
                      <div key={i} className="absolute w-3 h-3 rounded-sm animate-in fade-in slide-in-from-top-[100vh] duration-1000 ease-out" 
                        style={{ 
                          left: `${Math.random() * 100}%`, 
                          top: `${Math.random() * 100}%`,
                          backgroundColor: ['#8B5CF6', '#D946EF', '#F97316', '#22C55E', '#3B82F6'][Math.floor(Math.random() * 5)],
                          transform: `rotate(${Math.random() * 360}deg)`,
                          animationDelay: `${Math.random() * 500}ms`
                        }}
                      ></div>
                    ))}
                  </div>

                  <div className="relative z-10 bg-bg-card border border-white/10 rounded-3xl p-12 max-w-lg w-full text-center shadow-[0_0_50px_rgba(139,92,246,0.3)] animate-in zoom-in-50 duration-500 ease-out m-4">
                    <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
                      <span className="text-5xl">🎉</span>
                    </div>
                    <h2 className="text-4xl font-extrabold text-white mb-4">Congratulations!!!</h2>
                    <p className="text-xl text-gray-300 mb-10">
                      You’ve successfully completed the learning journey for <span className="text-purple-400 font-bold">{session.name}</span>.
                    </p>
                    
                    <div className="flex flex-col gap-4">
                      <button 
                        onClick={() => { setShowCompletion(false); setShowOverview(true); }}
                        className="w-full bg-white text-black font-bold rounded-xl px-8 py-4 transition-all duration-200 hover:bg-gray-200 hover:-translate-y-1"
                      >
                        View Course Overview
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Right Sidebar - Nexis Assistant */}
      {!showCompletion && session.status !== 'New' && phase1Data && (
        <NexisAssistant session={session} />
      )}
      
      </div>
    </AppLayout>
  );
}
