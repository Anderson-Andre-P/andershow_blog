import type { Locale } from '../i18n/ui';

type Json = Record<string, unknown>;

export interface Crumb {
	name: string;
	/** Path on the site, starting with `/`. */
	path: string;
}

export interface PersonInput {
	name: string;
	occupation: string;
	company: string;
	avatar: string;
	email: string;
	sameAs: string[];
}

const abs = (path: string, site: URL) => new URL(path, site).href;

export function breadcrumbs(items: Crumb[], site: URL): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.path, site) })),
	};
}

export function person(input: PersonInput, site: URL): Json {
	return {
		'@type': 'Person',
		'@id': abs('/#person', site),
		name: input.name,
		jobTitle: input.occupation,
		worksFor: { '@type': 'Organization', name: input.company },
		image: abs(input.avatar, site),
		email: `mailto:${input.email}`,
		url: abs('/', site),
		sameAs: input.sameAs,
	};
}

export function website(name: string, description: string, locale: Locale, site: URL): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': abs('/#website', site),
		name,
		description,
		url: abs(locale === 'en' ? '/' : `/${locale}/`, site),
		inLanguage: locale === 'pt' ? 'pt-BR' : 'en',
		publisher: { '@id': abs('/#person', site) },
		potentialAction: {
			'@type': 'SearchAction',
			target: { '@type': 'EntryPoint', urlTemplate: `${abs(locale === 'en' ? '/search' : `/${locale}/search`, site)}?q={search_term_string}` },
			'query-input': 'required name=search_term_string',
		},
	};
}

export interface ArticleInput {
	title: string;
	description: string;
	url: string;
	image?: string;
	published: Date;
	modified?: Date;
	tags: string[];
	locale: Locale;
	author: PersonInput;
}

export function blogPosting(input: ArticleInput, site: URL): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: input.title,
		description: input.description,
		url: abs(input.url, site),
		mainEntityOfPage: abs(input.url, site),
		image: input.image ? [abs(input.image, site)] : undefined,
		datePublished: input.published.toISOString(),
		dateModified: (input.modified ?? input.published).toISOString(),
		keywords: input.tags.join(', '),
		inLanguage: input.locale === 'pt' ? 'pt-BR' : 'en',
		author: { '@type': 'Person', name: input.author.name, url: abs('/about', site) },
		publisher: { '@id': abs('/#person', site) },
	};
}

export interface ProjectInput {
	title: string;
	description: string;
	url: string;
	image?: string;
	year: number;
	stack: string[];
	repository?: string;
	locale: Locale;
}

export function project(input: ProjectInput, site: URL): Json {
	return {
		'@context': 'https://schema.org',
		'@type': 'CreativeWork',
		name: input.title,
		description: input.description,
		url: abs(input.url, site),
		image: input.image ? abs(input.image, site) : undefined,
		dateCreated: String(input.year),
		keywords: input.stack.join(', '),
		codeRepository: input.repository,
		inLanguage: input.locale === 'pt' ? 'pt-BR' : 'en',
		creator: { '@id': abs('/#person', site) },
	};
}
