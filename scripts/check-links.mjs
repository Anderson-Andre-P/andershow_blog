// Checks that every internal link, image and script in the built site points to a file that exists.
// Run `npm run build` first. Usage: node scripts/check-links.mjs [dist]
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
const files = [];
(function walk(dir) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full);
		else if (entry.name.endsWith('.html')) files.push(full);
	}
})(dist);

// Paths handled by redirects or by the Keystatic function are not files in dist.
const skip = (url) => /^(https?:|mailto:|tel:|data:|#|\/\/)/.test(url) || url.startsWith('/keystatic') || url.startsWith('/api/');

function exists(url) {
	const clean = decodeURIComponent(url.split('#')[0].split('?')[0]);
	if (!clean) return true;
	const target = path.join(dist, clean);
	if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
	return fs.existsSync(path.join(target, 'index.html')) || fs.existsSync(`${target}.html`);
}

const broken = [];
for (const file of files) {
	const html = fs.readFileSync(file, 'utf8');
	for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
		const url = match[1];
		if (skip(url)) continue;
		if (!url.startsWith('/')) continue; // relative links are not used on this site
		if (!exists(url)) broken.push(`${path.relative(dist, file)} -> ${url}`);
	}
}

const unique = [...new Set(broken)];
if (unique.length) {
	console.error(`${unique.length} broken link(s):\n${unique.join('\n')}`);
	process.exit(1);
}
console.log(`Checked ${files.length} pages: no broken internal links.`);
