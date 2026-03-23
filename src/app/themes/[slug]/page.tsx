import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import BookCard from "@/components/BookCard";

interface ThemePageProps {
  params: Promise<{
    slug: string;
  }>;
}


async function getBooksByTheme(themeSlug: string): Promise<Book[]> {
  // Fetch all books and filter locally for case-insensitive matching
  const snapshot = await adminDb.collection('books').get();
  const allBooks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Book[];
  
  return allBooks.filter(book => 
    book.themes?.some(theme => 
      theme.toLowerCase().replace(/\s+/g, '-') === themeSlug
    )
  );
}

export async function generateStaticParams() {
  const snapshot = await adminDb.collection('books').get();
  const themes = new Set<string>();
  
  snapshot.docs.forEach(doc => {
    const bookThemes = doc.data().themes as string[];
    if (bookThemes) {
      bookThemes.forEach(theme => {
        themes.add(theme.toLowerCase().replace(/\s+/g, '-'));
      });
    }
  });

  return Array.from(themes).map(slug => ({
    slug,
  }));
}

export default async function ThemePage({ params }: ThemePageProps) {
  const { slug } = await params;
  const books = await getBooksByTheme(slug);
  const themeName = slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 pb-16">
      <header className="mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 capitalize">
          Exploring the theme of <span className="text-indigo-600">{themeName}</span>
        </h1>
        <p className="text-xl text-slate-600">
          Books that delve deep into the big questions.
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
          <p className="text-slate-500 text-lg">No books found for this theme yet.</p>
        </div>
      )}
    </div>
  );
}
