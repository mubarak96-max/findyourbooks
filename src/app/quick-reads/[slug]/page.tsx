import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";

interface QuickReadsProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: QuickReadsProps) {
  const { slug } = await params;
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  return {
    title: `Best Short ${name} Books Under 5 Hours | Quick Reads`,
    description: `Discover the best fast-paced, quick reads for when you want a ${name.toLowerCase()} book that you can finish in under 5 hours.`,
  };
}

async function getQuickReads(slug: string): Promise<Book[]> {
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  
  if (!adminDb) return [];
  const snapshot = await adminDb.collection('books').where('readingTime', '<=', 5).get();
  const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
  
  return books.filter(b => 
    (b.moods && b.moods.includes(name)) ||
    (b.themes && b.themes.includes(name)) ||
    (b.lifeSituations && b.lifeSituations.includes(name))
  );
}

export default async function QuickReadsPage({ params }: QuickReadsProps) {
  const { slug } = await params;
  const books = await getQuickReads(slug);
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <header className="mb-12 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 capitalize leading-tight">
          <span className="text-indigo-600 block mb-2">Quick Reads:</span> Under 5 Hours of {name}
        </h1>
        <p className="text-xl text-slate-600 font-medium">
          Short on time? Here are the best fast-paced books that deliver a powerful {name.toLowerCase()} experience in a single sitting or weekend binge.
        </p>
      </header>

      {books.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {books.map(book => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      ) : (
        <div className="bg-white p-16 text-center rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
          <p className="text-xl font-bold text-slate-900 mb-2">No quick reads found for this exact topic yet.</p>
          <p className="text-slate-500">Our library is growing every day. Try browsing by mood or exploring all short books.</p>
        </div>
      )}
    </div>
  );
}
