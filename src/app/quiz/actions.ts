'use server';

import { adminDb } from "@/lib/firebase-admin";
import { Book } from "@/types/database";
import { serializeData } from "@/lib/utils";

export async function getQuizRecommendations(mood: string, intent: string, maxHours: number): Promise<Book[]> {
  if (!adminDb) return [];
  
  if (!mood) return [];
  
  try {
    // We query by mood first (since it's an array-contains search)
    const snapshot = await adminDb.collection('books').where('moods', 'array-contains', mood).limit(20).get();
    let books = snapshot.docs.map(doc => serializeData({ id: doc.id, ...doc.data() })) as Book[];
    
    // In-memory filters
    if (maxHours > 0) {
      books = books.filter(b => b.readingTime && b.readingTime <= maxHours);
    }
    
    // Sort array by highest rating to surface best books
    books.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
    
    // Return top 3 matches
    return books.slice(0, 3);
  } catch (error) {
    console.error("Quiz DB Error:", error);
    return [];
  }
}
