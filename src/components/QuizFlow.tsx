'use client';
import { useState } from 'react';
import { getQuizRecommendations } from '@/app/quiz/actions';
import { Book } from '@/types/database';
import BookCard from './BookCard';
import { Loader2 } from 'lucide-react';

export default function QuizFlow() {
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState('');
  const [intent, setIntent] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [time, setTime] = useState(0);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Book[]>([]);

  const handleComplete = async (selectedTime: number) => {
    setTime(selectedTime);
    setLoading(true);
    setStep(4);
    const books = await getQuizRecommendations(mood, intent, selectedTime);
    setResults(books);
    setLoading(false);
  };

  if (step === 1) {
    return (
      <div className="max-w-3xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 py-12">
        <h2 className="text-3xl font-bold text-slate-900">How are you feeling today?</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {['Reflective', 'Hopeful', 'Anxious', 'Lost', 'Burned Out', 'Melancholy'].map(m => (
            <button key={m} onClick={() => { setMood(m); setStep(2); }} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-500 hover:shadow-md transition-all text-lg font-bold text-slate-700 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {m}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 py-12">
        <h2 className="text-3xl font-bold text-slate-900">What do you need a book to do right now?</h2>
        <div className="grid grid-cols-1 gap-4">
          {[
            { id: 'escape', label: 'Take me somewhere entirely different (Pure Escapism)' },
            { id: 'comfort', label: 'Be a warm, familiar hug (Comfort)' },
            { id: 'motivation', label: 'Help me get unstuck (Motivation)' },
            { id: 'cry', label: 'Give me a safe place to feel (Catharsis)' },
          ].map(i => (
             <button key={i.id} onClick={() => { setIntent(i.id); setStep(3); }} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-500 hover:shadow-md transition-all text-lg font-bold text-slate-700 hover:text-indigo-600">
              {i.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 py-12">
        <h2 className="text-3xl font-bold text-slate-900">How much time do you have?</h2>
        <div className="grid grid-cols-1 gap-4">
          {[
            { val: 5, label: 'A quick read (Under 5 hours)' },
            { val: 10, label: 'A weekend binge (5 - 10 hours)' },
            { val: 0, label: 'I want a long journey (10+ hours)' },
          ].map(t => (
             <button key={t.val} onClick={() => handleComplete(t.val)} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-500 hover:shadow-md transition-all text-lg font-bold text-slate-700 hover:text-indigo-600">
              {t.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 4) {
    return (
      <div className="max-w-5xl mx-auto animate-in fade-in duration-500 py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
             <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
             <p className="text-xl text-slate-600 font-medium">Scanning the library for your exact matches...</p>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Your Perfect Matches</h2>
              <p className="text-lg text-slate-600">Curated based on your mood: <span className="font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{mood}</span></p>
            </div>
            
            {results.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                 {results.map(b => (
                    <BookCard key={b.slug} book={b} />
                 ))}
               </div>
            ) : (
               <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
                 <h3 className="text-2xl font-bold text-slate-900 mb-4">We're still expanding our library.</h3>
                 <p className="text-lg text-slate-600 mb-8">We didn't find a perfect match for that exact combination yet. Try adjusting your time constraints or pick a different intent.</p>
                 <button onClick={() => setStep(1)} className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">Start Over</button>
               </div>
            )}
            
            {results.length > 0 && (
              <div className="text-center pt-12">
                <button onClick={() => setStep(1)} className="text-slate-500 font-bold hover:text-indigo-600 hover:underline transition-colors">Take the quiz again</button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
}
