import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { localePath, ui } from '../../i18n';
import { getPosts, localeParams } from '../../lib/content';

export function getStaticPaths() {
	return localeParams;
}

export async function GET(context: APIContext) {
	const locale = context.props.locale;
	const t = ui[locale];
	const posts = await getPosts(locale);
	return rss({
		title: `${t.site.name} · ${t.blog.title}`,
		description: t.blog.intro,
		site: context.site!,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.summary,
			pubDate: post.data.date,
			link: localePath(locale, `/blog/${post.slug}`),
			categories: post.data.tags,
		})),
	});
}
