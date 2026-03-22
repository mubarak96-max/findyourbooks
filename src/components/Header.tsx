import Link from 'next/link';
import { Search, Sparkles, Book } from 'lucide-react';

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200">

      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Book className="w-8 h-8 text-indigo-600 group-hover:scale-110 transition-transform" />
          <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Book Intelligence
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/books" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
            Books
          </Link>
          <Link href="/moods" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
            Moods
          </Link>
          <Link href="/themes" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
            Themes
          </Link>
          <Link href="/life-situations" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
            Situations
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link 
            href="/browse"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-sm"
          >
            Browse
          </Link>
          <Link 
            href="/admin"
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-100"
          >
            Admin
          </Link>
        </div>
      </div>
    </header>

  );
}
