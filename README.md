# Andershow

Personal site and blog of Anderson Eleutério: portfolio, case studies, posts, about and contact, in English and Portuguese, with light and dark themes. Built with [Astro](https://astro.build) and managed with the [Keystatic](https://keystatic.com) CMS.

The design lives in the `Style&Guide.figcraft` file (pages `Blog · …`).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321, CMS at http://localhost:4321/keystatic
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

Node 22.23.4 or newer is required. Fonts (Inter and JetBrains Mono) are downloaded from Fontsource the first time you run the dev server or a build, then cached.

## Languages

English is the default and lives at `/`; Portuguese lives under `/pt/`. The language menu in the header links to the same page in the other language (to the blog index when a post has no translation). Interface text is in `src/i18n/ui.ts`.

## Editing content (Keystatic)

Start `npm run dev` and open `/keystatic`. The CMS edits plain files in `src/content/`, so every change is a file in git: review it with `git diff`, commit it and deploy.

| In the CMS | Files | Notes |
|---|---|---|
| Posts (English / Português) | `src/content/posts/<locale>/<slug>.md` | Title, date, summary, tags, cover, draft. Give every part of a series the same **Series** name and a **Part number** |
| Projects (English / Português) | `src/content/projects/<locale>/<slug>.md` | Case studies. **Order** works backwards: the highest number is shown first, so a new project takes the next number up. Put the series name in **Blog series** to link a project to its posts |
| Experience, Education, Recommendations | `src/content/<name>/*.json` | One file per entry; **Order** 1 is shown first. English and Portuguese texts side by side |
| Site settings, Skills | `src/content/settings/*.json` | Email, social links, resume path, home page numbers |
| About (English / Português) | `src/content/pages/about-<locale>.md` | Name, role, bio |

A new post needs a file in each language folder to appear in both languages. Posts with `draft` ticked are not published. Images uploaded in the editor go to `public/images/`.

### Screenshot strips

A paragraph made only of images whose path contains `/screens/` is shown as a horizontal strip. In the dark theme each image is replaced by `/screens/dark/<same file>` when that file exists in `public/`.

## Search, contact and theme

- **Search** is client-side: `/search-index.json` is generated at build time from posts and projects, no service needed.
- **Contact** validates in the browser and posts to **Netlify Forms** (the form is detected at deploy time; turn on email notifications in Netlify under Forms > Form notifications). Outside Netlify, for example in `npm run dev`, it falls back to opening the visitor's email app (`mailto:`). A hidden honeypot field catches most bots.
- **Theme** is light, dark or system (header menu), saved in `localStorage`.

## Analytics

Off by default. To count visits without cookies, create a site in [Plausible](https://plausible.io) or [Umami](https://umami.is) and set `PUBLIC_PLAUSIBLE_DOMAIN` (or `PUBLIC_UMAMI_ID`) in Netlify, then redeploy. The script is added to every page by `src/components/Analytics.astro`; no cookie banner is needed because neither tool stores cookies or personal data.

## Cover images

Covers are made from the templates in the design file (page "Blog · Cover Templates", 1200 × 630). Each cover has two files in `public/images/covers/`: `name.webp` for the light theme and `name-dark.webp` for the dark theme. Set the light one as the post or project `cover`; `CoverImage.astro` shows the dark file automatically in the dark theme. Naming: `<slug>.webp` for English, `<slug>-pt.webp` for Portuguese, `project-<slug>…` for projects. Covers outside `/images/covers/` are shown as they are.

## SEO

- **Domain:** canonical URLs, the sitemap and the structured data are built from `site` in `astro.config.mjs`. Set the `SITE_URL` environment variable (for example `SITE_URL=https://example.com npm run build`) when the domain changes.
- **Head tags** (`src/components/BaseHead.astro`): title, description, canonical, robots, `hreflang` (with `x-default`, only for pages that exist in both languages), Open Graph and Twitter cards, and `article:*` tags on posts.
- **Structured data** (`src/lib/seo.ts`): `WebSite` and `Person` on the home page, `ProfilePage` on About, `BlogPosting` on posts, `CreativeWork` on projects, plus `BreadcrumbList`.
- **Crawling:** `/robots.txt` points to `/sitemap-index.xml`. Search, 404 and 500 are `noindex` and the search page stays out of the sitemap.
- **Old URLs:** `public/_redirects` (Netlify) sends the old `/pt-BR/...` pages to `/pt/...`, the old feed and sitemap to the new ones, and `/static/...` files to their new place. Post, project and tag URLs are unchanged.
- **Sharing image:** posts and projects use their cover; everything else uses `public/images/banner-card.png` (1200×600).

## Deploy

The site is static: `npm run build` writes `dist/` and Netlify serves it (`netlify.toml` has the settings). The only part that runs on demand is the CMS, as a Netlify function through `@astrojs/netlify`.

## Editing content online

`/keystatic` edits the files in `src/content`. In development (`npm run dev`) it saves to your disk. In production it signs in with GitHub and **commits to the repository**, which triggers a new Netlify build, so publishing a post is: write it in `/keystatic`, save, wait for the deploy.

One-time setup:

1. Create a GitHub App (GitHub > Settings > Developer settings > GitHub Apps > New): homepage `https://anderson-andre.netlify.app`, callback URL `https://anderson-andre.netlify.app/api/keystatic/github/oauth/callback`, permission **Contents: read and write**, and "Request user authorization during installation" on. Install it on the `andershow_blog` repository.
2. In Netlify, add the variables of `.env.example` (`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` with any long random text, and `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` with the app's slug).
3. Deploy, then open `/keystatic`. Only people who can write to the repository can save.

To try the GitHub mode locally, run `KEYSTATIC_STORAGE=github npm run dev`.

## Project layout

```text
keystatic.config.ts      CMS schema
src/content.config.ts    how Astro reads the same files
src/content/             posts, projects, profile data (edited by the CMS)
src/i18n/                locales, interface text, path helpers
src/lib/                 content helpers, rehype plugin for screenshot strips
src/layouts, components  base layout, header, footer, cards
src/views/               shared page bodies
src/pages/[...locale]/   every page, once for both languages
public/                  images, favicons, resume
```
