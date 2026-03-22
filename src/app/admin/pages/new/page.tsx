import PageForm from "@/components/admin/PageForm";
import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import Link from 'next/link';
import { serializeData } from "@/lib/utils";
import { ChevronLeft, Sparkles } from "lucide-react";

async function getAvailableBooks(): Promise<Book[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('books').orderBy('title').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as Book[];
  } catch (error) {
    console.error("Error fetching books:", error);
    return [];
  }
}

export default async function NewCustomPage() {
  const books = await getAvailableBooks();
  
  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div>
        <Link href="/admin/pages" className="inline-flex items-center gap-1 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Custom Pages
        </Link>
        <div className="flex items-center gap-3 mt-4">
          <h1 className="text-3xl font-black text-slate-900">Create New Collection</h1>
          <div className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> SEO Optimized
          </div>
        </div>
        <p className="text-slate-500 font-medium mt-1">Design a new curated list or thematic grouping for your readers.</p>
      </div>

      <PageForm availableBooks={books} isEdit={false} />
    </div>
  );
}

