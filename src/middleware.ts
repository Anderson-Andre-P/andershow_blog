import fs from 'node:fs';
import path from 'node:path';
import { defineMiddleware } from 'astro:middleware';

// Markdown renders plain <img> tags, so this pass tidies them in the final HTML:
// - images without an explicit `loading` (the ones inside post and project text) are below the fold,
//   so they are lazy-loaded and decoded off the main thread; the ones that matter for the first
//   paint already set `loading` themselves and are left alone;
// - app screenshots get a `srcset` with the 320px copy made by scripts/make-small-images.mjs, so
//   small screens download the small file.
const publicDir = path.resolve('public');
const smallOf = (src: string) => src.replace(/\.[a-z]+$/i, '-320.webp');
const hasSmall = (src: string) => src.includes('/screens/') && fs.existsSync(path.join(publicDir, smallOf(src)));

export const onRequest = defineMiddleware(async (_context, next) => {
	const response = await next();
	if (!response.headers.get('content-type')?.includes('text/html')) return response;
	const html = await response.text();
	const patched = html.replace(/<img\b[^>]*>/g, (tag) => {
		let out = tag;
		if (!/\sloading=/.test(out)) out = out.replace('<img', '<img loading="lazy" decoding="async"');
		const src = /\ssrc="([^"]+)"/.exec(out)?.[1];
		if (src && !/\ssrcset=/.test(out) && hasSmall(src)) {
			out = out.replace('<img', `<img srcset="${smallOf(src)} 320w, ${src} 540w" sizes="(min-width: 768px) 240px, 45vw"`);
		}
		return out;
	});
	return new Response(patched, { status: response.status, statusText: response.statusText, headers: response.headers });
});
