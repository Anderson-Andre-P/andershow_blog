import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/ui';

export type Post = CollectionEntry<'posts'> & { slug: string; readingTime: number };
export type Project = CollectionEntry<'projects'> & { slug: string };

export const BLOG_PAGE_SIZE = 6;
const WORDS_PER_MINUTE = 200;

export function readingTime(body: string | undefined): number {
	const words = (body ?? '').replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Ids look like `en/my-post`: the first segment is the locale folder. */
const inLocale = (id: string, locale: Locale) => id.startsWith(`${locale}/`);
const slugOf = (id: string) => id.split('/').slice(1).join('/');

export async function getPosts(locale: Locale): Promise<Post[]> {
	const all = await getCollection('posts', (p) => inLocale(p.id, locale) && !p.data.draft);
	return all
		.map((p) => ({ ...p, slug: slugOf(p.id), readingTime: readingTime(p.body) }))
		.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Projects, highest `order` first: a new project takes the next number up and appears at the top. */
export async function getProjects(locale: Locale): Promise<Project[]> {
	const all = await getCollection('projects', (p) => inLocale(p.id, locale));
	return all.map((p) => ({ ...p, slug: slugOf(p.id) })).sort((a, b) => b.data.order - a.data.order);
}

/** Posts of one series, in reading order. */
export function seriesPosts(posts: Post[], series: string): Post[] {
	return posts.filter((p) => p.data.series === series).sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0));
}

export function slugify(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export interface TagCount {
	tag: string;
	slug: string;
	count: number;
}

export function tagCounts(posts: Post[]): TagCount[] {
	const counts = new Map<string, TagCount>();
	for (const post of posts) {
		for (const tag of post.data.tags) {
			const slug = slugify(tag);
			const entry = counts.get(slug) ?? { tag, slug, count: 0 };
			entry.count += 1;
			counts.set(slug, entry);
		}
	}
	return [...counts.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

/** Static paths for both locales: English has no prefix, Portuguese lives under /pt. */
export const localeParams = [{ params: { locale: undefined }, props: { locale: 'en' as Locale } }, { params: { locale: 'pt' }, props: { locale: 'pt' as Locale } }];
