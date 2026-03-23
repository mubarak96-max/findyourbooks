import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { notFound } from "next/navigation";
import { BookOpen, Clock, Tag, AlertCircle, Quote, Star, AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import BookCard from "@/components/BookCard";

interface BookPageProps {
  params: Promise<{
    slug: string;
  }>;
}


async function getBook(slug: string): Promise<Book | null> {
  const snapshot = await adminDb.collection('books').where('slug', '==', slug).limit(1).get();
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Book;
}

async function getSimilarBooks(slugs: string[]): Promise<Book[]> {
  if (!slugs || slugs.length === 0) return [];
  const snapshot = await adminDb.collection('books').where('slug', 'in', slugs.slice(0, 3)).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
}

export default async function BookPage({ params }: BookPageProps) {
  const { slug } = await params;
  const book = await getBook(slug);

  if (!book) {
    notFound();
  }

  const similarBooks = await getSimilarBooks(book.similarBookSlugs);

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {book.coverImageUrl && (
              <div className="w-full max-w-[200px] shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
                <img src={book.coverImageUrl} alt={book.title} className="w-full h-auto object-cover" />
              </div>
            )}
            <div className="flex-1">
              <nav className="flex mb-4 text-sm text-slate-500">
                <Link href="/books" className="hover:text-indigo-600">Books</Link>
                <span className="mx-2">/</span>
                <span className="text-slate-900">{book.title}</span>
              </nav>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 mb-2 leading-tight">{book.title}</h1>
              <div className="flex items-center gap-4 mb-6">
                <p className="text-sm text-slate-600 font-medium italic">by {book.author}</p>
                {book.avgRating ? (
                  <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-3 py-1 rounded-full">
                    <Star className="w-5 h-5 fill-amber-500" />
                    {book.avgRating.toFixed(1)}
                  </div>
                ) : null}
              </div>

              {/* Affiliate Actions */}
              {(book.affiliateLinks?.amazon || book.affiliateLinks?.bookshop || book.affiliateLinks?.audible) && (
                <div className="flex flex-wrap gap-3 mt-6">
                  {book.affiliateLinks.amazon && (
                    <a href={book.affiliateLinks.amazon} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-md">
                      Buy on Amazon
                    </a>
                  )}
                  {book.affiliateLinks.bookshop && (
                    <a href={book.affiliateLinks.bookshop} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-rose-50 text-rose-600 border border-rose-200 text-sm font-bold rounded-xl hover:bg-rose-100 transition-colors">
                      Support Local (Bookshop)
                    </a>
                  )}
                  {book.affiliateLinks.audible && (
                    <a href={book.affiliateLinks.audible} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-amber-50 text-amber-600 border border-amber-200 text-sm font-bold rounded-xl hover:bg-amber-100 transition-colors">
                      Listen on Audible
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>




          {/* 1. About Book */}
          <section>
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">About This Book</h2>
            <div className="prose prose-slate max-w-none">
              <div 
                className="text-base text-slate-700 leading-relaxed font-medium"
                dangerouslySetInnerHTML={{ __html: book.description }}
              />
            </div>
          </section>

          {/* 2. Best For & 3. Key Ideas */}
          <div className="space-y-12">
            {book.formatSuitability && book.formatSuitability.length > 0 && (
              <section>
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Best For</h2>
                <div className="flex flex-wrap gap-2">
                  {book.formatSuitability.map(format => (
                    <span key={format} className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-black capitalize border border-emerald-100">
                      {format}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {book.takeaways && book.takeaways.length > 0 && (
              <section className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">5 Key Ideas & Takeaways</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-6">
                    {book.takeaways.map((takeaway, idx) => (
                      <div key={idx} className="flex gap-6 items-start group">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-sm font-black text-indigo-600 border border-slate-100 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                          {idx + 1}
                        </span>
                        <p className="text-sm md:text-base text-slate-600 leading-relaxed font-medium pt-0.5">
                          {takeaway}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 flex justify-center">
                    <Link 
                      href={`/books/${book.slug}/summary`}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-50 text-indigo-700 rounded-xl font-bold hover:bg-indigo-100 transition-all group border border-indigo-100"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                      See Detailed Summary & 10 Key Takeaways
                    </Link>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* 4. Why You Should Read This Book */}
          {book.aiInsights && (
            <section className="bg-indigo-50 rounded-[2rem] p-8 md:p-10 border border-indigo-100 relative overflow-hidden">
              <div className="relative z-10">
                <div className="text-indigo-600 text-xs font-bold uppercase tracking-widest mb-4">
                  Why you should read this book
                </div>
                <p className="text-base font-semibold leading-relaxed mb-6 text-slate-900">
                  {book.aiInsights.whyItFits}
                </p>
                {book.aiInsights.antiRecommendation && (
                  <div className="bg-white/60 rounded-xl p-4 border border-indigo-100">
                    <div className="flex items-center gap-2 mb-2 text-rose-500">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Cautionary Note</span>
                    </div>
                    <p className="text-xs font-medium leading-relaxed text-slate-600">{book.aiInsights.antiRecommendation}</p>
                  </div>
                )}
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 blur-[100px] rounded-full -mr-20 -mt-20" />
            </section>
          )}

          {/* 5, 6, 7. Moods, Themes, Situations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
            <section>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Book Moods</h2>
              <div className="flex flex-wrap gap-2">
                {book.moods.map(mood => (
                   <Link key={mood} href={`/moods/${mood.toLowerCase().replace(/\s+/g, '-')}`} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors capitalize">{mood}</Link>
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Book Themes</h2>
              <div className="flex flex-wrap gap-2">
                {book.themes.map(theme => (
                   <Link key={theme} href={`/themes/${theme.toLowerCase().replace(/\s+/g, '-')}`} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors capitalize">{theme}</Link>
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Life Situations</h2>
              <div className="flex flex-wrap gap-2">
                {book.lifeSituations.map(sit => (
                   <Link key={sit} href={`/life-situations/${sit.toLowerCase().replace(/\s+/g, '-')}`} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-bold hover:bg-emerald-100 transition-colors capitalize">{sit}</Link>
                ))}
              </div>
            </section>
          </div>

          {/* Quotes */}
          {book.quotes && book.quotes.length > 0 && (
            <section className="pt-8">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Memorable Quotes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {book.quotes.map((quote, idx) => (
                  <blockquote key={idx} className="relative p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                    <Quote className="absolute top-4 right-4 w-6 h-6 text-slate-100" />
                    <p className="text-base text-slate-700 italic font-medium relative z-10">"{quote}"</p>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          <section className="pt-12 border-t border-slate-100">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-8 text-center uppercase text-xs">Reading & Listening Estimates</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  Reading Time
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xl font-bold text-slate-900">{book.readingTime}h</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">Avg</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-700">{Math.round(book.readingTime * 1.4)}h</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">Slow</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-700">{Math.round(book.readingTime * 0.7)}h</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">Fast</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-500" />
                  Listening Time
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xl font-bold text-slate-900">{book.audiobookLength || Math.round(book.readingTime * 1.2)}h</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">1.0x</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-700">{Math.round((book.audiobookLength || book.readingTime * 1.2) / 1.5)}h</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">1.5x</p>
                  </div>
                  <div>
                    <p className="text-base font-bold text-slate-700">{Math.round((book.audiobookLength || book.readingTime * 1.2) / 2)}h</p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">2.0x</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

        </div>

        {/* Similar Books Sidebar - Optimized */}
        <aside className="lg:col-span-1 space-y-8">
           {similarBooks.length > 0 && (
            <div className="sticky top-8">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Similar Reads</h3>
              <div className="space-y-6">
                {similarBooks.map(similar => (
                  <BookCard key={similar.slug} book={similar} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
