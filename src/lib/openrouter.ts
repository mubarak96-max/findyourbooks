import OpenAI from 'openai';
import { Book, AIInsights, ReadingDifficulty, EndingType, FormatSuitability } from '../types/database';

// Note: OpenRouter is fully compatible with the OpenAI SDK
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY || '',
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:3000', // Required by OpenRouter
    'X-Title': 'Book Intelligence Platform',   // Required by OpenRouter
  }
});

export interface GeneratedBookResponse {
  title: string;
  slug: string;
  author: string;
  pages: number;
  reading_time: number;
  audiobook_length?: number;
  genre: string[];
  themes: string[];
  moods: string[];
  life_situations: string[];
  ending_type: EndingType;
  difficulty: ReadingDifficulty;
  trigger_warnings: string[];
  format_suitability: FormatSuitability[];
  similar_book_slugs: string[];
  quotes: string[];
  description: string;
  why_it_fits: string;
  anti_recommendation: string;
}

export async function generateFullBook(bookTitle: string, googleContext?: any): Promise<GeneratedBookResponse | null> {
  const prompt = `I am creating a detailed page for the book '${bookTitle}'.
${googleContext ? `Here is verified metadata from Google Books to use as baseline:
- Author: ${googleContext.author}
- Pages: ${googleContext.pageCount}
- Synopsis: ${googleContext.description}
` : ''}
Please provide the following structured information based on data-driven and AI-enhanced insights:

Basic Info:
- Title
- Slug (URL-friendly)
- Author
- Pages (approximate)
- Reading Time (estimated hours)
- Audiobook Length (estimated hours, if exists)

Qualitative Data:
- Genre (list of strings)
- Themes (list of strings, e.g., purpose, regret, morality)
- Moods (list of strings, e.g., reflective, hopeful, dark)
- Life Situations (list of strings, e.g., burnout, feeling lost, career confusion)
- Ending Type: happy | bittersweet | open
- Difficulty: easy | moderate | heavy
- Trigger Warnings (list of strings)
- Format Suitability (list: bedtime | deep thinking | casual)

Content:
- Description (short summary)
- Quotes (3-5 key quotes from the book)
- Similar Book Slugs (list of 3-5 similar book titles formatted as slugs)

AI Insights:
- Why It Fits: A personalized explanation of why someone would enjoy this book based on the moods/situations.
- Anti-Recommendation: Who should NOT read it and why.

Your response MUST be valid JSON matching exactly this structure:
{
  "title": "",
  "slug": "",
  "author": "",
  "pages": 0,
  "reading_time": 0,
  "audiobook_length": 0,
  "genre": [],
  "themes": [],
  "moods": [],
  "life_situations": [],
  "ending_type": "happy",
  "difficulty": "easy",
  "trigger_warnings": [],
  "format_suitability": [],
  "similar_book_slugs": [],
  "quotes": [],
  "description": "",
  "why_it_fits": "",
  "anti_recommendation": ""
}
Return ONLY the JSON. No markdown formatting, no code blocks, just the raw JSON object.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.5-flash-lite',
      messages: [
        { role: 'user', content: prompt }
      ]
    });

    const content = response.choices[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("No JSON object found in response:", content);
      throw new Error("Invalid response format from AI");
    }

    return JSON.parse(jsonMatch[0]) as GeneratedBookResponse;
  } catch (error) {
    console.error(`Error generating insights for ${bookTitle} via OpenRouter:`, error);
    return null;
  }
}

export interface GeneratedPageResponse {
  slug: string;
  title: string;
  metaDescription: string;
  templateType: 'mood-list' | 'situation-list' | 'theme-list' | 'similarity-page' | 'curated-list';
  bookSlugs: string[];
  editorialVerdict: string;
}

export async function generateCustomPage(topic: string, templateType: GeneratedPageResponse['templateType'], availableBooks: { slug: string, title: string, author: string }[]): Promise<GeneratedPageResponse | null> {
  const booksContext = availableBooks.map(b => `${b.title} by ${b.author} (Slug: ${b.slug})`).join('\n');

  let instructions = "";
  if (templateType === 'similarity-page') {
    instructions = `This is a "Books Like X" page. You MUST choose books from the database that are similar to the target topic. Focus the SEO title and editorial verdict on the specific similarities (themes, moods).`;
  } else if (templateType === 'mood-list') {
    instructions = `This is a MOOD-BASED list. Select books that match the specific mood: ${topic}.`;
  } else if (templateType === 'situation-list') {
    instructions = `This is a LIFE SITUATION list. Select books helpful for: ${topic}.`;
  } else if (templateType === 'theme-list') {
    instructions = `This is a THEME-BASED list. Select books exploring the theme: ${topic}.`;
  }

  const prompt = `Generate a precise custom SEO page for the book discovery platform on the topic: "${topic}".
  
Available Books in Database:
${booksContext}

CRITICAL RULES:
${instructions}

Select relevant book "Slugs" from the list above.
Write a powerful click-generating SEO title, a strong meta description, and a concise 1-to-2 paragraph editorial verdict in HTML format (use <p> and <strong>).

Your response MUST be valid JSON matching this exact structure:
{
  "slug": "url-friendly-slug",
  "title": "",
  "metaDescription": "",
  "templateType": "${templateType}",
  "bookSlugs": ["slug1", "slug2"],
  "editorialVerdict": "<p>...</p>"
}
Return ONLY JSON.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.5-flash-lite',
      messages: [{ role: 'user', content: prompt }]
    });

    const content = response.choices[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");
    return JSON.parse(jsonMatch[0]) as GeneratedPageResponse;
  } catch (error) {
    console.error("Error generating custom page:", error);
    return null;
  }
}

export async function generateBookInsights(book: { title: string }): Promise<AIInsights | null> {
  const profile = await generateFullBook(book.title, null);
  if (!profile) return null;

  return {
    whyItFits: profile.why_it_fits,
    antiRecommendation: profile.anti_recommendation
  };
}


