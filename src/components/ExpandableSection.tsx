"use client";

import React, { useState } from 'react';

type ExpandableSectionProps = {
  title: string;
  content: string;
};

export default function ExpandableSection({ title, content }: ExpandableSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden mb-4 hover:border-white/20 transition-all duration-300">
      <button 
        className="w-full px-6 py-5 flex items-center justify-between focus:outline-none"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="font-semibold text-lg text-white">{title}</h3>
        <svg 
          width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`text-gray-400 transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      
      <div 
        className={`transition-all duration-300 ease-in-out ${isExpanded ? 'opacity-100 max-h-[1000px]' : 'opacity-0 max-h-0'}`}
      >
        <div className="px-6 pb-6 text-gray-300 leading-relaxed">
          {content}
        </div>
      </div>
    </div>
  );
}
