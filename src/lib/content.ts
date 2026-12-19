import { getCollection, type CollectionEntry } from 'astro:content';
import { resolveWays, type BankItem } from './activities';

export type Activity = CollectionEntry<'activities'>;

export const getActivities = async (): Promise<Activity[]> =>
  (await getCollection('activities')).sort((a, b) => a.data.title.localeCompare(b.data.title));

export const toBankItem = (a: Activity): BankItem => {
  const ways = resolveWays(a.data);
  return {
    slug: a.id,
    title: a.data.title,
    summary: a.data.summary,
    search: [a.data.title, ...a.data.aka, a.data.summary, ...ways.map((w) => w.name)].join(' ').toLowerCase(),
    ways,
  };
};
