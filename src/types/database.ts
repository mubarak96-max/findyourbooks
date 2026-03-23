export type ReadingDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type EndingType = 'happy' | 'sad' | 'bittersweet' | 'ambiguous' | 'tragic';
export type FormatSuitability = 'bedtime' | 'deep thinking' | 'casual';

export interface CustomPage {
  id?: string;
  slug: string;
  title: string;
  metaDescription: string;
  templateType: 'mood-list' | 'situation-list' | 'theme-list' | 'similarity-page' | 'curated-list' | 'comparison' | 'alternatives';

  bookSlugs: string[];
  editorialVerdict?: string;

  // Structured comparison insights
  comparisonData?: {
    similarities: string[];
    differences: string[];
    verdict: string;
  };

  createdAt?: any;
  updatedAt?: any;
}

export interface BookCategory {
  id?: string;
  slug: string;
  name: string;
  description: string;
  type: 'mood' | 'theme' | 'situation';
  createdAt?: any;
  updatedAt?: any;
}

export interface AIInsights {
  whyItFits: string;
  similarityReason?: string;
  antiRecommendation: string;
}

export interface Book {
  id?: string;
  title: string;
  slug: string;
  author: string;
  pages: number;
  readingTime: number; // in hours
  audiobookLength?: number; // in hours
  genre: string[];
  themes: string[];
  moods: string[];
  lifeSituations: string[];
  endingType: EndingType;
  difficulty: ReadingDifficulty;
  triggerWarnings: string[];
  formatSuitability: FormatSuitability[];
  similarBookSlugs: string[];
  quotes: string[];
  description: string;
  takeaways?: string[];
  summary?: string;
  summaryTakeaways?: string[];
  
  // Phase 2: Metadata & Monetization
  coverImageUrl?: string;
  avgRating?: number;
  affiliateLinks?: {
    amazon?: string;
    bookshop?: string;
    audible?: string;
  };

  // Embedded for performance (1 read per page)

  aiInsights?: AIInsights;
  createdAt?: any;
  updatedAt?: any;
}

