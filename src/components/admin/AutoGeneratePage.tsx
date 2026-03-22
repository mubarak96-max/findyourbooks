'use client';

import { useState } from 'react';
import { Sparkles, Loader2, Library } from 'lucide-react';
import { autoCreateCustomPage } from '@/app/admin/actions';
import { Book } from '@/types/database';

export default function AutoGeneratePage({ books }: { books: Book[] }) {
  const [topic, setTopic] = useState('');
  const [templateType, setTemplateType] = useState<'comparison' | 'alternatives' | 'curated-list' | 'mood-list' | 'theme-list'>('curated-list');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');
    try {
      const minimalBooks = books.map(b => ({ 
        slug: b.slug as string, 
        title: b.title as string, 
        author: b.author as string 
      }));
      await autoCreateCustomPage(topic, templateType, minimalBooks);
    } catch (err: any) {
      setError(err.message || "Failed to auto-generate page");
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 bg-gradient-to-br from-indigo-50/50 to-white flex flex-col md:flex-row items-center gap-6 shadow-xl shadow-slate-200/50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="flex-1 z-10">
        <h2 className="text-2xl font-black flex items-center gap-3 text-slate-900 mb-2">
          <Library className="w-6 h-6 text-indigo-600" /> AI Collection Architect
        </h2>
        <p className="text-base text-slate-600 leading-relaxed max-w-xl">
          Enter a reading intent (e.g. &quot;Historical Fiction for Grieving&quot; or &quot;1984 vs Brave New World&quot;). The AI will architect a custom editorial and match it to your library.
        </p>
        {error && <p className="text-sm font-bold text-red-500 mt-3 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4" /> {error}
        </p>}
      </div>
      
      <div className="flex flex-col w-full md:w-auto gap-3 z-10">
        <select 
          value={templateType} 
          onChange={e => setTemplateType(e.target.value as any)}
          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer appearance-none"
        >
          <option value="curated-list">Books for Situation (Top Recommendations)</option>
          <option value="comparison">Head-to-Head (Compare 2 Books)</option>
          <option value="alternatives">Reading Alternatives (If you loved X, read Y)</option>
          <option value="mood-list">Emotional Mood Collection</option>
        </select>
        
        <div className="flex w-full md:w-auto gap-3">
          <input 
            type="text" 
            placeholder={
              templateType === 'comparison' ? "e.g. Sapiens vs Guns, Germs, and Steel" :
              templateType === 'alternatives' ? "e.g. Books like Atomic Habits" :
              "e.g. Sci-Fi for existential dread"
            }
            value={topic} 
            onChange={e => setTopic(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            className="flex-1 w-full md:w-72 bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <button 
            onClick={handleGenerate}
            disabled={loading || !topic.trim()}
            className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-slate-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {loading ? "Building..." : "Build"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { AlertCircle } from 'lucide-react';

