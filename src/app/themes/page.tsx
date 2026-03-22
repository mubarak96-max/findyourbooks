import { adminDb } from "@/lib/firebase-admin";
import { BookCategory } from "@/types/database";
import Link from "next/link";
import { BookMarked, ArrowRight } from "lucide-react";

export const metadata = {
  title: 'Browse Books by Theme | Book Intelligence',
  description: 'Explore books organized by deep underlying themes: existentialism, resilience, identity, purpose, and morality.',
};

async function getThemes(): Promise<BookCategory[]> {
  try {
    const snapshot = await adminDb.collection('categories').where('type', '==', 'theme').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BookCategory[];
  } catch (e) {
    console.error("Error fetching themes", e);
    return [];
  }
}

export default async function ThemesIndexPage() {
  const themes = await getThemes();

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 flex items-center justify-center gap-3">
          <BookMarked className="w-8 h-8 text-indigo-600" />
          Browse by Theme
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Explore books organized by their deep underlying themes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {themes.map(theme => (
          <Link 
            key={theme.slug} 
            href={`/themes/${theme.slug}`}
            className="group p-8 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors capitalize">
                {theme.name}
              </h2>
              <p className="text-slate-600 line-clamp-2 mb-6">
                {theme.description || `Books exploring the theme of ${theme.name.toLowerCase()}.`}
              </p>
            </div>
            <div className="flex items-center text-sm font-bold text-indigo-600 uppercase tracking-widest mt-auto">
              Explore Books <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      {themes.length === 0 && (
         <div className="text-center text-slate-500 py-12">
           No themes found. Start categorizing your books!
         </div>
      )}
    </div>
  );
}
