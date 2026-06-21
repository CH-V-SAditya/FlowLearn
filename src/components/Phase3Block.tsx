"use client";

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

type Step = {
  explanation: string;
  question: string;
  answer: string;
  acceptable_answers?: string[];
};

type Phase3BlockProps = {
  concept: string;
  initialData?: { steps: Step[] };
  onDataFetched?: (data: { steps: Step[] }) => void;
  onComplete: () => void;
};

export default function Phase3Block({ concept, initialData, onDataFetched, onComplete }: Phase3BlockProps) {
  // Normalize initialData to ensure `steps` exists if `questions` was provided instead
  const normalizedInitialData = initialData ? {
    steps: initialData.steps || (initialData as any).questions || []
  } : null;

  const hasValidData = normalizedInitialData && normalizedInitialData.steps && normalizedInitialData.steps.length > 0;
  const [data, setData] = useState<{ steps: Step[] } | null>(hasValidData ? normalizedInitialData : null);
  const [loading, setLoading] = useState(!hasValidData);
  
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState<'correct' | 'retry' | 'reveal' | null>(null);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  const [attempts, setAttempts] = useState(0);
  const MAX_ATTEMPTS = 3;

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // If initialData exists and has valid steps/questions, do not fetch
    if (initialData && Object.keys(initialData).length > 0 && (initialData.steps || (initialData as any).questions)) {
      return;
    }
    
    fetch('/api/generate-phase3', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ concept })
    })
    .then(res => res.json())
    .then(d => {
      setData(d);
      setLoading(false);
      if (onDataFetched) onDataFetched(d);
    })
    .catch(e => {
      console.error(e);
      setLoading(false);
    });
  }, [concept, initialData, onDataFetched]);

  useEffect(() => {
    if (inputRef.current && !loading && feedback !== 'reveal' && !isCompleted && !isSimplifying) {
      inputRef.current.focus();
    }
  }, [currentStepIndex, loading, feedback, isCompleted, isSimplifying]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!data || !userAnswer.trim() || isSimplifying) return;

    const currentStep = data.steps[currentStepIndex];
    
    // Synonym matching
    const normalize = (str: string) => str.toLowerCase().trim();
    const userNormalized = normalize(userAnswer);
    const validAnswers = [currentStep.answer, ...(currentStep.acceptable_answers || [])];
    
    const isCorrect = validAnswers.some(ans => 
      userNormalized.includes(normalize(ans)) || normalize(ans).includes(userNormalized)
    );

    if (isCorrect) {
      setFeedback('correct');
      setAttempts(0);
      setTimeout(() => {
        if (currentStepIndex < data.steps.length - 1) {
          setCurrentStepIndex(prev => prev + 1);
          setUserAnswer("");
          setFeedback(null);
        } else {
          setIsCompleted(true);
        }
      }, 1500);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (newAttempts < MAX_ATTEMPTS) {
        setFeedback('retry');
        setIsSimplifying(true);
        
        try {
          const res = await fetch('/api/simplify-step', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ explanation: currentStep.explanation, question: currentStep.question })
          });
          const simplified = await res.json();
          
          if (simplified.simplified_explanation) {
            setData(prev => {
              if (!prev) return prev;
              const newSteps = [...prev.steps];
              newSteps[currentStepIndex] = {
                ...newSteps[currentStepIndex],
                explanation: simplified.simplified_explanation
              };
              return { steps: newSteps };
            });
          }
        } catch (e) {
          console.error(e);
        } finally {
          setIsSimplifying(false);
          setUserAnswer(""); // Clear input after submit
          // Temporarily keep 'retry' to show "Not quite, try again"
          setTimeout(() => {
            if (feedback !== 'reveal') setFeedback(null);
          }, 2500);
        }
      } else {
        setFeedback('reveal');
      }
    }
  };

  const handleRevealContinue = () => {
    if (currentStepIndex < (data?.steps.length || 0) - 1) {
      setCurrentStepIndex(prev => prev + 1);
      setUserAnswer("");
      setFeedback(null);
      setAttempts(0);
    } else {
      setIsCompleted(true);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-in fade-in">
        <div className="w-12 h-12 border-4 border-purple-accent/20 border-t-purple-accent rounded-full animate-spin mb-4"></div>
        <p className="text-lg text-gray-300 font-medium">Generating interactive teaching loop...</p>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="bg-bg-card border border-white/10 rounded-2xl p-10 shadow-xl text-center animate-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">You've completed deep understanding!</h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          You've successfully gone through all the steps and proven your solid understanding of {concept}.
        </p>
        <button 
          onClick={onComplete}
          className="bg-purple-accent hover:bg-purple-accent/90 text-white font-medium rounded-xl px-8 py-4 transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
        >
          Continue to next phase →
        </button>
      </div>
    );
  }

  const step = data?.steps?.[currentStepIndex];
  if (!step) return null;

  return (
    <div key={currentStepIndex} className="bg-bg-card border border-white/10 rounded-2xl p-8 shadow-xl animate-in slide-in-from-right-8 fade-in duration-500">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
        <h2 className="text-2xl font-bold text-white">Step {currentStepIndex + 1}</h2>
        <span className="text-gray-500 text-sm font-medium bg-white/5 px-3 py-1 rounded-full">{currentStepIndex + 1} / {(data?.steps?.length || 1)}</span>
      </div>

      <div className="mb-10">
        <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed text-lg mb-10 animate-in fade-in duration-500">
          <ReactMarkdown>{step.explanation}</ReactMarkdown>
        </div>
        
        <div className="bg-white/5 border border-purple-accent/30 rounded-xl p-6 shadow-inner relative overflow-hidden">
          <p className="text-xl font-medium text-white mb-6 flex items-start gap-3">
            <span className="text-purple-400 mt-1">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </span>
            {step.question}
          </p>
          
          {feedback === 'reveal' ? (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 mt-4 animate-in fade-in zoom-in-95">
              <h3 className="text-xl font-bold text-red-400 mb-2">Let's review the answer</h3>
              <p className="text-white text-lg mb-4">
                Correct Answer: <span className="font-bold text-green-400">{step.answer}</span>
              </p>
              <div className="bg-black/20 p-5 rounded-xl mb-6 border border-white/5 prose prose-invert">
                <ReactMarkdown>{step.explanation}</ReactMarkdown>
              </div>
              <button 
                onClick={handleRevealContinue}
                className="w-full bg-white text-black hover:bg-gray-200 font-bold rounded-xl px-6 py-4 transition-all duration-200"
              >
                Got it, continue →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input 
                ref={inputRef}
                type="text" 
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={feedback === 'correct' || isSimplifying || feedback === 'reveal'}
                placeholder="Type your answer..."
                className={`flex-1 bg-black/20 border rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none transition-all duration-200 
                  ${feedback === 'correct' ? 'border-green-500 bg-green-500/10' : 
                    feedback === 'retry' ? 'border-red-500 bg-red-500/10' : 
                    'border-white/10 focus:border-purple-accent focus:bg-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]'}`}
              />
              <button 
                type="submit"
                disabled={!userAnswer.trim() || feedback === 'correct' || isSimplifying || feedback === 'reveal'}
                className="bg-purple-accent hover:bg-purple-accent/90 text-white font-medium rounded-xl px-8 py-4 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(139,92,246,0.3)] whitespace-nowrap"
              >
                {isSimplifying ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    Simplifying...
                  </span>
                ) : 'Submit Answer'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Feedback Section */}
      <div className={`h-16 flex items-center justify-center rounded-xl transition-all duration-300 ${(feedback === 'correct' || feedback === 'retry') ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {feedback === 'correct' && (
          <p className="text-green-400 font-bold text-xl flex items-center gap-2 drop-shadow-[0_0_10px_rgba(34,197,94,0.4)]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Great!!! You got it!
          </p>
        )}
        {feedback === 'retry' && (
          <p className="text-red-400 font-bold text-lg flex items-center gap-2 drop-shadow-[0_0_10px_rgba(248,113,113,0.4)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            {isSimplifying ? "Not quite. Let me simplify that for you..." : "Not quite, try again."}
          </p>
        )}
      </div>
    </div>
  );
}
