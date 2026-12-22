import { defineMiddleware } from 'astro:middleware';

// Markdown renders plain <img> tags. Images without an explicit `loading` (the ones inside post
// and project text) are below the fold, so they are lazy-loaded and decoded off the main thread.
// Images that matter for the first paint already set `loading` themselves and are left alone.
export const onRequest = defineMiddleware(async (_context, next) => {
	const response = await next();
	if (!response.headers.get('content-type')?.includes('text/html')) return response;
	const html = await response.text();
	const patched = html.replace(/<img\b(?![^>]*\sloading=)/g, '<img loading="lazy" decoding="async"');
	return new Response(patched, { status: response.status, statusText: response.statusText, headers: response.headers });
});
