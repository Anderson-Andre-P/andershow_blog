import type Icon from '../components/Icon.astro';

type IconName = Parameters<typeof Icon>[0]['name'];

// First match wins, so the most specific topics come first.
const rules: [RegExp, IconName][] = [
	[/gps|geolocation|location|maps?\b/i, 'pin'],
	[/sql|database|data structures/i, 'database'],
	[/docker|virtuali[sz]ation|ci\/cd|cloudflare|devops/i, 'server'],
	[/iso \d|security|reliability/i, 'shield'],
	[/test|quality|tdd/i, 'check-circle'],
	[/architecture|bloc|clean code|refactor|state management/i, 'layers'],
	[/flutter|android|kotlin|java\b|mobile|widgets?|swift/i, 'phone'],
	[/react|next\.js|front-end|web|redux|styled|tailwind/i, 'code'],
	[/career|leadership|productivity|workplace|programmers|software engineering/i, 'trend'],
];

/** Picks a cover icon for a post without a cover image, from its tags. */
export function postIcon(tags: string[]): IconName {
	for (const [pattern, icon] of rules) {
		if (tags.some((tag) => pattern.test(tag))) return icon;
	}
	return 'book';
}
