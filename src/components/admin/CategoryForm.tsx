'use client';

import { useState } from 'react';
import { BookCategory } from '@/types/database';
import { createCategory, updateCategory } from '@/app/admin/actions';
import { Save, Loader2, AlertCircle, Tags, Info } from 'lucide-react';

interface CategoryFormProps {
  initialData?: BookCategory;
  isEdit?: boolean;
}

export default function CategoryForm({ initialData, isEdit }: CategoryFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<Partial<BookCategory>>(initialData || {
    name: '',
    slug: '',
    description: '',
    type: 'mood'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Auto-generate slug if empty
    if (!isEdit && !formData.slug && formData.name) {
      formData.slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    try {
      if (isEdit && initialData?.slug) {
        await updateCategory(initialData.slug, formData);
      } else {
        await createCategory(formData);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 md:p-12 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 max-w-3xl">
      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
            <Tags className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 leading-tight">Taxonomy Details</h2>
            <p className="text-sm text-slate-500 font-medium">Define a new discovery hook for readers.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Label Name *</label>
              <input required type="text" name="name" value={formData.name || ''} onChange={handleChange} placeholder="e.g. Melancholic" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-300" />
            </div>
            
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">URL Slug {isEdit ? '' : '*'}</label>
              <input type="text" required={!isEdit} name="slug" value={formData.slug || ''} onChange={handleChange} placeholder="melancholic" disabled={isEdit} className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-slate-400 font-semibold outline-none disabled:opacity-75 cursor-not-allowed" />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Classification Type</label>
              <select name="type" value={formData.type} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer">
                <option value="mood">Mood (Emotional State)</option>
                <option value="theme">Theme (Literary Motif)</option>
                <option value="situation">Life Situation (Practical Need)</option>
              </select>
            </div>

            <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/50 flex gap-3">
              <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-500 leading-normal font-medium">
                Classification helps organize how this category appears in the browse interface and filters.
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">SEO Description *</label>
          <textarea required name="description" value={formData.description || ''} onChange={handleChange} rows={4} placeholder="Explore the most melancholic literature for when you need a good cry..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition-all placeholder:text-slate-300" />
        </div>
      </div>

      <div className="flex justify-end gap-4 border-t border-slate-100 pt-8">
        <button 
          type="button" 
          onClick={() => window.history.back()}
          className="px-6 py-3 rounded-xl font-bold text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all cursor-pointer"
        >
          Discard
        </button>
        <button 
          type="submit" 
          disabled={loading}
          className="px-8 py-3 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-70 flex items-center gap-2 cursor-pointer active:scale-95"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {isEdit ? 'Update Details' : 'Add to Taxonomy'}
        </button>
      </div>
    </form>
  );
}

