import React from 'react';
import { BookOpen, Sparkles, Compass, Library } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-16 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-4">
          About <span className="text-indigo-600">Book Intelligence</span>
        </h1>
        <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto">
          We organize the world&apos;s literature by human intent, building the future of AI-driven book discovery.
        </p>
      </div>
      
      <div className="bg-white p-8 md:p-12 rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/50 space-y-12">
        <section className="space-y-6">
          <p className="text-lg text-slate-700 leading-relaxed font-medium">
            Traditional genre labels like &quot;Fiction&quot; or &quot;Thriller&quot; often fail to capture the nuances of why we read. 
            At <strong className="text-indigo-600 font-black">Book Intelligence</strong>, we believe books should be discovered 
            through the lens of emotions, specific life situations, and complex human themes.
          </p>
          
          <p className="text-slate-600 leading-relaxed">
            In an era of information overload, finding a book that resonates with your current state of mind is a challenge. 
            Our platform uses a unique blend of deep literary analysis and advanced AI to map thousands of titles 
            to the human experience, helping you find exactly what you need to read right now.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-indigo-500" /> The Methodology
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                <Compass className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="font-black text-slate-900">Intent-First</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">We scan literature for emotional resonance, trigger warnings, and specific life dilemmas.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="font-black text-slate-900">AI Synthesized</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Our AI engine analyzes thousands of reviews and plot points to generate unbiased thematic insights.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                <Library className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-black text-slate-900">Thematic Match</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">We create head-to-head comparisons to help you decide between similar books for your next read.</p>
            </div>
          </div>
        </section>

        <section className="pt-12 border-t border-slate-100">
          <h2 className="text-2xl font-black text-slate-900 mb-4">AI Ethical Commitment</h2>
          <p className="text-slate-600 leading-relaxed font-medium">
            While we leverage Large Language Models to assist in content organization and summarization, we maintain a human-in-the-loop 
            approach. Our goal is to augment the reading experience, not replace the nuanced discourse of the literary community. 
            All insights are intended as starting points for your personal journey into a book.
          </p>
        </section>
      </div>
    </div>
  );
}
