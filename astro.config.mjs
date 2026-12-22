// @ts-check

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import { defineConfig, fontProviders } from 'astro/config';

// The Keystatic admin (/keystatic) is a server-rendered route. It runs in `astro dev` only,
// so the production build stays fully static and needs no adapter (see README).
const isDev = process.argv.includes('dev');

// https://astro.build/config
export default defineConfig({
	// Canonical URLs, the sitemap and structured data are built from this. Set SITE_URL when the domain changes.
	site: process.env.SITE_URL ?? 'https://anderson-andre.netlify.app',
	// The whole stylesheet is small: inlining it removes a render-blocking request.
	build: { inlineStylesheets: 'always' },
	integrations: [sitemap({
			i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-BR' } },
			// The search page is noindex, so it stays out of the sitemap.
			filter: (page) => !/\/search\/?$/.test(page),
			lastmod: new Date(),
		}), ...(isDev ? [react(), keystatic()] : [])],
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'pt'],
		routing: { prefixDefaultLocale: false },
	},
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: 'Inter',
			cssVariable: '--font-inter',
			weights: [400, 500, 600, 700],
			styles: ['normal'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
		{
			provider: fontProviders.fontsource(),
			name: 'JetBrains Mono',
			cssVariable: '--font-mono',
			weights: [400, 500],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['ui-monospace', 'monospace'],
		},
	],
});
