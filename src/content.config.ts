import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().optional().default(false),
    comments: z.boolean().optional().default(true),
    mermaid: z.boolean().optional().default(false),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    image: z
      .object({
        path: z.string(),
        alt: z.string().optional().default(''),
        lqip: z.string().optional(),
      })
      .optional(),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    category: z.string().optional().default('Windows & WSL'),
    draft: z.boolean().optional().default(false),
  }),
});

export const collections = { posts, notes };
