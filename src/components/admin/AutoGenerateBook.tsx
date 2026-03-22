'use client';

import { useState } from 'react';
import { Sparkles, Loader2, BookOpen } from 'lucide-react';
import { autoCreateBook } from '@/app/admin/actions';

export default function AutoGenerateBook() {
  const [bookTitle, setBookTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!bookTitle.trim()) return;
    setLoading(true);
    setError('');
    try {
      await autoCreateBook(bookTitle);
    } catch (err: any) {
      setError(err.message || "Failed to auto-generate book");
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/50 to-transparent flex flex-col md:flex-row items-center gap-6 shadow-sm relative overflow-hidden">
      <div className="flex-1 z-10">
        <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-900 mb-2">
          <Sparkles className="w-6 h-6 text-indigo-600" /> AI Book Profiler
        </h2>
        <p className="text-base text-slate-600">
          Enter any book title and author. Our AI will instantly research its themes, reading time, moods, and emotional impact to scaffold a complete discovery entry.
        </p>
        {error && <p className="text-sm font-medium text-red-600 mt-3 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
      </div>
      
      <div className="flex w-full md:w-auto gap-3 z-10">
        <div className="relative flex-1 md:w-80">
          <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="e.g. Man's Search for Meaning" 
            value={bookTitle} 
            onChange={e => setBookTitle(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-slate-900 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        <button 
          onClick={handleGenerate}
          disabled={loading || !bookTitle.trim()}
          className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:hover:scale-100 cursor-pointer whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {loading ? "Researching..." : "Auto-Generate"}
        </button>
      </div>
    </div>
  );
}

