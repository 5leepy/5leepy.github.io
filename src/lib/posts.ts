import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE_CONFIG } from '../config/site';

export type PostEntry = CollectionEntry<'posts'>;
export type NoteEntry = CollectionEntry<'notes'>;

/**
 * Strips leading YYYY-MM-DD- date prefix (and optional file extension)
 * to preserve exact legacy Jekyll /posts/:title/ slugs.
 */
export function getPostSlug(id: string): string {
  return id
    .replace(/\.(md|mdx)$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

export function getNoteSlug(id: string): string {
  return id
    .replace(/\.(md|mdx)$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

export function slugifyTaxonomy(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getReadingTime(text: string): number {
  const plain = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`\-[\]()]/g, ' ');
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function getCategoryAura(category?: string): string {
  if (!category) return SITE_CONFIG.defaultAura;
  return SITE_CONFIG.categoryAuras[category]?.color ?? SITE_CONFIG.defaultAura;
}

export function formatLogDate(date: Date, style: 'short' | 'iso' | 'long' = 'short'): string {
  if (style === 'iso') {
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: SITE_CONFIG.timezone,
    }).format(date);
  }
  const locale = SITE_CONFIG.lang === 'id' ? 'id-ID' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: SITE_CONFIG.timezone,
  }).format(date);
}

export async function getPublishedPosts(): Promise<PostEntry[]> {
  const entries = await getCollection('posts', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedNotes(): Promise<NoteEntry[]> {
  const entries = await getCollection('notes', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
