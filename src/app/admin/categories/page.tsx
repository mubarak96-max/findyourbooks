import { adminDb } from "@/lib/firebase-admin";
import { BookCategory } from "@/types/database";
import { deleteCategory } from "@/app/admin/actions";
import Link from "next/link";
import { Plus, Edit2, Trash2, Tags, Hash } from "lucide-react";

export const dynamic = 'force-dynamic';

async function getCategories(): Promise<BookCategory[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('categories').orderBy('name').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BookCategory[];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-10 max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Taxonomy & Mapping</h1>
          <p className="text-slate-500 font-medium mt-1">Manage discovery labels (Moods, Themes, Situations) for the library.</p>
        </div>
        <Link href="/admin/categories/new" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-[0.98]">
          <Plus className="w-5 h-5" /> New Label
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-left">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Label Name</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">URL Identifier</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr key={cat.slug} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                       <Tags className="w-4 h-4 text-indigo-500" />
                       {cat.name}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                      cat.type === 'mood' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      cat.type === 'theme' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                      'bg-emerald-50 text-emerald-600 border-emerald-100'
                    }`}>
                      {cat.type || 'mood'}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-400">
                      <Hash className="w-3.5 h-3.5" />
                      {cat.slug}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/categories/${cat.slug}/edit`} className="p-2.5 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all cursor-pointer">
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <form action={deleteCategory.bind(null, cat.slug)}>
                        <button type="submit" className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              
              {categories.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 mx-auto">
                       <Tags className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-bold italic">No labels defined in the taxonomy yet.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

