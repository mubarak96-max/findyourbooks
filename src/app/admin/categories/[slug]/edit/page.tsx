import { adminDb } from "@/lib/firebase-admin";
import { BookCategory } from "@/types/database";
import { notFound } from "next/navigation";
import CategoryForm from "@/components/admin/CategoryForm";
import Link from "next/link";
import { serializeData } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";

async function getCategory(slug: string): Promise<BookCategory | null> {
  if (!adminDb) return null;
  const doc = await adminDb.collection('categories').doc(slug).get();
  return doc.exists ? ({ id: doc.id, ...serializeData(doc.data()) } as BookCategory) : null;
}

export default async function EditCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div>
        <Link href="/admin/categories" className="inline-flex items-center gap-1 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Taxonomy
        </Link>
        <h1 className="text-3xl font-black text-slate-900 mt-4">Edit Label: <span className="text-indigo-600">{category.name}</span></h1>
      </div>

      <CategoryForm initialData={category} isEdit={true} />
    </div>
  );
}

