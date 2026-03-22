import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { notFound } from "next/navigation";
import { BookOpen, Clock, Tag, AlertCircle, Quote, Star, AlertTriangle } from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 py-12">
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
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">{book.title}</h1>
              <div className="flex items-center gap-4 mb-6">
                <p className="text-xl text-slate-600 italic">by {book.author}</p>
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

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Reading Time</p>
              <div className="flex items-center gap-2 text-slate-900">
                <Clock className="w-5 h-5 text-indigo-600" />
                <span className="font-bold">{book.readingTime}h</span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pages</p>
              <div className="flex items-center gap-2 text-slate-900">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <span className="font-bold">{book.pages}</span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Difficulty</p>
              <div className="flex items-center gap-2 text-slate-900">
                <span className="font-bold capitalize">{book.difficulty}</span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ending</p>
              <div className="flex items-center gap-2 text-slate-900">
                <span className="font-bold capitalize">{book.endingType}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">The Essence</h2>
            <div className="prose prose-slate max-w-none">
              <p className="text-lg text-slate-700 leading-relaxed">{book.description}</p>
            </div>
          </section>

          {/* AI Insights */}
          {book.aiInsights && (
            <section className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-200/50">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Tag className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">Why It Fits</h2>
                </div>
                <p className="text-xl font-medium leading-relaxed opacity-95">
                  {book.aiInsights.whyItFits}
                </p>
                {book.aiInsights.antiRecommendation && (
                  <div className="bg-indigo-500/50 rounded-2xl p-6 border border-indigo-400/30">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-xs font-black uppercase tracking-widest">Cautionary Note</span>
                    </div>
                    <p className="text-sm font-medium leading-relaxed">{book.aiInsights.antiRecommendation}</p>
                  </div>
                )}
              </div>
            </section>
          )}


          {/* Quotes */}
          {book.quotes && book.quotes.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Memorable Quotes</h2>
              <div className="space-y-6">
                {book.quotes.map((quote, idx) => (
                  <blockquote key={idx} className="relative p-6 bg-slate-50 rounded-2xl border-l-4 border-indigo-600">
                    <Quote className="absolute top-4 right-4 w-8 h-8 text-slate-200" />
                    <p className="text-lg text-slate-700 italic relative z-10">"{quote}"</p>
                  </blockquote>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-12">
          {/* Metadata Tags */}
          <div className="space-y-8">
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Moods</h3>
              <div className="flex flex-wrap gap-2">
                {book.moods.map(mood => (
                  <Link key={mood} href={`/moods/${mood.toLowerCase().replace(/\s+/g, '-')}`} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                    {mood}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Themes</h3>
              <div className="flex flex-wrap gap-2">
                {book.themes.map(theme => (
                  <Link key={theme} href={`/themes/${theme.toLowerCase().replace(/\s+/g, '-')}`} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                    {theme}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Situations</h3>
              <div className="flex flex-wrap gap-2">
                {book.lifeSituations.map(sit => (
                  <Link key={sit} href={`/life-situations/${sit.toLowerCase().replace(/\s+/g, '-')}`} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                    {sit}
                  </Link>
                ))}
              </div>
            </div>

            {/* Formats & Trigger Warnings */}
            {book.formatSuitability && book.formatSuitability.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Best For</h3>
                <div className="flex flex-wrap gap-2">
                  {book.formatSuitability.map(format => (
                    <span key={format} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-bold capitalize border border-emerald-100">
                      {format}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {book.triggerWarnings && book.triggerWarnings.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <h3 className="text-sm font-bold text-rose-500 uppercase tracking-widest">Content Warnings</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {book.triggerWarnings.map(tw => (
                    <span key={tw} className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-sm font-medium border border-rose-100">
                      {tw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Similar Books */}
          {similarBooks.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-6 font-primary">Similar Reads</h3>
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
