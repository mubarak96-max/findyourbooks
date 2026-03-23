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
        {/* New Premium Header: VS Design */}
        <section className="relative pt-12 md:pt-24 pb-8 text-center container max-w-5xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 mb-12">
            {/* Book 1 */}
            <div className="flex-1 text-center md:text-right">
              <h2 className="text-lg md:text-xl font-bold text-slate-900 leading-tight mb-2">{book1.title}</h2>
              <p className="text-xs md:text-sm text-slate-400 font-medium">{book1.author}</p>
            </div>

            {/* VS Badge */}
            <div className="shrink-0">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-200 border-4 border-white">
                <span className="text-white font-black text-xl md:text-2xl uppercase tracking-tighter italic">vs</span>
              </div>
            </div>

            {/* Book 2 */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-lg md:text-xl font-bold text-slate-900 leading-tight mb-2">{book2.title}</h2>
              <p className="text-xs md:text-sm text-slate-400 font-medium">{book2.author}</p>
            </div>
          </div>



          {page.editorialVerdict ? (
            <div
              className="text-base text-slate-600 max-w-2xl mx-auto text-left mb-8 leading-relaxed prose prose-slate prose-p:mb-4 last:prose-p:mb-0"
              dangerouslySetInnerHTML={{ __html: page.editorialVerdict }}
            />
          ) : (
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8 mt-6">
              {page.metaDescription}
            </p>
          )}
        </section>

        {/* Visual Proof: Covers (Optional but helpful) */}
        {(book1.coverImageUrl || book2.coverImageUrl) && (
          <section className="flex justify-center gap-4 md:gap-8 -mt-4 mb-8 container max-w-5xl mx-auto px-4 opacity-80">
            {book1.coverImageUrl && (
              <div className="w-24 h-36 md:w-32 md:h-48 rounded-xl overflow-hidden shadow-lg border border-white rotate-[-3deg]">
                <img src={book1.coverImageUrl} alt={book1.title} className="w-full h-full object-cover" />
              </div>
            )}
            {book2.coverImageUrl && (
              <div className="w-24 h-36 md:w-32 md:h-48 rounded-xl overflow-hidden shadow-lg border border-white rotate-[3deg]">
                <img src={book2.coverImageUrl} alt={book2.title} className="w-full h-full object-cover" />
              </div>
            )}
          </section>
        )}

        {/* Structured Comparison Table */}
        <section className="container max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Similarities */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm border-b-4 border-b-indigo-500">
              <div className="flex items-center gap-2 mb-6 text-indigo-600">
                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center font-black text-sm">≈</div>
                <h3 className="text-xl font-black tracking-tight text-slate-900">Similarities</h3>
              </div>
              <ul className="space-y-4">
                {(page.comparisonData?.similarities || []).map((point, i) => (
                  <li key={i} className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                    {point}
                  </li>
                ))}
                {!page.comparisonData?.similarities?.length && (
                  <li className="text-slate-400 italic text-sm">AI profiling these similarities...</li>
                )}
              </ul>
            </div>

            {/* Differences */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm border-b-4 border-b-emerald-500">
              <div className="flex items-center gap-2 mb-6 text-emerald-600">
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center font-black text-sm">≠</div>
                <h3 className="text-xl font-black tracking-tight text-slate-900">Differences</h3>
              </div>
              <ul className="space-y-4">
                {(page.comparisonData?.differences || []).map((point, i) => (
                  <li key={i} className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                    {point}
                  </li>
                ))}
                {!page.comparisonData?.differences?.length && (
                  <li className="text-slate-400 italic text-sm">AI profiling these contrasts...</li>
                )}
              </ul>
            </div>
          </div>

          {/* Our Verdict Section */}
          {page.comparisonData?.verdict && (
            <div className="bg-indigo-50 text-slate-900 p-8 md:p-10 rounded-[2.5rem] mb-12 border border-indigo-100 relative overflow-hidden">
              <div className="relative z-10">
                <div className="text-indigo-600 text-xs font-bold uppercase tracking-widest mb-4">
                  Our Verdict
                </div>
                <div
                  className="text-base font-semibold leading-relaxed mb-4 prose prose-indigo max-w-none"
                  dangerouslySetInnerHTML={{ __html: page.comparisonData.verdict }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Technical Breakdown</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="space-y-4 mb-12">
            {[
              { label: "Reading Time", val1: `${book1.readingTime}h`, val2: `${book2.readingTime}h` },
              { label: "Ending", val1: book1.endingType, val2: book2.endingType },
              { label: "Difficulty", val1: book1.difficulty, val2: book2.difficulty },
              { label: "Main Moods", val1: book1.moods.slice(0, 2).join(', '), val2: book2.moods.slice(0, 2).join(', ') },
              { label: "Pages", val1: book1.pages, val2: book2.pages },
            ].map((row, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 shadow-sm hover:border-indigo-100 transition-colors">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-center">{row.label}</div>
                <div className="grid grid-cols-2 gap-4 divide-x divide-slate-100">
                  <div className="text-sm md:text-base text-slate-900 font-bold text-center px-2 flex flex-col items-center justify-center min-h-[40px]">
                    <span className="text-[9px] text-slate-300 uppercase mb-1 md:hidden">Book 1</span>
                    {row.val1}
                  </div>
                  <div className="text-sm md:text-base text-slate-900 font-bold text-center px-2 flex flex-col items-center justify-center min-h-[40px]">
                    <span className="text-[9px] text-slate-300 uppercase mb-1 md:hidden">Book 2</span>
                    {row.val2}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="container max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href={`/books/${book1.slug}`} className="group flex items-center justify-between p-5 md:p-6 bg-white rounded-2xl border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 transition-all">
            <span className="text-sm md:text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate mr-2">View: {book1.title}</span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
          </Link>
          <Link href={`/books/${book2.slug}`} className="group flex items-center justify-between p-5 md:p-6 bg-white rounded-2xl border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50 transition-all">
            <span className="text-sm md:text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors truncate mr-2">View: {book2.title}</span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
          </Link>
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
          <h1 className="text-xl md:text-3xl font-bold tracking-tighter mb-6 text-slate-900 mx-auto max-w-4xl leading-tight">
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
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-6 text-slate-900 max-w-4xl mx-auto leading-tight">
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
          <h2 className="text-2xl font-bold text-slate-900">{books.length} Books</h2>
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

