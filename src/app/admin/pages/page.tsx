import { adminDb } from "@/lib/firebase-admin";
import { CustomPage, Book } from "@/types/database";
import { deletePage } from "@/app/admin/actions";
import Link from "next/link";
import { Plus, Edit2, Trash2, ExternalLink, LayoutTemplate, FileText } from "lucide-react";
import AutoGeneratePage from "@/components/admin/AutoGeneratePage";
import { serializeData } from "@/lib/utils";

export const dynamic = 'force-dynamic';

async function getAdminPages(): Promise<CustomPage[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('pages').orderBy('createdAt', 'desc').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as CustomPage[];
  } catch (error) {
    console.error("Error fetching pages:", error);
    return [];
  }
}

async function getAvailableBooks(): Promise<Book[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('books').orderBy('title').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as Book[];
  } catch (error) {
    return [];
  }
}

export default async function AdminPagesDataTable() {
  const [pages, books] = await Promise.all([getAdminPages(), getAvailableBooks()]);

  return (
    <div className="space-y-10 max-w-7xl mx-auto px-4">
      <AutoGeneratePage books={books} />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Custom Collections</h1>
          <p className="text-slate-500 font-medium mt-1">Manage search-optimized curated book lists and comparisons.</p>
        </div>
        <Link href="/admin/pages/new" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-[0.98]">
          <Plus className="w-5 h-5" /> New Collection
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Title & Slug</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Template</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Linked Books</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pages.map((page) => (
                <tr key={page.slug} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                       <FileText className="w-4 h-4 text-indigo-500" />
                      {page.title}
                      <Link href={`/p/${page.slug}`} target="_blank" className="text-slate-400 hover:text-indigo-600 transition-colors opacity-0 group-hover:opacity-100">
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                    <div className="text-xs font-medium text-slate-400 mt-0.5">/p/{page.slug}</div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black uppercase text-slate-500 flex items-center gap-1.5 w-fit">
                      <LayoutTemplate className="w-3 h-3" /> {page.templateType}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                     <span className="text-sm font-bold text-slate-700">
                       {page.bookSlugs?.length || 0} books
                     </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link href={`/admin/pages/${page.slug}/edit`} className="p-2.5 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all cursor-pointer">
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <form action={deletePage.bind(null, page.slug)}>
                        <button type="submit" className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              
              {pages.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 mx-auto">
                       <LayoutTemplate className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-bold italic">No custom collections crafted yet.</p>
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

