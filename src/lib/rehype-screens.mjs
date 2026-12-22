import fs from 'node:fs';

// Turns a run of consecutive screenshots (a paragraph made only of images) into a horizontal strip,
// and adds the dark-theme variant of each `/screens/...` image when `/screens/dark/...` exists in public/.
const isImg = (node) => node.type === 'element' && node.tagName === 'img';
const isBlank = (node) => node.type === 'text' && node.value.trim() === '';

export default function rehypeScreens() {
	return (tree) => {
		const walk = (node) => {
			if (!node.children) return;
			for (const child of node.children) walk(child);
			if (node.type !== 'element' || node.tagName !== 'p') return;
			const imgs = node.children.filter(isImg);
			if (imgs.length === 0 || !node.children.every((c) => isImg(c) || isBlank(c))) return;
			if (!imgs.every((img) => String(img.properties?.src ?? '').includes('/screens/'))) return;
			node.properties = { ...node.properties, className: ['screens'] };
			node.children = imgs.flatMap((img) => {
				const src = String(img.properties.src);
				const dark = src.replace('/screens/', '/screens/dark/');
				img.properties = { ...img.properties, loading: 'lazy' };
				if (!fs.existsSync(`public${dark}`)) return [img];
				img.properties.className = ['screen--light'];
				const darkImg = { ...img, properties: { ...img.properties, src: dark, className: ['screen--dark'] } };
				return [img, darkImg];
			});
		};
		walk(tree);
	};
}
