'use client';

import { useState } from 'react';
import { CustomPage, Book } from '@/types/database';
import { createPage, updatePage } from '@/app/admin/actions';
import { Save, Loader2, AlertCircle, Layout, BookOpen } from 'lucide-react';

interface PageFormProps {
  initialData?: CustomPage;
  availableBooks: Book[];
  isEdit?: boolean;
}

export default function PageForm({ initialData, availableBooks, isEdit }: PageFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<Partial<CustomPage>>(initialData || {
    slug: '',
    title: '',
    metaDescription: '',
    templateType: 'curated-list',
    bookSlugs: []
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBookToggle = (bookSlug: string) => {
    setFormData(prev => {
      const currentSlugs = prev.bookSlugs || [];
      if (currentSlugs.includes(bookSlug)) {
        return { ...prev, bookSlugs: currentSlugs.filter(s => s !== bookSlug) };
      } else {
        return { ...prev, bookSlugs: [...currentSlugs, bookSlug] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (!formData.slug) {
      setError('Slug is required');
      setLoading(false);
      return;
    }

    try {
      if (isEdit && initialData?.slug) {
        await updatePage(initialData.slug, formData);
      } else {
        await createPage(formData);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Layout className="w-5 h-5 text-indigo-600" />
            Page Configuration
          </h2>
          
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Page Title (H1 & Meta) *</label>
            <input required type="text" name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Best Sci-Fi Books for Deep Thinking" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">URL Slug *</label>
            <input required type="text" name="slug" value={formData.slug} onChange={handleChange} placeholder="best-scifi-books" disabled={isEdit} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 outline-none disabled:bg-slate-100 disabled:opacity-50" />
            <p className="text-xs text-slate-400 mt-1">Will be hosted at `/p/[slug]`</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Meta Description *</label>
            <textarea required name="metaDescription" value={formData.metaDescription} onChange={handleChange} rows={3} placeholder="Discover the top rated science fiction books that..." className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Editorial Verdict (Optional HTML)</label>
            <textarea name="editorialVerdict" placeholder="<p>An AI-generated or custom written deep-dive overview...</p>" value={formData.editorialVerdict || ''} onChange={handleChange} rows={5} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none font-mono text-xs" />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Template Layout</label>
            <select name="templateType" value={formData.templateType} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer">
              <option value="curated-list">Curated List / Situation (Hero + Grid)</option>
              <option value="comparison">Head-to-Head Comparison (2 Books)</option>
              <option value="alternatives">Books Like Analysis (1 Target + Recommendations)</option>
              <option value="mood-list">Mood-Based Collection</option>
              <option value="theme-list">Thematic Deep-Dive</option>
            </select>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-h-[600px] flex flex-col">
          <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Link Books
          </h2>
          <p className="text-sm text-slate-500 mb-4">Pick which books should appear on this custom page.</p>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            {availableBooks.map(book => {
              const checked = formData.bookSlugs?.includes(book.slug || '');
              return (
                <label key={book.slug} className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200 ${checked ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleBookToggle(book.slug || '')}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <div>
                      <div className="font-bold text-sm text-slate-900">{book.title}</div>
                      <div className="text-xs text-slate-500">{book.author}</div>
                    </div>
                  </div>
                  {checked && <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />}
                </label>
              );
            })}
            
            {availableBooks.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-12 italic">No books available to select. Add books first.</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-4 border-t border-slate-200 pt-6">
        <button 
          type="button" 
          onClick={() => window.history.back()}
          className="px-6 py-3 rounded-xl font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Discard
        </button>
        <button 
          type="submit" 
          disabled={loading}
          className="px-8 py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-70 flex items-center gap-2 cursor-pointer"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {isEdit ? 'Update Page' : 'Publish Page'}
        </button>
      </div>
    </form>
  );
}

