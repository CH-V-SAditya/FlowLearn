"use client";

import { useRouter } from 'next/navigation';

type SessionCardProps = {
  id: string;
  title: string;
  status: 'New' | 'In Progress' | 'Completed';
  isActive?: boolean;
};

export default function SessionCard({ id, title, status, isActive = false }: SessionCardProps) {
  const router = useRouter();

  const getStatusColor = () => {
    switch (status) {
      case 'New': return 'text-purple-400 bg-purple-500/10';
      case 'In Progress': return 'text-yellow-400 bg-yellow-500/10';
      case 'Completed': return 'text-green-400 bg-green-500/10';
      default: return 'text-zinc-400 bg-zinc-500/10';
    }
  };

  return (
    <button 
      onClick={() => router.push(`/session/${id}`)}
      className={`group cursor-pointer rounded-xl border p-4 transition-all duration-200 flex flex-col gap-2 w-full text-left
        ${isActive 
          ? 'bg-zinc-800 border-zinc-700 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
          : 'bg-zinc-900/50 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700'}`}
    >
      <h3 className={`font-medium transition-colors ${isActive ? 'text-purple-300' : 'text-zinc-300 group-hover:text-zinc-50'}`}>
        {title}
      </h3>
      <div className="flex">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor()}`}>
          {status}
        </span>
      </div>
    </button>
  );
}

