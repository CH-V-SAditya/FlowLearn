"use client";

import React, { useEffect, useState, use } from 'react';
import { supabase } from '@/lib/supabase';
import ReactMarkdown from 'react-markdown';
import { notFound } from 'next/navigation';
import InfographicEngine from '@/components/InfographicEngine';

export default function PDFExportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Disable animations
    document.body.classList.add("no-animations");

    // Fetch session data
    supabase.from('sessions').select('*').eq('id', id).single()
      .then(({ data, error }) => {
        if (error || !data) {
          console.error(error);
          setLoading(false);
          return;
        }
        setSession(data);
        setLoading(false);
      });

    return () => document.body.classList.remove("no-animations");
  }, [id]);

  const handleDownload = async () => {
    if (typeof window !== 'undefined') {
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById("pdf-root");
      
      const opt = {
        margin: [15, 15, 15, 15],
        filename: `${session?.concept || 'FlowLearn_Course'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      html2pdf().set(opt).from(element).save();
    }
  };

  if (loading) return <div style={{ padding: '50px', textAlign: 'center', fontFamily: 'sans-serif', color: '#000000' }}>Loading PDF Document...</div>;
  if (!session) return notFound();

  const data = session.data || {};
  const phase1Data = data.phase1 || {};
  const phase2Data = data.phase2 || {};
  const phase3Data = data.phase3 || {};
  const phase4Data = data.phase4 || {};
  const phase5Data = data.phase5 || {};

  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', padding: '20px' }} className="no-animations">
      <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', justifyContent: 'flex-end', paddingBottom: '20px' }}>
        <button 
          onClick={handleDownload}
          style={{
            backgroundColor: '#8B5CF6',
            color: '#ffffff',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: 'none'
          }}
        >
          Download PDF
        </button>
      </div>

      <div id="pdf-root" style={{ 
        maxWidth: '800px', 
        margin: '0 auto', 
        backgroundColor: '#ffffff', 
        color: '#000000', 
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '40px'
      }}>
        
        {/* Header */}
        <div style={{ borderBottom: '2px solid #E5E7EB', paddingBottom: '20px', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '800', margin: '0 0 10px 0', color: '#111827' }}>
            {session.concept}
          </h1>
          <p style={{ color: '#6B7280', margin: 0, fontSize: '18px' }}>FlowLearn Master Guide</p>
        </div>

        {/* Phase 1 */}
        {phase1Data.overview && (
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', borderBottom: '1px solid #E5E7EB', paddingBottom: '10px', marginBottom: '20px', color: '#1F2937' }}>1. Overview</h2>
            <div style={{ backgroundColor: '#F9FAFB', padding: '20px', borderRadius: '8px', border: '1px solid #E5E7EB', marginBottom: '20px' }}>
              <strong style={{ display: 'block', marginBottom: '8px' }}>What is it?</strong>
              <div style={{ color: '#374151', lineHeight: '1.6' }}><ReactMarkdown>{phase1Data.overview}</ReactMarkdown></div>
            </div>
            
            {phase1Data.key_points && phase1Data.key_points.map((pt: string, idx: number) => (
              <div key={idx} style={{ backgroundColor: '#F9FAFB', padding: '20px', borderRadius: '8px', border: '1px solid #E5E7EB', marginBottom: '10px' }}>
                <strong style={{ display: 'block', marginBottom: '8px' }}>Key Point {idx + 1}</strong>
                <div style={{ color: '#374151', lineHeight: '1.6' }}><ReactMarkdown>{pt}</ReactMarkdown></div>
              </div>
            ))}
          </div>
        )}

        {/* Phase 2 */}
        {phase2Data.steps && phase2Data.steps.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', borderBottom: '1px solid #E5E7EB', paddingBottom: '10px', marginBottom: '20px', color: '#1F2937' }}>2. Process Flow</h2>
            
            {phase2Data.mermaid && (
              <div style={{ marginBottom: '20px' }}>
                <InfographicEngine chart={phase2Data.mermaid} fallbackSteps={phase2Data.steps} pdfMode={true} />
              </div>
            )}

            <ol style={{ paddingLeft: '20px', color: '#374151', lineHeight: '1.6' }}>
              {phase2Data.steps.map((step: string, i: number) => (
                <li key={i} style={{ marginBottom: '10px' }}>
                  <ReactMarkdown>{step}</ReactMarkdown>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Phase 3 */}
        {phase3Data.steps && phase3Data.steps.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', borderBottom: '1px solid #E5E7EB', paddingBottom: '10px', marginBottom: '20px', color: '#1F2937' }}>3. Deep Explanation & Q&A</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {phase3Data.steps.map((step: any, i: number) => (
                <div key={i} style={{ borderLeft: '4px solid #8B5CF6', paddingLeft: '15px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px', color: '#111827' }}>Step {i+1}</h3>
                  {step.explanation && (
                    <div style={{ color: '#374151', lineHeight: '1.6', marginBottom: '15px' }}>
                      <ReactMarkdown>{step.explanation}</ReactMarkdown>
                    </div>
                  )}
                  <div style={{ backgroundColor: '#F3F4F6', padding: '15px', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 10px 0', color: '#1F2937' }}><strong>Q:</strong> {step.question}</p>
                    <p style={{ margin: '0', color: '#4B5563' }}><strong>A:</strong> {step.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Phase 4 */}
        {phase4Data.applications && phase4Data.applications.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', borderBottom: '1px solid #E5E7EB', paddingBottom: '10px', marginBottom: '20px', color: '#1F2937' }}>4. Real World Applications</h2>
            <ul style={{ paddingLeft: '20px', color: '#374151', lineHeight: '1.6' }}>
              {phase4Data.applications.map((app: string, i: number) => (
                <li key={i} style={{ marginBottom: '10px' }}>
                  <ReactMarkdown>{app}</ReactMarkdown>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Phase 5 */}
        {phase5Data.project && phase5Data.project.title && (
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', borderBottom: '1px solid #E5E7EB', paddingBottom: '10px', marginBottom: '20px', color: '#1F2937' }}>5. Project: {phase5Data.project.title}</h2>
            {phase5Data.project.description && (
              <p style={{ color: '#374151', lineHeight: '1.6', marginBottom: '20px' }}>
                <ReactMarkdown>{phase5Data.project.description}</ReactMarkdown>
              </p>
            )}
            
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px', color: '#1F2937' }}>Steps to Build:</h3>
            <ol style={{ paddingLeft: '20px', color: '#374151', lineHeight: '1.6' }}>
              {phase5Data.project.steps?.map((step: string, i: number) => (
                <li key={i} style={{ marginBottom: '10px' }}>
                  <ReactMarkdown>{step}</ReactMarkdown>
                </li>
              ))}
            </ol>
          </div>
        )}

      </div>
    </div>
  );
}
