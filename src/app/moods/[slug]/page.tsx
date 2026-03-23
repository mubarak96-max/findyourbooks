import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";
import { notFound } from "next/navigation";

interface MoodPageProps {
  params: Promise<{
    slug: string;
  }>;
}


async function getBooksByMood(moodSlug: string): Promise<Book[]> {
  // Fetch all books and filter locally for case-insensitive matching
  const snapshot = await adminDb.collection('books').get();
  const allBooks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
  
  return allBooks.filter(book => 
    book.moods?.some(mood => 
      mood.toLowerCase().replace(/\s+/g, '-') === moodSlug
    )
  );
}

export async function generateStaticParams() {
  const snapshot = await adminDb.collection('books').get();
  const moods = new Set<string>();
  
  snapshot.docs.forEach(doc => {
    const bookMoods = doc.data().moods as string[];
    if (bookMoods) {
      bookMoods.forEach(mood => {
        moods.add(mood.toLowerCase().replace(/\s+/g, '-'));
      });
    }
  });

  return Array.from(moods).map(slug => ({
    slug,
  }));
}

export default async function MoodPage({ params }: MoodPageProps) {
  const { slug } = await params;
  const books = await getBooksByMood(slug);
  const moodName = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  if (books.length === 0) {
    // Optionally handle empty state instead of 404
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 pb-16">
      <header className="mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 capitalize">
          Books for when you feel <span className="text-indigo-600">{moodName}</span>
        </h1>
        <p className="text-xl text-slate-600">
          Hand-picked recommendations to match your emotional state.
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
          <p className="text-slate-500 text-lg">No books found for this mood yet.</p>
        </div>
      )}
    </div>
  );
}
