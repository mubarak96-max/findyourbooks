import BookForm from "@/components/admin/BookForm";
import Link from 'next/link';
import { adminDb } from "@/lib/firebase-admin";
import { BookCategory } from "@/types/database";
import { serializeData } from "@/lib/utils";

async function getCategories(): Promise<BookCategory[]> {
  try {
    if (!adminDb) return [];
    const snapshot = await adminDb.collection('categories').orderBy('name').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...serializeData(doc.data()) })) as BookCategory[];
  } catch (error) {
    return [];
  }
}

export default async function NewBookPage() {
  const categories = await getCategories();
  
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/books" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
          &larr; Back to Books
        </Link>
        <h1 className="text-2xl font-bold mt-4 text-slate-900">Add New Book</h1>
        <p className="text-slate-600 mt-1">Create a new book discovery entry.</p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200">
        <BookForm categories={categories} isEdit={false} />
      </div>
    </div>
  );
}

