// Writes a 320px-wide copy (`name-320.webp`) of every app screenshot under public/images/projects,
// so small screens and the 4-up galleries download ~15 KB instead of ~70 KB. Runs before the build
// (`prebuild`); the copies are generated, so they are not committed. src/middleware.ts adds the srcset.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve('public/images/projects');
const files = [];
(function walk(dir) {
	if (!fs.existsSync(dir)) return;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) walk(full);
		else if (/[\\/]screens[\\/].*\.(webp|jpg|jpeg|png)$/i.test(full) && !/-320\.webp$/.test(full)) files.push(full);
	}
})(root);

let made = 0;
for (const file of files) {
	const out = file.replace(/\.[a-z]+$/i, '-320.webp');
	if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) continue;
	await sharp(file).resize({ width: 320, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
	made++;
}
console.log(`Small screenshots: ${files.length} found, ${made} written.`);
