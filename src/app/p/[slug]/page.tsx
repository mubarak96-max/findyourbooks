import { adminDb } from "@/lib/firebase-admin";
import { CustomPage, Book } from "@/types/database";
import BookCard from "@/components/BookCard";
import { Metadata } from 'next';
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";

export const revalidate = 3600;

async function getPage(slug: string): Promise<CustomPage | null> {
  if (!slug || slug.startsWith('[') || slug === 'undefined') return null;
  const doc = await adminDb.collection('pages').doc(slug).get();
  return doc.exists ? ({ id: doc.id, ...doc.data() } as CustomPage) : null;
}

async function getBooksForPage(bookSlugs: string[]): Promise<Book[]> {
  if (!bookSlugs || bookSlugs.length === 0) return [];

  try {
    const refs = bookSlugs.map(slug => adminDb.collection('books').doc(slug));
    const snapshots = await adminDb.getAll(...refs);

    return snapshots
      .filter(snap => snap.exists)
      .map(snap => ({ id: snap.id, ...snap.data() } as Book));
  } catch (error) {
    console.error("Error fetching specific books for page:", error);
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: 'Not Found' };

  return {
    title: page.title,
    description: page.metaDescription,
  };
}

export default async function CustomDynamicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();

  // Load the manually mapped books based on the template
  const books = await getBooksForPage(page.bookSlugs || []);

  // --------------- TEMPLATE 1: COMPARISON ---------------
  if (page.templateType === 'comparison' && books.length >= 2) {
    const book1 = books[0];
    const book2 = books[1];

    return (
      <div className="flex flex-col gap-12 pb-24 animate-fade-in bg-slate-50 min-h-screen">
        <section className="relative pt-12 md:pt-20 text-center container max-w-5xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-6 text-slate-900 leading-tight">
            {page.title}
          </h1>
          {page.editorialVerdict ? (
            <div
              className="text-lg text-slate-600 max-w-3xl mx-auto text-left mb-8 leading-relaxed prose prose-slate prose-p:mb-4 last:prose-p:mb-0"
              dangerouslySetInnerHTML={{ __html: page.editorialVerdict }}
            />
          ) : (
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8 mt-6">
              {page.metaDescription}
            </p>
          )}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 container max-w-5xl mx-auto px-4">
          <div className="bg-white p-8 rounded-3xl flex flex-col h-full border border-slate-200 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-200/60 transition-all duration-300">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-4">
                Option A
              </span>
              <h2 className="text-3xl font-black text-slate-900 mb-2">{book1.title}</h2>
              <p className="text-slate-500 font-medium">by {book1.author}</p>
            </div>
            
            <p className="text-slate-600 mb-8 leading-relaxed line-clamp-4 flex-grow">{book1.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Themes</span>
                <span className="text-sm font-semibold text-slate-700 truncate block">
                  {book1.themes.slice(0, 2).join(', ')}
                </span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Reading Time</span>
                <span className="text-sm font-semibold text-slate-700 truncate block">
                  {book1.readingTime}h
                </span>
              </div>
            </div>

            <div className="mt-auto">
              <Link href={`/books/${book1.slug}`} className="w-full flex justify-center items-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]">
                Explore this Book <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl flex flex-col h-full border border-slate-200 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-200/60 transition-all duration-300">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-4">
                Option B
              </span>
              <h2 className="text-3xl font-black text-slate-900 mb-2">{book2.title}</h2>
              <p className="text-slate-500 font-medium">by {book2.author}</p>
            </div>
            
            <p className="text-slate-600 mb-8 leading-relaxed line-clamp-4 flex-grow">{book2.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Themes</span>
                <span className="text-sm font-semibold text-slate-700 truncate block">
                  {book2.themes.slice(0, 2).join(', ')}
                </span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase block mb-1">Reading Time</span>
                <span className="text-sm font-semibold text-slate-700 truncate block">
                  {book2.readingTime}h
                </span>
              </div>
            </div>

            <div className="mt-auto">
              <Link href={`/books/${book2.slug}`} className="w-full flex justify-center items-center gap-2 px-8 py-4 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-[0.98]">
                Explore this Book <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // --------------- TEMPLATE 2: ALTERNATIVES ---------------
  if (page.templateType === 'alternatives' && books.length > 0) {
    const targetBook = books[0]; 
    const alternatives = books.slice(1);

    return (
      <div className="flex flex-col gap-12 pb-24 animate-fade-in bg-slate-50 min-h-screen">
        <section className="relative pt-12 md:pt-20 text-center container max-w-5xl mx-auto px-4">
          <h1 className="text-3xl md:text-6xl font-black tracking-tighter mb-6 text-slate-900 mx-auto max-w-4xl leading-tight">
            {page.title}
          </h1>
          {page.editorialVerdict ? (
            <div
              className="text-lg text-slate-600 max-w-3xl mx-auto text-left mt-8 mb-8 leading-relaxed prose prose-slate prose-p:mb-4 last:prose-p:mb-0"
              dangerouslySetInnerHTML={{ __html: page.editorialVerdict }}
            />
          ) : (
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mt-6 mb-8">
              {page.metaDescription}
            </p>
          )}
        </section>

        <section className="container max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-600" />
              Books like {targetBook.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {alternatives.map((book) => (
              <BookCard key={book.slug} book={book} />
            ))}
            {alternatives.length === 0 && (
              <p className="text-slate-500 italic col-span-full text-center py-12 bg-white rounded-3xl border border-dashed border-slate-300">
                No alternative books have been curated for this collection yet.
              </p>
            )}
          </div>
        </section>
      </div>
    );
  }

  // --------------- TEMPLATE 3: CURATED LIST (Fallback) ---------------
  return (
    <div className="flex flex-col gap-12 pb-24 animate-fade-in bg-slate-50 min-h-screen">
      <section className="relative pt-12 md:pt-20 text-center container max-w-5xl mx-auto px-4">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-6 text-slate-900 max-w-4xl mx-auto leading-tight">
          {page.title.split(' ').map((word, i, arr) => {
            if (i >= arr.length - 2) return <span key={i} className="text-indigo-600" style={{ display: "inline-block" }}> {word}</span>;
            return ' ' + word;
          })}
        </h1>
        {page.editorialVerdict ? (
          <div
            className="text-lg text-slate-600 max-w-3xl mx-auto text-left mt-8 mb-8 leading-relaxed prose prose-slate prose-p:mb-4 last:prose-p:mb-0"
            dangerouslySetInnerHTML={{ __html: page.editorialVerdict }}
          />
        ) : (
          <p className="text-xl text-slate-600 max-w-2xl mx-auto mt-6 mb-8">
            {page.metaDescription}
          </p>
        )}
      </section>

      <section className="container max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900">Curated Recommendations</h2>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-sm font-bold">{books.length} Books</span>
        </div>

        {books.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {books.map((book) => (
              <BookCard key={book.slug} book={book} />
            ))}
          </div>
        ) : (
          <div className="bg-white p-16 text-center rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center max-w-3xl mx-auto">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
               <BookOpen className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Empty Collection</h3>
            <p className="text-slate-500 mb-8">This curated page doesn&apos;t have any books assigned yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}

