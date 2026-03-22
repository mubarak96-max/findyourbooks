import { adminDb } from "@/lib/firebase-admin";
import { Book, CustomPage } from "@/types/database";
import { notFound } from "next/navigation";
import PageForm from "@/components/admin/PageForm";
import Link from "next/link";
import { serializeData } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";

async function getPage(slug: string): Promise<CustomPage | null> {
  if (!slug || slug.startsWith('[') || slug === 'undefined') return null;
  if (!adminDb) return null;
  const doc = await adminDb.collection('pages').doc(slug).get();
  return doc.exists ? ({ id: doc.id, ...serializeData(doc.data()) } as CustomPage) : null;
}

async function getAvailableBooks(): Promise<Book[]> {
  if (!adminDb) return [];
  const snapshot = await adminDb.collection('books').orderBy('title').get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as Book[];
}

export default async function EditPagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [page, books] = await Promise.all([
    getPage(slug),
    getAvailableBooks()
  ]);

  if (!page) {
    notFound();
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div>
        <Link href="/admin/pages" className="inline-flex items-center gap-1 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Custom Pages
        </Link>
        <h1 className="text-3xl font-black text-slate-900 mt-4">Edit Page: <span className="text-indigo-600">{page.title}</span></h1>
      </div>

      <PageForm initialData={page} availableBooks={books} isEdit={true} />
    </div>
  );
}

