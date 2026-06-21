"use client";

import React, { useState } from 'react';

export type MCQ = {
  question: string;
  options: string[];
  answer: string;
};

type MCQBlockProps = {
  mcqs: MCQ[];
  onComplete?: (score: number) => void;
  actionButton?: React.ReactNode;
};

export default function MCQBlock({ mcqs, onComplete, actionButton }: MCQBlockProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleOptionSelect = (qIndex: number, option: string) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qIndex]: option }));
  };

  const handleSubmit = () => {
    let newScore = 0;
    mcqs.forEach((mcq, index) => {
      if (selectedAnswers[index] === mcq.answer) {
        newScore++;
      }
    });
    setScore(newScore);
    setIsSubmitted(true);
    if (onComplete) onComplete(newScore);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl">
      <h2 className="text-2xl font-bold text-white mb-8">Concept Check</h2>
      
      <div className="flex flex-col gap-8">
        {mcqs.map((mcq, qIndex) => (
          <div key={qIndex} className="flex flex-col gap-4">
            <p className="text-lg font-medium text-gray-200">{qIndex + 1}. {mcq.question}</p>
            <div className="flex flex-col gap-3">
              {mcq.options.map((option, oIndex) => {
                const isSelected = selectedAnswers[qIndex] === option;
                const isCorrect = mcq.answer === option;
                
                let optionStyle = "border-white/10 bg-white/5 hover:bg-white/10";
                
                if (isSelected && !isSubmitted) {
                  optionStyle = "border-purple-accent bg-purple-accent/10";
                } else if (isSubmitted) {
                  if (isCorrect) {
                    optionStyle = "border-green-500 bg-green-500/10";
                  } else if (isSelected && !isCorrect) {
                    optionStyle = "border-red-500 bg-red-500/10";
                  } else {
                    optionStyle = "border-white/5 bg-white/5 opacity-50";
                  }
                }

                return (
                  <button
                    key={oIndex}
                    disabled={isSubmitted}
                    onClick={() => handleOptionSelect(qIndex, option)}
                    className={`text-left px-5 py-4 rounded-xl border transition-all duration-200 ${optionStyle}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {!isSubmitted ? (
        <button 
          onClick={handleSubmit}
          disabled={Object.keys(selectedAnswers).length < mcqs.length}
          className="mt-10 w-full bg-purple-accent hover:bg-purple-accent/90 text-white font-medium rounded-xl px-6 py-4 transition-all duration-200 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] disabled:opacity-50 disabled:hover:shadow-none disabled:cursor-not-allowed"
        >
          Submit Answers
        </button>
      ) : (
        <div className="mt-10 p-6 rounded-xl border border-white/10 bg-white/5 flex flex-col items-center animate-in zoom-in-95 duration-300">
          <h3 className="text-2xl font-bold text-white mb-2">Results</h3>
          <p className="text-4xl font-bold text-purple-accent mb-4">
            {score} <span className="text-xl text-gray-400">/ {mcqs.length}</span>
          </p>
          <p className="text-gray-300 mb-6 text-center">
            {score === mcqs.length ? "Perfect score! You're ready to proceed." : "Review the incorrect answers and try to understand why."}
          </p>
          {actionButton}
        </div>
      )}
    </div>
  );
}
