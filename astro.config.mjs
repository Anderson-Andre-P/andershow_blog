// @ts-check

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import { defineConfig, fontProviders } from 'astro/config';
import rehypeScreens from './src/lib/rehype-screens.mjs';

// The Keystatic admin (/keystatic) is a server-rendered route. It runs in `astro dev` only,
// so the production build stays fully static and needs no adapter (see README).
const isDev = process.argv.includes('dev');

// https://astro.build/config
export default defineConfig({
	site: 'https://anderson-andre.netlify.app',
	integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-BR' } } }), ...(isDev ? [react(), keystatic()] : [])],
	markdown: { rehypePlugins: [rehypeScreens] },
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
