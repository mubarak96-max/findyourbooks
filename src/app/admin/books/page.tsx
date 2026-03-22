import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { deleteBook } from "@/app/admin/actions";
import Link from "next/link";
import { Plus, Edit2, Trash2, Sparkles, ExternalLink, BookOpen } from "lucide-react";
import AutoGenerateBook from "@/components/admin/AutoGenerateBook";
import { BookCategory } from "@/types/database";
import { serializeData } from "@/lib/utils";

export const dynamic = 'force-dynamic';

async function getAdminBooks(): Promise<Book[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('books').orderBy('title').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as Book[];
  } catch (error) {
    console.error("Error fetching books:", error);
    return [];
  }
}

async function getCategories(): Promise<BookCategory[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('categories').orderBy('name').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as BookCategory[];
  } catch (error) {
    return [];
  }
}

export default async function AdminBooksPage() {
  const [books, categories] = await Promise.all([getAdminBooks(), getCategories()]);

  return (
    <div className="space-y-6">
      {/* Rapid AI Builder */}
      <AutoGenerateBook />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 mt-8 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Books Database</h1>
          <p className="text-slate-500 mt-1">Manage all your platform's curated book discoveries.</p>
        </div>
        <Link href="/admin/books/new" className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
          <Plus className="w-4 h-4" /> Add New Book
        </Link>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 whitespace-nowrap">Title & Author</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 whitespace-nowrap">Reading Time</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 whitespace-nowrap">Difficulty</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 whitespace-nowrap">AI Insights</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {books.map((book) => (
                <tr key={book.slug} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900 flex items-center gap-2">
                      {book.title}
                      <Link href={`/books/${book.slug}`} target="_blank" className="text-slate-400 hover:text-indigo-600 transition-colors opacity-0 group-hover:opacity-100">
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{book.author} | {book.slug}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-slate-600">
                      {book.readingTime}h
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md text-xs text-slate-600 border border-slate-200 capitalize">
                      {book.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {book.aiInsights ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-700 rounded-md text-xs font-medium border border-green-100">
                        <Sparkles className="w-3 h-3" /> Insights Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-md text-xs font-medium border border-amber-100">
                        Missing
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/books/${book.slug}/edit`} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <form action={deleteBook.bind(null, book.slug)}>
                        <button type="submit" className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              
              {books.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <BookOpen className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    No books found in the database.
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

