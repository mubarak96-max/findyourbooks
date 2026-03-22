import Link from 'next/link';
import { Settings, BookOpen, Home, Search, Library, Tags, FileText, LayoutDashboard } from 'lucide-react';

export const metadata = {
  title: 'Admin Dashboard | Book Intelligence',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-50 !pt-0">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 bg-white flex flex-col h-full hidden md:flex z-50">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-black tracking-tighter text-slate-900 flex items-center gap-2">
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
               <Library className="w-5 h-5 text-white" />
             </div>
             Admin
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <Link href="/admin/books" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-all group font-bold text-sm">
            <BookOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Library</span>
          </Link>
          <Link href="/admin/categories" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-all group font-bold text-sm">
            <Tags className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Taxonomy</span>
          </Link>
          <Link href="/admin/pages" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-all group font-bold text-sm">
            <FileText className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Collections</span>
          </Link>
          
          <div className="pt-6 mt-6 border-t border-slate-100">
            <Link href="/" target="_blank" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-slate-900 transition-all group font-bold text-sm">
              <Home className="w-4 h-4" />
              <span>Visit Site</span>
            </Link>
          </div>
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="px-4 py-3 rounded-2xl bg-slate-50 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-200" />
            <div>
              <div className="text-xs font-black text-slate-900">Admin User</div>
              <div className="text-[10px] font-bold text-slate-400">Moderator</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-slate-50 relative pt-16 md:pt-0">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-200 bg-white fixed top-0 left-0 right-0 z-40 shadow-sm">
           <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
               <Library className="w-4 h-4 text-white" />
             </div>
            <span className="font-black text-slate-900">Admin</span>
          </div>
          <Link href="/" className="text-xs font-bold text-indigo-600 px-3 py-1 bg-indigo-50 rounded-full">Explore Site</Link>
        </div>
        
        <div className="p-4 pb-24 md:p-12">
          {children}
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around px-2 py-3 z-50">
          <Link href="/admin/books" className="flex flex-col items-center gap-1 text-slate-500 hover:text-indigo-600 focus:text-indigo-600 transition-colors w-1/3">
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-bold tracking-wide">Library</span>
          </Link>
          <Link href="/admin/categories" className="flex flex-col items-center gap-1 text-slate-500 hover:text-indigo-600 focus:text-indigo-600 transition-colors w-1/3 border-l border-slate-100">
            <Tags className="w-5 h-5" />
            <span className="text-[10px] font-bold tracking-wide">Taxonomy</span>
          </Link>
          <Link href="/admin/pages" className="flex flex-col items-center gap-1 text-slate-500 hover:text-indigo-600 focus:text-indigo-600 transition-colors w-1/3 border-l border-slate-100">
            <FileText className="w-5 h-5" />
            <span className="text-[10px] font-bold tracking-wide">Collections</span>
          </Link>
        </nav>
      </main>
    </div>
  );
}

