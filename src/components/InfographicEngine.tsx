"use client";

import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface InfographicEngineProps {
  chart: string;
  fallbackSteps?: string[];
  pdfMode?: boolean;
}

export default function InfographicEngine({ chart, fallbackSteps, pdfMode = false }: InfographicEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: pdfMode ? 'default' : 'dark',
      securityLevel: 'loose',
      fontFamily: 'inherit',
    });

    let isMounted = true;

    const renderChart = async () => {
      if (!chart || !containerRef.current) return;
      try {
        const id = `mermaid-${Math.random().toString(36).substring(7)}`;
        // Clean the chart string to ensure no markdown backticks exist just in case
        const cleanChart = chart.replace(/```mermaid/g, '').replace(/```/g, '').trim();
        
        const { svg } = await mermaid.render(id, cleanChart);
        
        if (isMounted && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (err) {
        console.error("Mermaid render error:", err);
        if (isMounted) setError(true);
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error || !chart) {
    if (!fallbackSteps || fallbackSteps.length === 0) return null;
    
    if (pdfMode) {
      return (
        <div style={{ backgroundColor: '#F3F4F6', padding: '20px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
          <h3 style={{ color: '#4B5563', marginBottom: '15px', fontWeight: 'bold' }}>Process Flow</h3>
          <ul style={{ listStyleType: 'decimal', paddingLeft: '20px', color: '#374151' }}>
            {fallbackSteps.map((step, i) => (
               <li key={i} style={{ marginBottom: '10px' }}>{step}</li>
            ))}
          </ul>
        </div>
      );
    }

    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 w-full max-w-3xl mx-auto shadow-sm">
        <h3 className="text-zinc-500 mb-6 font-bold uppercase tracking-widest text-sm text-center">Process Flow</h3>
        <ul className="space-y-4">
          {fallbackSteps.map((step, i) => (
             <li key={i} className="flex gap-4 items-start">
               <span className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0 mt-0.5 text-sm font-bold shadow-sm">{i+1}</span>
               <span className="text-zinc-300 leading-relaxed mt-1">{step}</span>
             </li>
          ))}
        </ul>
      </div>
    );
  }

  if (pdfMode) {
    return (
      <div style={{ width: '100%', overflowX: 'auto', backgroundColor: '#ffffff', padding: '20px', display: 'flex', justifyContent: 'center' }}>
        <div ref={containerRef} className="mermaid-container w-full flex justify-center" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto overflow-x-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-8 flex justify-center shadow-lg">
      <div ref={containerRef} className="mermaid-container w-full flex justify-center" />
    </div>
  );
}
