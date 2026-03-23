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
  takeaways: string[];
  description: string;
  why_it_fits: string;
  anti_recommendation: string;
  summary: string;
  summary_takeaways: string[];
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
- Description (short, punchy 2-3 sentence teaser)
- Quotes (3-5 key quotes from the book)
- Takeaways (exactly 5 key actionable takeaways or insights from the book)
- Similar Book Slugs (list of 3-5 similar book titles formatted as slugs)

AI Insights:
- Why It Fits: A extremely concise (2-3 sentences) explanation of why someone should read this book.
- Anti-Recommendation: Who should NOT read it and why.
- Summary: A 3-5 line punchy summary of the book's core argument or narrative.
- Summary Takeaways: A list of 7 to 10 more detailed key takeaways (distinct from the 5 basic ones).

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
  "takeaways": [],
  "description": "",
  "why_it_fits": "",
  "anti_recommendation": "",
  "summary": "",
  "summary_takeaways": []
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
  templateType: 'mood-list' | 'situation-list' | 'theme-list' | 'similarity-page' | 'curated-list' | 'comparison' | 'alternatives';
  bookSlugs: string[];
  editorialVerdict: string;
  comparisonData?: {
    similarities: string[];
    differences: string[];
    verdict: string;
  };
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
  } else if (templateType === 'comparison') {
    instructions = `This is a DIRECT COMPARISON page. You MUST compare the books directly.
    In the "comparisonData" field:
    - similarities: List 3-4 bullet points of what they have in common.
    - differences: List 3-4 bullet points of how they contrast.
    - verdict: A sharp, punchy recommendation of ONLY 3-5 lines on which to choose and for whom.
    The "editorialVerdict" (opening block) must also follow the 4-6 line limit.`;
  } else if (templateType === 'alternatives') {
    instructions = `This is a list of ALTERNATIVES to a specific book. Focus on books that capture the same essence or provide a similar experience to "${topic}".`;
  }

  const prompt = `Generate a precise custom SEO page for the book discovery platform on the topic: "${topic}".
  
Available Books in Database:
${booksContext}

CRITICAL RULES:
${instructions}

Select relevant book "Slugs" from the list above.
Write a powerful click-generating SEO title, a strong meta description, and a concise editorial verdict of ONLY 4-6 lines in HTML format (use <p> and <strong>).

Your response MUST be valid JSON matching this exact structure:
{
  "slug": "url-friendly-slug",
  "title": "",
  "metaDescription": "",
  "templateType": "${templateType}",
  "bookSlugs": ["slug1", "slug2"],
  "editorialVerdict": "<p>...</p>",
  "comparisonData": {
    "similarities": ["bullet 1", "bullet 2"],
    "differences": ["bullet 1", "bullet 2"],
    "verdict": "Final word..."
  }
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


