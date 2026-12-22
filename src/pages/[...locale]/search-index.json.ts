import type { APIRoute } from 'astro';
import { localePath } from '../../i18n';
import { getPosts, getProjects, localeParams } from '../../lib/content';

export function getStaticPaths() {
	return localeParams;
}

// Build-time index used by the client-side search page.
export const GET: APIRoute = async ({ props }) => {
	const locale = props.locale;
	const posts = (await getPosts(locale)).map((p) => ({
		type: 'post',
		title: p.data.title,
		summary: p.data.summary,
		tags: p.data.tags,
		url: localePath(locale, `/blog/${p.slug}`),
	}));
	const projects = (await getProjects(locale)).map((p) => ({
		type: 'project',
		title: p.data.title,
		summary: p.data.description,
		tags: p.data.stack,
		url: localePath(locale, `/projects/${p.slug}`),
	}));
	return new Response(JSON.stringify([...posts, ...projects]), { headers: { 'Content-Type': 'application/json' } });
};
