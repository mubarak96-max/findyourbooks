import { MetadataRoute } from 'next';
import { adminDb } from '@/lib/firebase-admin';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://bookintelligence.ai';

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/browse`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  try {
    // Fetch all books to build dynamic URLs
    const snapshot = await adminDb.collection('books').get();
    
    const dynamicRoutes: MetadataRoute.Sitemap = snapshot.docs.map((doc) => {
      const slug = doc.data().slug || doc.id;
      return [
        {
          url: `${BASE_URL}/books/${slug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        },
        {
          url: `${BASE_URL}/books/${slug}/summary`,
          lastModified: new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.8, // Slightly higher priority for summaries
        }
      ];
    }).flat();

    // Fetch custom pages
    const pageSnapshot = await adminDb.collection('pages').get();
    const customPageRoutes: MetadataRoute.Sitemap = pageSnapshot.docs.map((doc) => {
      const slug = doc.data().slug || doc.id;
      return {
        url: `${BASE_URL}/p/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      };
    });

    // 4. Discovery Categories (Moods, Themes, Situations)
    const moods = new Set<string>();
    const themes = new Set<string>();
    const situations = new Set<string>();

    snapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.moods) data.moods.forEach((m: string) => moods.add(m.toLowerCase().replace(/\s+/g, '-')));
      if (data.themes) data.themes.forEach((t: string) => themes.add(t.toLowerCase().replace(/\s+/g, '-')));
      if (data.lifeSituations) data.lifeSituations.forEach((s: string) => situations.add(s.toLowerCase().replace(/\s+/g, '-')));
    });

    const discoveryRoutes: MetadataRoute.Sitemap = [
      ...Array.from(moods).map(slug => ({
        url: `${BASE_URL}/moods/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
      ...Array.from(themes).map(slug => ({
        url: `${BASE_URL}/themes/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
      ...Array.from(situations).map(slug => ({
        url: `${BASE_URL}/life-situations/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      }))
    ];

    return [...staticRoutes, ...dynamicRoutes, ...customPageRoutes, ...discoveryRoutes];
  } catch (error) {
    console.error('Error generating dynamic sitemap:', error);
    return staticRoutes;
  }
}
