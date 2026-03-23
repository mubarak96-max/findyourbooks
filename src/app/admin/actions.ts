'use server';

import { adminDb, getAdminStorage } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { generateFullBook, generateCustomPage } from "@/lib/openrouter";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { generateSlug, serializeData } from "@/lib/utils";

export async function createBook(data: Partial<Book>) {
  if (!adminDb) throw new Error("Firebase not initialized");
  
  const slug = data.slug || generateSlug(data.title || '', data.author);
  if (!slug) throw new Error("Could not generate a slug for this book");

  const docRef = adminDb.collection('books').doc(slug);
  const doc = await docRef.get();
  
  if (doc.exists) {
    throw new Error("A book with this slug already exists.");
  }

  await docRef.set({
    ...data,
    slug,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  revalidatePath('/admin/books');
  revalidatePath('/');
  revalidatePath('/books');
  redirect('/admin/books');
}

export async function updateBook(slug: string, data: Partial<Book>) {
  if (!adminDb) throw new Error("Firebase not initialized");

  const docRef = adminDb.collection('books').doc(slug);
  await docRef.update({
    ...data,
    updatedAt: new Date(),
  });

  revalidatePath('/admin/books');
  revalidatePath(`/books/${slug}`);
  revalidatePath('/');
  revalidatePath('/books');
  redirect('/admin/books');
}

import { randomUUID } from 'crypto';

export async function uploadCoverImage(formData: FormData): Promise<string> {
  const file = formData.get('file') as File;
  if (!file) throw new Error("No file provided");

  const storage = getAdminStorage();
  if (!storage) throw new Error("Firebase Admin storage not initialized");

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `covers/${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;
  
  const bucket = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
  const fileRef = bucket.file(filename);

  const token = randomUUID();
  
  await fileRef.save(buffer, {
    metadata: {
      contentType: file.type || 'image/jpeg',
      metadata: {
        firebaseStorageDownloadTokens: token,
      }
    }
  });

  const encodedPath = encodeURIComponent(filename);
  const downloadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodedPath}?alt=media&token=${token}`;
  
  return downloadUrl;
}

export async function deleteBook(slug: string) {
  if (!adminDb) throw new Error("Firebase not initialized");

  await adminDb.collection('books').doc(slug).delete();

  revalidatePath('/admin/books');
  revalidatePath('/');
  revalidatePath('/books');
}

async function fetchGoogleBooksData(title: string) {
  try {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(title)}&maxResults=1`);
    const data = await res.json();
    if (data.items && data.items.length > 0) {
      const volumeInfo = data.items[0].volumeInfo;
      return {
        title: volumeInfo.title,
        author: volumeInfo.authors?.[0] || '',
        description: volumeInfo.description || '',
        pageCount: volumeInfo.pageCount || 0,
        averageRating: volumeInfo.averageRating || 0,
        coverImage: volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:')?.replace('&edge=curl', '') || ''
      };
    }
  } catch (e) {
    console.error("Google Books API error", e);
  }
  return null;
}

export async function generateFullBookProfile(bookTitle: string) {
  const googleData = await fetchGoogleBooksData(bookTitle);
  const profile = await generateFullBook(bookTitle, googleData);
  
  if (!profile) {
    throw new Error("Failed to generate AI insights from OpenRouter.");
  }
  
  return {
    ...profile,
    author: googleData?.author || profile.author,
    pages: googleData?.pageCount || profile.pages,
    coverImageUrl: googleData?.coverImage || '',
    avgRating: googleData?.averageRating || 0,
  };
}

export async function autoCreateBook(bookTitle: string) {
  const profile = await generateFullBookProfile(bookTitle);
  if (!adminDb) throw new Error("Firebase not initialized");
  
  // Standardize the slug: Title + Author
  const slug = generateSlug(profile.title, profile.author);
  
  const docRef = adminDb.collection('books').doc(slug);
  const doc = await docRef.get();
  if (doc.exists) {
    throw new Error("A book with this name/slug already exists.");
  }

  await docRef.set({
    title: bookTitle,
    slug,
    author: profile.author,
    pages: profile.pages,
    coverImageUrl: profile.coverImageUrl || '',
    avgRating: profile.avgRating || 0,
    readingTime: profile.reading_time,
    audiobookLength: profile.audiobook_length,
    genre: profile.genre.map(g => g.toLowerCase()),
    themes: profile.themes.map(t => t.toLowerCase()),
    moods: profile.moods.map(m => m.toLowerCase()),
    lifeSituations: profile.life_situations.map(ls => ls.toLowerCase()),
    endingType: profile.ending_type,
    difficulty: profile.difficulty,
    triggerWarnings: profile.trigger_warnings.map(tw => tw.toLowerCase()),
    formatSuitability: profile.format_suitability,
    similarBookSlugs: profile.similar_book_slugs,
    quotes: profile.quotes,
    takeaways: profile.takeaways || [],
    description: profile.description,
    summary: profile.summary || '',
    summaryTakeaways: profile.summary_takeaways || [],
    aiInsights: {
      whyItFits: profile.why_it_fits,
      antiRecommendation: profile.anti_recommendation,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  revalidatePath('/admin/books');
  revalidatePath('/');
  revalidatePath('/books');
  redirect(`/admin/books/${slug}/edit`);
}

export async function createPage(data: Partial<any>) {
  if (!adminDb) throw new Error("Firebase not initialized");
  
  const slug = data.slug;
  if (!slug) throw new Error("Page slug is required");

  const docRef = adminDb.collection('pages').doc(slug);
  const doc = await docRef.get();
  
  if (doc.exists) {
    throw new Error("A page with this slug already exists.");
  }

  await docRef.set({
    ...data,
    slug,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  revalidatePath('/admin/pages');
  revalidatePath(`/p/${slug}`);
  redirect('/admin/pages');
}

export async function updatePage(slug: string, data: Partial<any>) {
  if (!adminDb) throw new Error("Firebase not initialized");

  const docRef = adminDb.collection('pages').doc(slug);
  await docRef.update({
    ...data,
    updatedAt: new Date(),
  });

  revalidatePath('/admin/pages');
  revalidatePath(`/p/${slug}`);
  redirect('/admin/pages');
}

export async function deletePage(slug: string) {
  if (!adminDb) throw new Error("Firebase not initialized");

  await adminDb.collection('pages').doc(slug).delete();

  revalidatePath('/admin/pages');
  revalidatePath(`/p/${slug}`);
}

export async function autoCreateCustomPage(topic: string, templateType: any, booksList: {slug: string, title: string, author: string}[]) {
  const profile = await generateCustomPage(topic, templateType, booksList);
  if (!adminDb || !profile) throw new Error("Failed to generate page or database uninitialized.");
  
  const slug = profile.slug || topic.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const docRef = adminDb.collection('pages').doc(slug);
  const doc = await docRef.get();
  if (doc.exists) throw new Error("A page with this slug already exists.");
  
  await docRef.set({
    slug,
    title: profile.title,
    metaDescription: profile.metaDescription,
    templateType: profile.templateType,
    bookSlugs: profile.bookSlugs || [],
    editorialVerdict: profile.editorialVerdict,
    comparisonData: profile.comparisonData || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  revalidatePath('/admin/pages');
  revalidatePath('/');
  revalidatePath(`/p/${slug}`);
  redirect(`/admin/pages/${slug}/edit`);
}

export async function createCategory(data: Partial<any>) {
  if (!adminDb) throw new Error("Firebase not initialized");
  const slug = data.slug;
  if (!slug) throw new Error("Slug is required");
  const docRef = adminDb.collection('categories').doc(slug);
  if ((await docRef.get()).exists) throw new Error("Category exists");
  await docRef.set({ ...data, slug, createdAt: new Date(), updatedAt: new Date() });
  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function updateCategory(slug: string, data: Partial<any>) {
  if (!adminDb) throw new Error("Firebase not initialized");
  await adminDb.collection('categories').doc(slug).update({ ...data, updatedAt: new Date() });
  revalidatePath('/admin/categories');
  redirect('/admin/categories');
}

export async function deleteCategory(slug: string) {
  if (!adminDb) throw new Error("Firebase not initialized");
  await adminDb.collection('categories').doc(slug).delete();
  revalidatePath('/admin/categories');
}

