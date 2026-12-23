import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every collection reads the files that the Keystatic CMS writes (see keystatic.config.ts),
// so editing content in /keystatic needs no code change.

const bilingual = <T extends z.ZodTypeAny>(schema: T) => z.object({ en: schema, pt: schema });

const posts = defineCollection({
	loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date(),
		updated: z.coerce.date().optional(),
		summary: z.string(),
		tags: z.array(z.string()).default([]),
		cover: z.string().optional(),
		series: z.string().optional(),
		seriesOrder: z.number().optional(),
		draft: z.boolean().default(false),
	}),
});

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		order: z.number().default(0),
		featured: z.boolean().default(false),
		category: z.string().default('Mobile'),
		icon: z.string().default('navigation'),
		description: z.string(),
		year: z.number(),
		type: z.string(),
		stack: z.array(z.string()).default([]),
		cover: z.string().optional(),
		/** Banner at the top of the project page: one image from the "Project banner" template (light and `-dark` files). */
		banner: z.string().optional(),
		previewScreens: z.array(z.string()).default([]),
		/** The source code is not public: the page says so instead of linking to a repository. */
		privateRepo: z.boolean().default(false),
		linkGithub: z.string().optional(),
		linkPlayStore: z.string().optional(),
		linkAppStore: z.string().optional(),
		linkDemo: z.string().optional(),
		/** Series (post `series` value) shown as "See the series" on the project page. */
		series: z.string().optional(),
	}),
});

const pages = defineCollection({
	loader: glob({ base: './src/content/pages', pattern: '*.md' }),
	schema: z.object({ name: z.string(), occupation: z.string(), company: z.string(), avatar: z.string() }),
});

const experience = defineCollection({
	loader: glob({ base: './src/content/experience', pattern: '*.json' }),
	schema: z.object({
		order: z.number(),
		company: z.string(),
		href: z.string().default(''),
		logo: z.string().default(''),
		startYear: z.number().optional(),
		role: bilingual(z.string()),
		level: bilingual(z.string()),
		period: bilingual(z.string()),
		highlights: bilingual(z.array(z.string())),
		description: bilingual(z.array(z.string())).optional(),
	}),
});

const education = defineCollection({
	loader: glob({ base: './src/content/education', pattern: '*.json' }),
	schema: z.object({
		order: z.number(),
		institution: z.string(),
		href: z.string().default(''),
		degree: bilingual(z.string()),
		period: bilingual(z.string()),
		highlights: bilingual(z.array(z.string())),
	}),
});

const recommendations = defineCollection({
	loader: glob({ base: './src/content/recommendations', pattern: '*.json' }),
	schema: z.object({
		order: z.number(),
		name: z.string(),
		title: bilingual(z.string()),
		relationship: bilingual(z.string()),
		date: bilingual(z.string()),
		text: bilingual(z.string()),
	}),
});

export const collections = { posts, projects, pages, experience, education, recommendations };
