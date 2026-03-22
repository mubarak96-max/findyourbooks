import { adminDb } from "@/lib/firebase-admin";
import { Book, BookCategory } from "@/types/database";
import { notFound } from "next/navigation";
import BookForm from "@/components/admin/BookForm";
import Link from "next/link";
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

async function getBook(slug: string): Promise<Book | null> {
  if (!slug || slug.startsWith('[') || slug === 'undefined') return null;
  if (!adminDb) return null;
  const doc = await adminDb.collection('books').doc(slug).get();
  return doc.exists ? ({ id: doc.id, ...serializeData(doc.data()) } as Book) : null;
}

export default async function EditBookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [book, categories] = await Promise.all([
    getBook(slug),
    getCategories()
  ]);

  if (!book) {
    notFound(); 
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <Link href="/admin/books" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
          &larr; Back to Books
        </Link>
        <h1 className="text-2xl font-bold mt-4 text-slate-900">Edit {book.title}</h1>
        <p className="text-slate-600 mt-1">Update book details, themes, or regenerate AI insights.</p>
        
        <div className="mt-8">
          <BookForm initialData={book} categories={categories} isEdit={true} />
        </div>
      </div>
    </div>
  );
}

