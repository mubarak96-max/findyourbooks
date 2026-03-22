import Link from "next/link";
import { Tag, Sun, Heart, Brain, Zap, Clock } from "lucide-react";

const CATEGORIES = [
  {
    title: "Moods",
    description: "Read based on how you feel right now.",
    icon: <Heart className="w-6 h-6 text-indigo-600" />,
    items: ['Overthinking', 'Feeling Lost', 'Burnout', 'Hopeful', 'Reflective', 'Existential']
  },
  {
    title: "Themes",
    description: "Explore the core ideas behind the books.",
    icon: <Brain className="w-6 h-6 text-indigo-600" />,
    items: ['Purpose', 'Identity', 'Grief', 'Morality', 'Consciousness', 'Time']
  },
  {
    title: "Life Situations",
    description: "Practical reads for specific challenges.",
    icon: <Zap className="w-6 h-6 text-indigo-600" />,
    items: ['Career Confusion', 'Parenting', 'Retirement', 'Studying', 'Starting Over']
  }
];

export default function BrowsePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <header className="mb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Browse the Library</h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Navigate our collection of human-curated, AI-enhanced book discoveries.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
        {CATEGORIES.map(cat => (
          <div key={cat.title} className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 rounded-xl">
                {cat.icon}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{cat.title}</h2>
                <p className="text-sm text-slate-500">{cat.description}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {cat.items.map(item => (
                <Link 
                  key={item}
                  href={`/${cat.title.toLowerCase().replace(/\s+/g, '-')}/${item.toLowerCase().replace(/\s+/g, '-')}`}
                  className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-600 hover:shadow-sm transition-all"
                >
                  <span className="text-slate-700 font-medium group-hover:text-indigo-600">{item}</span>
                  <Tag className="w-4 h-4 text-slate-300 group-hover:text-indigo-400" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
