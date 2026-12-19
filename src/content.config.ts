import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { enums } from './lib/taxonomy';

// The build fails if an activity file uses a tag that isn't in src/lib/taxonomy.ts.

const range = z.object({ min: z.number().int().nonnegative(), max: z.number().int().positive() })
  .refine((r) => r.min <= r.max, { message: 'min must not be more than max' });

/** "1. Do this\n2. Then this" */
const steps = z.string().refine((s) => /^\s*1\.\s/.test(s), { message: 'steps must be a numbered list starting at 1.' });

const tags = {
  purpose: z.array(z.enum(enums.purpose)).min(1).max(3),
  slot: z.array(z.enum(enums.slot)).min(1),
  energy: z.enum(enums.energy),
  thinking: z.enum(enums.thinking),
  tone: z.enum(enums.tone),
  format: z.array(z.enum(enums.format)).min(1),
  facilitation: z.enum(enums.facilitation),
  prep: z.enum(enums.prep),
  groupSize: range,
  duration: range,
  materials: z.array(z.enum(enums.materials)).min(1),
};

const way = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'way ids are lowercase-with-hyphens'),
  name: z.string(),
  summary: z.string(),
  outcome: z.string().optional(),
  steps: steps.optional(),
  ...Object.fromEntries(Object.entries(tags).map(([k, v]) => [k, v.optional()])) as {
    [K in keyof typeof tags]: z.ZodOptional<(typeof tags)[K]>;
  },
});

const activities = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/activities' }),
  schema: z.object({
    title: z.string(),
    aka: z.array(z.string()).default([]),
    summary: z.string(),
    mainWay: z.string(),
    outcome: z.string(),
    steps,
    ...tags,
    ways: z.array(way).default([]),
    adaptations: z.array(z.object({ when: z.enum(enums.adaptationWhen), notes: z.string() })).default([]),
    tips: z.array(z.string()).default([]),
    related: z.array(reference('activities')).default([]),
    source: z.object({ name: z.string(), url: z.url().optional() }).optional(),
  }),
});

export const collections = { activities };
