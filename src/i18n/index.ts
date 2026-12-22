import { defaultLocale, locales, ui, type Dictionary, type Locale } from './ui';

export { defaultLocale, locales, ui };
export type { Dictionary, Locale };

/** Locale of a URL path: `/pt/...` is Portuguese, everything else is English. */
export function getLocaleFromUrl(url: URL): Locale {
	const [, first] = url.pathname.split('/');
	return (locales as readonly string[]).includes(first) ? (first as Locale) : defaultLocale;
}

export function useTranslations(locale: Locale): Dictionary {
	return ui[locale];
}

/** Prefixes a path with the locale (English has no prefix). `path` starts with `/`. */
export function localePath(locale: Locale, path = '/'): string {
	const clean = path === '/' ? '' : path;
	return locale === defaultLocale ? clean || '/' : `/${locale}${clean}`;
}

/** Same page in another locale, from the current pathname. */
export function switchLocalePath(pathname: string, target: Locale): string {
	const parts = pathname.split('/');
	const hasPrefix = (locales as readonly string[]).includes(parts[1]);
	const rest = '/' + (hasPrefix ? parts.slice(2) : parts.slice(1)).join('/');
	return localePath(target, rest === '/' ? '/' : rest.replace(/\/$/, '') || '/');
}

export function formatDate(date: Date, locale: Locale): string {
	return new Intl.DateTimeFormat(locale === 'pt' ? 'pt-BR' : 'en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC',
	}).format(date);
}
