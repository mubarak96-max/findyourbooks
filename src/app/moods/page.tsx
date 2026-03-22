import { adminDb } from "@/lib/firebase-admin";
import { BookCategory } from "@/types/database";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";

export const metadata = {
  title: 'Browse Books by Mood | Book Intelligence',
  description: 'Discover books matched entirely to how you want to feel right now: hopeful, reflective, dark, empowering, and more.',
};

async function getMoods(): Promise<BookCategory[]> {
  try {
    const snapshot = await adminDb.collection('categories').where('type', '==', 'mood').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BookCategory[];
  } catch (e) {
    console.error("Error fetching moods", e);
    return [];
  }
}

export default async function MoodsIndexPage() {
  const moods = await getMoods();

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 flex items-center justify-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-600" />
          Browse by Mood
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Discover books matched entirely to how you want to feel right now.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {moods.map(mood => (
          <Link 
            key={mood.slug} 
            href={`/moods/${mood.slug}`}
            className="group p-8 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors capitalize">
                {mood.name}
              </h2>
              <p className="text-slate-600 line-clamp-2 mb-6">
                {mood.description || `Books that evoke a ${mood.name.toLowerCase()} feeling.`}
              </p>
            </div>
            <div className="flex items-center text-sm font-bold text-indigo-600 uppercase tracking-widest mt-auto">
              Explore Books <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      {moods.length === 0 && (
         <div className="text-center text-slate-500 py-12">
           No moods found. Start categorizing your books!
         </div>
      )}
    </div>
  );
}
