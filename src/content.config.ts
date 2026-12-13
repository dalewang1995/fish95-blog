import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const postSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

const blogZh = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog/zh' }),
  schema: postSchema,
});

const blogEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog/en' }),
  schema: postSchema,
});

const weeklySchema = z.object({
  issue: z.number().int().positive(),
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  cover: z.string().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

const weeklyZh = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/weekly' }),
  schema: weeklySchema,
});

const weeklyEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/weekly-en' }),
  schema: weeklySchema,
});

export const collections = { blogZh, blogEn, weeklyZh, weeklyEn };
