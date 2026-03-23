import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ShoppingCart, Sparkles, Star, ArrowLeft } from "lucide-react";
import { serializeData } from "@/lib/utils";

interface SummaryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getBook(slug: string): Promise<Book | null> {
  if (!adminDb) return null;
  const doc = await adminDb.collection('books').doc(slug).get();
  return doc.exists ? ({ id: doc.id, ...serializeData(doc.data()) } as Book) : null;
}

export async function generateStaticParams() {
  if (!adminDb) return [];
  const snapshot = await adminDb.collection('books').get();
  return snapshot.docs.map(doc => ({
    slug: doc.id,
  }));
}

export default async function SummaryPage({ params }: SummaryPageProps) {
  const { slug } = await params;
  const book = await getBook(slug);

  if (!book) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pt-4 pb-24">
      <Link href={`/books/${slug}`} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-8 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Book Details
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden mb-12">
        <div className="bg-indigo-600 px-8 py-12 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-widest uppercase">Book Summary</span>
              <div className="flex items-center gap-1 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < (book.avgRating || 0) ? 'fill-current' : 'text-white/30'}`} />
                ))}
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">{book.title}</h1>
            <p className="text-xl md:text-2xl text-indigo-100 font-medium">by {book.author}</p>
          </div>

          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
        </div>

        <div className="p-8 md:p-12">
          <section className="mb-16">

            <div className="prose prose-indigo max-w-none">
              <div 
                className="text-lg text-slate-700 leading-relaxed italic border-l-4 border-indigo-500 pl-6 py-2 bg-indigo-50/30 rounded-r-xl"
                dangerouslySetInnerHTML={{ __html: book.summary || book.description }} 
              />
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              10 Key Takeaways
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {(book.summaryTakeaways && book.summaryTakeaways.length > 0 ? book.summaryTakeaways : book.takeaways || []).map((point, i) => (
                <div key={i} className="flex gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-colors group">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-sm font-bold text-indigo-600 shadow-sm group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all">
                    {i + 1}
                  </div>
                  <p className="text-slate-700 text-sm md:text-base leading-relaxed font-medium pt-0.5">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Monetization / Affiliate Section */}
          <section className="bg-indigo-50 rounded-3xl p-8 md:p-10 border border-indigo-100 relative overflow-hidden">
            <div className="relative z-10 text-center max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-indigo-900 mb-3">Love the summary? Get the full book.</h2>
              <p className="text-indigo-700 mb-8 font-medium">Reading the full text provides depths and nuances that no summary can fully replace.</p>

              <div className="flex flex-wrap justify-center gap-4">
                {book.affiliateLinks?.amazon && (
                  <a
                    href={book.affiliateLinks.amazon}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Buy on Amazon
                  </a>
                )}
                <Link
                  href="/browse"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-600 border-2 border-indigo-200 rounded-2xl font-bold hover:bg-indigo-50 transition-all active:scale-95"
                >
                  Discover More Like This
                </Link>
              </div>

            </div>
          </section>
        </div>
      </div>

      {/* Structured Data for SEO / Ranking */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Read Time</p>
          <p className="text-2xl font-black text-slate-900">{book.readingTime} Hours</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Complexity</p>
          <p className="text-2xl font-black text-slate-900 capitalize">{book.difficulty}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Genre</p>
          <p className="text-2xl font-black text-slate-900 capitalize truncate">{book.genre[0]}</p>
        </div>
      </div>
    </div>
  );
}
