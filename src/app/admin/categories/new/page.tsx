import CategoryForm from "@/components/admin/CategoryForm";
import Link from 'next/link';
import { ChevronLeft } from "lucide-react";

export default function NewCategoryPage() {
  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div>
        <Link href="/admin/categories" className="inline-flex items-center gap-1 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Taxonomy
        </Link>
        <h1 className="text-3xl font-black text-slate-900 mt-4">Add Discovery Label</h1>
        <p className="text-slate-500 font-medium mt-1">Create a new mood, theme, or life situation mapping for your library.</p>
      </div>

      <CategoryForm isEdit={false} />
    </div>
  );
}

