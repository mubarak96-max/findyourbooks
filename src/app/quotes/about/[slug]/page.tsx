import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { Quote } from "lucide-react";
import Link from "next/link";

interface QuotesProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: QuotesProps) {
  const { slug } = await params;
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  return {
    title: `Best Quotes About ${name} | Book Intelligence`,
    description: `A curated collection of the most powerful book quotes about ${name.toLowerCase()}.`,
  };
}

async function getQuotes(slug: string): Promise<{ quote: string; book: Book }[]> {
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  
  if (!adminDb) return [];
  // For MVP, query all to gather highly relevant quotes (should be limited in prod)
  const snapshot = await adminDb.collection('books').limit(50).get();
  const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
  
  const relevantBooks = books.filter(b => 
    (b.moods && b.moods.includes(name)) ||
    (b.themes && b.themes.includes(name)) ||
    (b.lifeSituations && b.lifeSituations.includes(name))
  );

  const matchedQuotes: { quote: string; book: Book }[] = [];
  relevantBooks.forEach(book => {
    if (book.quotes && book.quotes.length > 0) {
      book.quotes.forEach(q => matchedQuotes.push({ quote: q, book }));
    }
  });

  return matchedQuotes;
}

export default async function QuotesPage({ params }: QuotesProps) {
  const { slug } = await params;
  const quotes = await getQuotes(slug);
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <header className="mb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 capitalize leading-tight">
          Book Quotes About <span className="text-indigo-600">{name}</span>
        </h1>
        <p className="text-xl text-slate-600 font-medium">
          Powerful excerpts and thoughts from our curated library.
        </p>
      </header>

      {quotes.length > 0 ? (
        <div className="space-y-12">
          {quotes.map((item, idx) => (
            <div key={idx} className="bg-white p-8 md:p-12 rounded-3xl border border-slate-200 shadow-sm relative">
              <Quote className="absolute top-8 left-8 w-12 h-12 text-indigo-100" />
              <blockquote className="relative z-10 pl-16">
                <p className="text-2xl md:text-3xl text-slate-800 font-serif italic mb-8 leading-relaxed">
                  "{item.quote}"
                </p>
                <footer className="flex items-center gap-4 border-t border-slate-100 pt-6 mt-6">
                  {item.book.coverImageUrl ? (
                     <div className="w-12 h-16 rounded shadow-sm overflow-hidden shrink-0">
                       <img src={item.book.coverImageUrl} className="w-full h-full object-cover" alt={item.book.title} />
                     </div>
                  ) : (
                     <div className="w-12 h-16 rounded bg-slate-100 shrink-0" />
                  )}
                  <div>
                    <cite className="block text-lg font-bold text-slate-900 not-italic">{item.book.title}</cite>
                    <span className="block text-slate-500">by {item.book.author}</span>
                    <Link href={`/books/${item.book.slug}`} className="text-sm font-bold text-indigo-600 hover:underline mt-1 inline-block">
                      View Book Insights
                    </Link>
                  </div>
                </footer>
              </blockquote>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 p-16 text-center rounded-3xl border border-dashed border-slate-200 shadow-sm max-w-2xl mx-auto">
          <p className="text-xl font-bold text-slate-900 mb-2">No quotes found for this exact topic yet.</p>
          <p className="text-slate-500">Check back later as we expand the library.</p>
        </div>
      )}
    </div>
  );
}
