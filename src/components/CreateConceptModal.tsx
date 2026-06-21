"use client";

import React, { useState } from 'react';

type CreateConceptModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, goal: string) => void;
};

export default function CreateConceptModal({ isOpen, onClose, onCreate }: CreateConceptModalProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');

  if (!isOpen) return null;

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name, goal);
      setName('');
      setGoal('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-bg-card border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
        <h2 className="text-2xl font-bold text-white mb-6">Create New Concept</h2>
        
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Concept Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., RAG, Neural Networks"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-accent focus:bg-white/10 transition-colors"
              autoFocus
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Goal</label>
            <textarea 
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What do you want to achieve after learning this?"
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-accent focus:bg-white/10 transition-colors resize-none"
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-3 mt-8">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleCreate}
            disabled={!name.trim()}
            className="px-5 py-2.5 rounded-xl font-medium text-white bg-purple-accent hover:bg-purple-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(139,92,246,0.3)] hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
