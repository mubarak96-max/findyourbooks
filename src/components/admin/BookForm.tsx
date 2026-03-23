'use client';

import { useState } from 'react';
import { Book, AIInsights, BookCategory } from '@/types/database';
import { createBook, updateBook, generateFullBookProfile, uploadCoverImage } from '@/app/admin/actions';
import { Sparkles, Save, Loader2, AlertCircle, BookOpen, Clock, Tag, User, UploadCloud } from 'lucide-react';

interface BookFormProps {
  initialData?: Book;
  categories: BookCategory[];
  isEdit?: boolean;
}

export default function BookForm({ initialData, categories, isEdit }: BookFormProps) {
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<Partial<Book>>(initialData || {
    title: '',
    slug: '',
    author: '',
    pages: 0,
    readingTime: 0,
    audiobookLength: 0,
    genre: [],

    themes: [],
    moods: [],
    lifeSituations: [],
    endingType: 'happy',
    difficulty: 'intermediate',

    triggerWarnings: [],
    formatSuitability: [],
    similarBookSlugs: [],
    quotes: [],
    description: '',
    coverImageUrl: '',
    avgRating: 0,
    affiliateLinks: { amazon: '', bookshop: '', audible: '' },
    summary: '',
    summaryTakeaways: [],
    aiInsights: undefined
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numberFields = ['pages', 'readingTime', 'audiobookLength', 'avgRating'];
    setFormData(prev => ({ ...prev, [name]: numberFields.includes(name) ? Number(value) : value }));
  };

  const handleArrayChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, field: keyof Book) => {
    const value = e.target.value;
    const arrayValues = value.split(',').map(s => s.trim()).filter(Boolean);
    setFormData(prev => ({ ...prev, [field]: arrayValues }));
  };

  const handleAiInsightsChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>, field: keyof AIInsights) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      aiInsights: {
        ...(prev.aiInsights || {} as AIInsights),
        [field]: value
      }
    }));
  };

  const handleAffiliateChange = (e: React.ChangeEvent<HTMLInputElement>, store: 'amazon' | 'bookshop' | 'audible') => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      affiliateLinks: {
        ...(prev.affiliateLinks || {}),
        [store]: value
      }
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      setError('');
      
      const uploadData = new FormData();
      uploadData.append('file', file);
      
      const url = await uploadCoverImage(uploadData);
      
      setFormData(prev => ({ ...prev, coverImageUrl: url }));
    } catch (err: any) {
      console.error("Error uploading image:", err);
      setError(err.message || "Failed to upload image. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleGenerateAI = async () => {
    if (!formData.title) {
      setError("Please enter a Book Title first.");
      return;
    }
    setAiLoading(true);
    setError('');
    try {
      const profile = await generateFullBookProfile(formData.title);
      
      setFormData(prev => ({
        ...prev,
        slug: profile.slug || prev.slug,
        author: profile.author || prev.author,
        pages: profile.pages || prev.pages,
        readingTime: profile.reading_time || prev.readingTime,
        audiobookLength: profile.audiobook_length || prev.audiobookLength,
        genre: profile.genre || prev.genre,
        themes: profile.themes?.length ? profile.themes : prev.themes,
        moods: profile.moods?.length ? profile.moods : prev.moods,
        lifeSituations: profile.life_situations?.length ? profile.life_situations : prev.lifeSituations,
        endingType: profile.ending_type || prev.endingType,
        difficulty: profile.difficulty || prev.difficulty,
        triggerWarnings: profile.trigger_warnings || prev.triggerWarnings,
        formatSuitability: profile.format_suitability || prev.formatSuitability,
        similarBookSlugs: profile.similar_book_slugs || prev.similarBookSlugs,
        quotes: profile.quotes || prev.quotes,
        description: profile.description || prev.description,
        aiInsights: {
          whyItFits: profile.why_it_fits,
          antiRecommendation: profile.anti_recommendation,
        }
      }));
    } catch (err: any) {
      setError(err.message || 'Failed to auto-generate book profile.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit && initialData?.slug) {
        await updateBook(initialData.slug, formData);
      } else {
        await createBook(formData);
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
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Book Identity
          </h2>
          
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Book Title *</label>
            <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Author *</label>
            <input required type="text" name="author" value={formData.author} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Slug (URL)</label>
            <input type="text" name="slug" value={formData.slug || ''} onChange={handleChange} placeholder="auto-generated-if-empty" disabled={isEdit} className="w-full bg-slate-100 border border-slate-200 rounded-lg px-4 py-2 text-slate-500 outline-none disabled:opacity-50" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-semibold text-slate-500 mb-1">Cover Image</label>
              <div className="flex gap-4">
                <input type="text" name="coverImageUrl" value={formData.coverImageUrl || ''} onChange={handleChange} placeholder="https://..." className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
                <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-6 py-2 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors whitespace-nowrap">
                  {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin text-indigo-600" /> : <UploadCloud className="w-4 h-4 text-indigo-600" />}
                  {uploadingImage ? 'Uploading...' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-500 mb-1">Average Rating (0-5)</label>
              <input type="number" step="0.1" max="5" min="0" name="avgRating" value={formData.avgRating || 0} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-500 mb-1">Difficulty</label>
              <select name="difficulty" value={formData.difficulty as string} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none capitalize">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-500 mb-1">Ending Type</label>
              <select name="endingType" value={formData.endingType as string} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none capitalize">
                <option value="happy">Happy</option>
                <option value="sad">Sad</option>
                <option value="bittersweet">Bittersweet</option>
                <option value="ambiguous">Ambiguous</option>
                <option value="tragic">Tragic</option>
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pages</label>
              <input type="number" name="pages" value={formData.pages} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Reading Time (h)</label>
              <input type="number" name="readingTime" value={formData.readingTime} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Audio (h)</label>
              <input type="number" name="audiobookLength" value={formData.audiobookLength} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Description *</label>
            <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
          </div>

          <div className="pt-6 border-t border-slate-100 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Dedicated Summary Page
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">3-5 Line Summary</label>
              <textarea name="summary" value={formData.summary || ''} onChange={handleChange} rows={3} className="w-full bg-indigo-50/30 border border-indigo-100 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none" placeholder="A punchy summary of the book's core argument..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Extended Takeaways (7-10, comma separated)</label>
              <textarea 
                value={formData.summaryTakeaways?.join(', ') || ''} 
                onChange={(e) => handleArrayChange(e, 'summaryTakeaways')} 
                rows={3} 
                className="w-full bg-indigo-50/30 border border-indigo-100 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none" 
                placeholder="Key insight 1, Key insight 2, ..." 
              />
              <p className="text-[10px] text-slate-400 mt-1">These will appear on the dedicated /summary page.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            Categorization
          </h2>
          
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Moods (comma separated)</label>
            <input type="text" value={formData.moods?.join(', ') || ''} onChange={(e) => handleArrayChange(e, 'moods')} placeholder="Reflective, Hopeful, Melancholy" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Themes (comma separated)</label>
            <input type="text" value={formData.themes?.join(', ') || ''} onChange={(e) => handleArrayChange(e, 'themes')} placeholder="Identity, Mortality, Nature" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Life Situations (comma separated)</label>
            <input type="text" value={formData.lifeSituations?.join(', ') || ''} onChange={(e) => handleArrayChange(e, 'lifeSituations')} placeholder="Career Change, Grieving, New Parent" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
             <label className="block text-sm font-semibold text-slate-500 mb-1">Trigger Warnings (comma separated)</label>
             <input type="text" value={formData.triggerWarnings?.join(', ') || ''} onChange={(e) => handleArrayChange(e, 'triggerWarnings')} placeholder="Violence, Trauma" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>

          <div>
             <label className="block text-sm font-semibold text-slate-500 mb-1">Similar Book Slugs (comma separated)</label>
             <input type="text" value={formData.similarBookSlugs?.join(', ') || ''} onChange={(e) => handleArrayChange(e, 'similarBookSlugs')} placeholder="slug-1, slug-2" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <span className="w-5 h-5 flex items-center justify-center bg-green-100 text-green-600 rounded-full font-bold text-xs">$</span>
          Monetization & Affiliates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Amazon URL</label>
            <input type="text" value={formData.affiliateLinks?.amazon || ''} onChange={(e) => handleAffiliateChange(e, 'amazon')} placeholder="https://amazon.com/..." className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Bookshop.org URL</label>
            <input type="text" value={formData.affiliateLinks?.bookshop || ''} onChange={(e) => handleAffiliateChange(e, 'bookshop')} placeholder="https://bookshop.org/..." className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-500 mb-1">Audible URL</label>
            <input type="text" value={formData.affiliateLinks?.audible || ''} onChange={(e) => handleAffiliateChange(e, 'audible')} placeholder="https://audible.com/..." className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-indigo-600 rounded-[2rem] p-8 text-white flex flex-col gap-6 shadow-xl shadow-indigo-200">
        <div className="flex justify-between items-center relative">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> AI Insight Engine
            </h2>
            <p className="text-sm opacity-80 mt-1">
              Deep-research this title using OpenRouter to fill in thematic analysis and emotional context.
            </p>
          </div>
          <button 
            type="button" 
            onClick={handleGenerateAI}
            disabled={aiLoading || !formData.title}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-lg font-medium transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {aiLoading ? 'Researching...' : 'Run AI Research'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
          <div>
             <label className="block text-sm font-bold uppercase tracking-wider opacity-70 mb-1 text-xs">Why It Fits (Thematic Hook)</label>
             <textarea value={formData.aiInsights?.whyItFits || ''} onChange={(e) => handleAiInsightsChange(e, 'whyItFits')} rows={4} className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/30 focus:ring-2 focus:ring-white outline-none resize-none" />
          </div>
          <div>
             <label className="block text-sm font-bold uppercase tracking-wider opacity-70 mb-1 text-xs">Anti-Recommendation (Who should avoid?)</label>
             <textarea value={formData.aiInsights?.antiRecommendation || ''} onChange={(e) => handleAiInsightsChange(e, 'antiRecommendation')} rows={4} className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/30 focus:ring-2 focus:ring-white outline-none resize-none" />
          </div>

          <div className="md:col-span-2 pt-4 border-t border-white/10">
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-bold uppercase tracking-wider opacity-70 text-xs">Memorable Quotes</label>
              <button type="button" onClick={() => {
                const current = formData.quotes || [];
                setFormData(p => ({ ...p, quotes: [...current, ''] }));
              }} className="text-xs font-bold text-white hover:underline cursor-pointer">+ Add Quote</button>
            </div>
            <div className="space-y-3">
              {(formData.quotes || []).map((quote, i) => (
                <div key={i} className="flex gap-2">
                  <input type="text" value={quote} onChange={(e) => {
                    const newQuotes = [...(formData.quotes || [])];
                    newQuotes[i] = e.target.value;
                    setFormData(p => ({ ...p, quotes: newQuotes }));
                  }} className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-white outline-none" />
                  <button type="button" onClick={() => {
                    const newQuotes = (formData.quotes || []).filter((_, index) => index !== i);
                    setFormData(p => ({ ...p, quotes: newQuotes }));
                  }} className="text-white/50 hover:text-white font-bold px-2 cursor-pointer transition-colors">&times;</button>
                </div>
              ))}
            </div>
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
          {isEdit ? 'Update Book' : 'Publish Book'}
        </button>
      </div>
    </form>
  );
}
