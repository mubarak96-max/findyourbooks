import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";
import { notFound } from "next/navigation";
import { RefreshCw, Sparkles } from "lucide-react";

interface RecommendationsPageProps {
  params: Promise<{
    slug: string;
  }>;
}


async function getTargetBook(slug: string): Promise<Book | null> {
  if (!slug || slug === 'undefined' || slug.includes('[')) return null;
  const snapshot = await adminDb.collection('books').where('slug', '==', slug).limit(1).get();
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Book;
}

async function getSimilarBooks(slugs: string[]): Promise<Book[]> {
  if (!slugs || !Array.isArray(slugs) || slugs.length === 0) return [];
  const validSlugs = slugs.filter(s => s && typeof s === 'string');
  if (validSlugs.length === 0) return [];
  
  const snapshot = await adminDb.collection('books').where('slug', 'in', validSlugs).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
}

export default async function RecommendationsPage({ params }: RecommendationsPageProps) {
  const { slug } = await params;
  const targetBook = await getTargetBook(slug);

  if (!targetBook) {
    notFound();
  }

  const similarBooks = await getSimilarBooks(targetBook.similarBookSlugs);

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <header className="mb-12 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-sm font-medium mb-6">
          <RefreshCw className="w-4 h-4" />
          <span>Intelligent Discovery</span>
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Books to read after <span className="text-indigo-600">{targetBook.title}</span>
        </h1>
        <p className="text-xl text-slate-600">
          If you enjoyed {targetBook.author}'s work, you'll appreciate these titles selected based on shared themes, moods, and emotional depth.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {similarBooks.map(book => (
          <div key={book.slug} className="space-y-4">
            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-1" />
              <p className="text-sm text-indigo-900 leading-relaxed font-medium">
                {book.aiInsights?.similarityReason || `Shares deep thematic resonance and a similar ${book.moods[0]} mood.`}
              </p>
            </div>
            <BookCard book={book} />
          </div>
        ))}
      </div>

      {similarBooks.length === 0 && (
        <div className="bg-slate-50 p-12 text-center rounded-2xl border border-dashed border-slate-200">
          <p className="text-slate-500 text-lg">No recommendations found for this book yet.</p>
        </div>
      )}
    </div>
  );
}
