import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";
import { Sparkles, ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";

// Force dynamic rendering if we want real-time updates, or leave static with revalidate
export const revalidate = 3600; // Revalidate every hour

async function getFeaturedBooks(): Promise<Book[]> {
  try {
    if (!adminDb) {
      console.warn("adminDb is not initialized. Returning empty books array.");
      return [];
    }
    const snapshot = await adminDb.collection('books').limit(6).get();
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Book[];
  } catch (error) {
    console.error("Error fetching books:", error);
    return [];
  }
}


export default async function Home() {
  const books = await getFeaturedBooks();

  return (
    <div className="flex flex-col gap-16 pb-12">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 flex flex-col items-center text-center animate-fade-in">


        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
          Discover books by <br className="hidden md:block" />
          <span className="text-indigo-600">human intent</span>
        </h1>

        <p className="text-xl text-slate-600 mb-10 max-w-2xl px-4">
          Moods, life situations, and themes. Find your next transformative read with AI-powered insights that understand <strong>why</strong> a book fits you.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4">
          <Link href="/books" className="px-8 py-4 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2">
            Explore All Books
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/browse" className="px-8 py-4 rounded-xl border border-slate-200 bg-white font-semibold hover:bg-slate-50 transition-all text-slate-900 shadow-sm">
            Browse Categories
          </Link>
        </div>
      </section>

      {/* Featured Books Grid */}
      <section className="max-w-7xl mx-auto px-4 w-full animate-slide-up" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Featured Reads</h2>
            <p className="text-slate-500 mt-2">Books chosen for their depth and resonance.</p>
          </div>
          <Link href="/books" className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 group">
            View all
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {books.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {books.map(book => (
              <BookCard key={book.slug} book={book} />
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 p-12 text-center rounded-2xl border border-dashed border-slate-200">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">No books found in the library yet.</p>
            <p className="text-slate-400 text-sm mt-1 italic">Populate the database via the admin panel or seeders.</p>
          </div>
        )}
      </section>

      {/* Programmatic Silos Teaser */}
      <section className="bg-white py-16 rounded-[2.5rem] mx-4 border border-slate-200 shadow-sm relative overflow-hidden group">
        <div className="max-w-4xl mx-auto text-center px-4 relative z-10">
          <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Focus your search</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Burnout', 'Finding Purpose', 'Overthinking', 'Quick Reflection'].map(mood => (
              <div key={mood} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all cursor-pointer group/item">
                <p className="text-sm font-bold text-slate-600 group-hover/item:text-indigo-600">{mood}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50/30 blur-3xl -mr-48 -mt-48 rounded-full pointer-events-none"></div>
      </section>
    </div>
  );
}


