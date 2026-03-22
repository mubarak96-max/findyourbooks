import Link from 'next/link';
import { Book } from 'lucide-react';


export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:flex md:items-center md:justify-between">
        <div className="flex justify-center md:justify-start space-x-6 md:order-2">
          <Link href="/about" className="text-muted-foreground hover:text-foreground text-sm">About</Link>
          <Link href="/privacy" className="text-muted-foreground hover:text-foreground text-sm">Privacy</Link>
          <Link href="/terms" className="text-muted-foreground hover:text-foreground text-sm">Terms</Link>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Book className="w-6 h-6 text-slate-400" />
            <span className="text-lg font-bold text-slate-900 tracking-tight">Book Intelligence</span>
          </div>

        </div>
      </div>
    </footer>
  );
}
