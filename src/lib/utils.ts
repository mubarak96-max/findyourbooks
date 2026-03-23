import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function serializeData(data: any): any {
  if (!data) return data;
  const serialized = { ...data };
  if (serialized.createdAt?.toDate) serialized.createdAt = serialized.createdAt.toDate().toISOString();
  if (serialized.updatedAt?.toDate) serialized.updatedAt = serialized.updatedAt.toDate().toISOString();
  return serialized;
}

export function generateSlug(title: string, author?: string): string {
  const base = author ? `${title} by ${author}` : title;
  return base
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // remove non-word chars except space and hyphen
    .replace(/[\s_]+/g, '-')    // replace spaces/underscores with hyphen
    .replace(/-+/g, '-');       // remove multiple hyphens
}
