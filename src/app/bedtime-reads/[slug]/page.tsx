import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";

interface BedtimeReadsProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BedtimeReadsProps) {
  const { slug } = await params;
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  return {
    title: `Best ${name} Bedtime Books to Read Before Sleep`,
    description: `Wind down with these perfectly formatted ${name.toLowerCase()} bedtime reads designed to be relaxing and easy to put down.`,
  };
}

async function getBedtimeReads(slug: string): Promise<Book[]> {
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  
  if (!adminDb) return [];
  const snapshot = await adminDb.collection('books').where('formatSuitability', 'array-contains', 'bedtime').get();
  const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
  
  return books.filter(b => 
    (b.moods && b.moods.includes(name)) ||
    (b.themes && b.themes.includes(name)) ||
    (b.lifeSituations && b.lifeSituations.includes(name))
  );
}

export default async function BedtimeReadsPage({ params }: BedtimeReadsProps) {
  const { slug } = await params;
  const books = await getBedtimeReads(slug);
  const name = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <header className="mb-12 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 capitalize leading-tight">
          <span className="text-indigo-600 block mb-2">Bedtime Reads:</span> {name} Books Before Sleep
        </h1>
        <p className="text-xl text-slate-600 font-medium">
          Whether you need comfort or gentle reflection, these {name.toLowerCase()} books are perfectly paced for nighttime reading without keeping you up till 3 AM.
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
          <p className="text-xl font-bold text-slate-900 mb-2">No bedtime reads found for this topic yet.</p>
          <p className="text-slate-500">We're constantly adding perfectly paced books for the evening.</p>
        </div>
      )}
    </div>
  );
}
