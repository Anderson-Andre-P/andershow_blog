import { collection, config, fields, singleton } from '@keystatic/core';

// The CMS writes plain files into src/content (see src/content.config.ts for how the site reads them).
// Posts and projects are kept per language in their own folder.

const localized = (label: string, field: (l: string) => ReturnType<typeof fields.text>) =>
	fields.object({ en: field(`${label} (English)`), pt: field(`${label} (Português)`) }, { label });

const localizedList = (label: string) =>
	fields.object(
		{
			en: fields.array(fields.text({ label: 'Text', multiline: true }), { label: `${label} (English)`, itemLabel: (p) => p.value }),
			pt: fields.array(fields.text({ label: 'Text', multiline: true }), { label: `${label} (Português)`, itemLabel: (p) => p.value }),
		},
		{ label },
	);

const postFields = {
	title: fields.slug({ name: { label: 'Title' }, slug: { label: 'Slug (URL)' } }),
	date: fields.date({ label: 'Published on', validation: { isRequired: true } }),
	updated: fields.date({ label: 'Last updated' }),
	summary: fields.text({ label: 'Summary', multiline: true, validation: { isRequired: true } }),
	tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value }),
	cover: fields.image({ label: 'Cover image', directory: 'public/images', publicPath: '/images/' }),
	series: fields.text({ label: 'Series', description: 'Same name on every part of a series, e.g. "GPS Simulator".' }),
	seriesOrder: fields.integer({ label: 'Part number', description: 'Position of this post inside its series.' }),
	draft: fields.checkbox({ label: 'Draft', description: 'Drafts are not published.', defaultValue: false }),
	content: fields.mdx({
		label: 'Content',
		extension: 'md',
		options: { image: { directory: 'public/images/posts', publicPath: '/images/posts/' } },
	}),
};

const projectFields = {
	title: fields.slug({ name: { label: 'Title' }, slug: { label: 'Slug (URL)' } }),
	order: fields.integer({ label: 'Order', description: 'Highest number first. Give a new project a number above all the others to show it first.', defaultValue: 99 }),
	featured: fields.checkbox({ label: 'Show on the home page', defaultValue: false }),
	category: fields.select({
		label: 'Category',
		options: [
			{ label: 'Mobile', value: 'Mobile' },
			{ label: 'IoT', value: 'IoT' },
			{ label: 'Web', value: 'Web' },
			{ label: 'Backend', value: 'Backend' },
			{ label: 'Fullstack', value: 'Fullstack' },
		],
		defaultValue: 'Mobile',
	}),
	icon: fields.select({
		label: 'Cover icon (when there is no cover image)',
		options: ['navigation', 'signal', 'lock', 'camera', 'home', 'trend', 'building', 'pin'].map((v) => ({ label: v, value: v })),
		defaultValue: 'navigation',
	}),
	description: fields.text({ label: 'Short description', multiline: true, validation: { isRequired: true } }),
	year: fields.integer({ label: 'Year', validation: { isRequired: true } }),
	type: fields.text({ label: 'Type', description: 'e.g. Personal project, Technical challenge' }),
	stack: fields.array(fields.text({ label: 'Technology' }), { label: 'Stack', itemLabel: (p) => p.value }),
	cover: fields.image({ label: 'Cover image', directory: 'public/images/projects', publicPath: '/images/projects/' }),
	banner: fields.image({
		label: 'Banner image',
		description: 'From the "Project banner" template in the design file. Save it in public/images/banners as name.webp, with name-dark.webp next to it for the dark theme.',
		directory: 'public/images/banners',
		publicPath: '/images/banners/',
	}),
	previewScreens: fields.array(fields.text({ label: 'Image path' }), { label: 'Preview screens', itemLabel: (p) => p.value }),
	privateRepo: fields.checkbox({ label: 'Private repository', description: 'Shows "Private project" instead of a GitHub link.', defaultValue: false }),
	linkGithub: fields.url({ label: 'GitHub URL' }),
	linkPlayStore: fields.url({ label: 'Google Play URL' }),
	linkAppStore: fields.url({ label: 'App Store URL' }),
	linkDemo: fields.url({ label: 'Live demo URL' }),
	series: fields.text({ label: 'Blog series', description: 'Series name of related posts, e.g. "GPS Simulator".' }),
	content: fields.mdx({
		label: 'Case study',
		extension: 'md',
		options: { image: { directory: 'public/images/projects', publicPath: '/images/projects/' } },
	}),
};

export default config({
	// Local files while developing; commits to GitHub in production (see the README for the one-time setup).
	storage: import.meta.env.PROD || process.env.KEYSTATIC_STORAGE === 'github' ? { kind: 'github', repo: { owner: 'Anderson-Andre-P', name: 'andershow_blog' } } : { kind: 'local' },
	ui: { brand: { name: 'Andershow' } },
	collections: {
		postsEn: collection({
			label: 'Posts (English)',
			path: 'src/content/posts/en/*',
			slugField: 'title',
			format: { contentField: 'content' },
			entryLayout: 'content',
			schema: postFields,
		}),
		postsPt: collection({
			label: 'Posts (Português)',
			path: 'src/content/posts/pt/*',
			slugField: 'title',
			format: { contentField: 'content' },
			entryLayout: 'content',
			schema: postFields,
		}),
		projectsEn: collection({
			label: 'Projects (English)',
			path: 'src/content/projects/en/*',
			slugField: 'title',
			format: { contentField: 'content' },
			entryLayout: 'content',
			schema: projectFields,
		}),
		projectsPt: collection({
			label: 'Projects (Português)',
			path: 'src/content/projects/pt/*',
			slugField: 'title',
			format: { contentField: 'content' },
			entryLayout: 'content',
			schema: projectFields,
		}),
		experience: collection({
			label: 'Experience',
			path: 'src/content/experience/*',
			slugField: 'company',
			format: 'json',
			schema: {
				company: fields.slug({ name: { label: 'Company' } }),
				order: fields.integer({ label: 'Order (1 = most recent)', validation: { isRequired: true } }),
				href: fields.url({ label: 'Website' }),
				logo: fields.image({ label: 'Logo', directory: 'public/images/logos', publicPath: '/images/logos/' }),
				startYear: fields.integer({ label: 'Start year' }),
				role: localized('Role', (label) => fields.text({ label })),
				level: localized('Level', (label) => fields.text({ label })),
				period: localized('Period', (label) => fields.text({ label })),
				highlights: localizedList('Highlights'),
				description: localizedList('Description paragraphs'),
			},
		}),
		education: collection({
			label: 'Education',
			path: 'src/content/education/*',
			slugField: 'institution',
			format: 'json',
			schema: {
				institution: fields.slug({ name: { label: 'Institution' } }),
				order: fields.integer({ label: 'Order (1 = most recent)', validation: { isRequired: true } }),
				href: fields.url({ label: 'Website' }),
				degree: localized('Degree', (label) => fields.text({ label })),
				period: localized('Period', (label) => fields.text({ label })),
				highlights: localizedList('Highlights'),
			},
		}),
		recommendations: collection({
			label: 'Recommendations',
			path: 'src/content/recommendations/*',
			slugField: 'name',
			format: 'json',
			schema: {
				name: fields.slug({ name: { label: 'Name' } }),
				order: fields.integer({ label: 'Order (1 = first)', validation: { isRequired: true } }),
				title: localized('Title', (label) => fields.text({ label })),
				relationship: localized('Relationship', (label) => fields.text({ label })),
				date: localized('Date', (label) => fields.text({ label })),
				text: localized('Text', (label) => fields.text({ label, multiline: true })),
			},
		}),
	},
	singletons: {
		site: singleton({
			label: 'Site settings',
			path: 'src/content/settings/site',
			format: 'json',
			schema: {
				email: fields.text({ label: 'Email', validation: { isRequired: true } }),
				github: fields.url({ label: 'GitHub URL' }),
				githubHandle: fields.text({ label: 'GitHub handle' }),
				linkedin: fields.url({ label: 'LinkedIn URL' }),
				linkedinHandle: fields.text({ label: 'LinkedIn handle' }),
				recommendationsUrl: fields.url({ label: 'LinkedIn recommendations URL' }),
				resume: fields.text({ label: 'Resume file path', description: 'e.g. /files/andershow_master_resume.pdf' }),
				yearsOfExperience: fields.text({ label: 'Years of experience (home card)' }),
				secondStat: fields.text({ label: 'Second stat value (home card)' }),
				giscus: fields.object(
					{
						repo: fields.text({ label: 'Repository', description: 'owner/name, with Discussions enabled. Leave empty to turn comments off.' }),
						repoId: fields.text({ label: 'Repository ID', description: 'From https://giscus.app' }),
						category: fields.text({ label: 'Discussion category' }),
						categoryId: fields.text({ label: 'Category ID', description: 'From https://giscus.app' }),
					},
					{ label: 'Comments (Giscus)' },
				),
				openToWork: fields.checkbox({ label: 'Show the "Open to work" badge', defaultValue: true }),
			},
		}),
		skills: singleton({
			label: 'Skills',
			path: 'src/content/settings/skills',
			format: 'json',
			schema: {
				items: fields.array(
					fields.object({
						en: fields.text({ label: 'English' }),
						pt: fields.text({ label: 'Português' }),
						group: fields.object({ en: fields.text({ label: 'Group (English)' }), pt: fields.text({ label: 'Grupo (Português)' }) }, { label: 'Group' }),
					}),
					{ label: 'Skills', itemLabel: (p) => p.fields.en.value },
				),
			},
		}),
		aboutEn: singleton({
			label: 'About (English)',
			path: 'src/content/pages/about-en',
			format: { contentField: 'content' },
			schema: {
				name: fields.text({ label: 'Name' }),
				occupation: fields.text({ label: 'Occupation' }),
				company: fields.text({ label: 'Company' }),
				avatar: fields.text({ label: 'Photo path', description: 'e.g. /images/profile-photo.jpg' }),
				content: fields.mdx({ label: 'Bio', extension: 'md' }),
			},
		}),
		aboutPt: singleton({
			label: 'About (Português)',
			path: 'src/content/pages/about-pt',
			format: { contentField: 'content' },
			schema: {
				name: fields.text({ label: 'Name' }),
				occupation: fields.text({ label: 'Occupation' }),
				company: fields.text({ label: 'Company' }),
				avatar: fields.text({ label: 'Photo path', description: 'e.g. /images/profile-photo.jpg' }),
				content: fields.mdx({ label: 'Bio', extension: 'md' }),
			},
		}),
	},
});
