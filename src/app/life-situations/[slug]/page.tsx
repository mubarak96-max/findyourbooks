import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";

interface SituationPageProps {
  params: Promise<{
    slug: string;
  }>;
}


async function getBooksBySituation(situationSlug: string): Promise<Book[]> {
  // Fetch all books and filter locally for case-insensitive matching
  const snapshot = await adminDb.collection('books').get();
  const allBooks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
  
  return allBooks.filter(book => 
    book.lifeSituations?.some(sit => 
      sit.toLowerCase().replace(/\s+/g, '-') === situationSlug
    )
  );
}

export async function generateStaticParams() {
  const snapshot = await adminDb.collection('books').get();
  const situations = new Set<string>();
  
  snapshot.docs.forEach(doc => {
    const bookSituations = doc.data().lifeSituations as string[];
    if (bookSituations) {
      bookSituations.forEach(sit => {
        situations.add(sit.toLowerCase().replace(/\s+/g, '-'));
      });
    }
  });

  return Array.from(situations).map(slug => ({
    slug,
  }));
}

export default async function SituationPage({ params }: SituationPageProps) {
  const { slug } = await params;
  const books = await getBooksBySituation(slug);
  const sitName = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 pb-16">
      <header className="mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 capitalize">
          Books for <span className="text-indigo-600">{sitName}</span>
        </h1>
        <p className="text-xl text-slate-600">
          Practical and emotional guidance for your current stage of life.
        </p>
      </header>

      {books.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {books.map(book => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 p-12 text-center rounded-2xl border border-dashed border-slate-200">
          <p className="text-slate-500 text-lg">No books found for this situation yet.</p>
        </div>
      )}
    </div>
  );
}
