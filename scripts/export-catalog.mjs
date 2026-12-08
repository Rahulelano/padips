// Exports the current hard-coded catalogue (src/data/*.ts) to server/seed-data.json
// so the API can seed MongoDB with exactly what the site shows today.
// Usage: node scripts/export-catalog.mjs
import { build } from 'esbuild';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const tmp = mkdtempSync(join(tmpdir(), 'padips-export-'));
const entry = join(tmp, 'entry.ts');
writeFileSync(
  entry,
  `export { PRODUCTS, CATEGORIES } from ${JSON.stringify(join(root, 'src/data/products.ts'))};
   export { POSTS } from ${JSON.stringify(join(root, 'src/data/content.ts'))};
   export { SITE } from ${JSON.stringify(join(root, 'src/data/site.ts'))};`,
);
const out = join(tmp, 'out.mjs');
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const mod = await import(pathToFileURL(out).href);
const data = { products: mod.PRODUCTS, categories: mod.CATEGORIES, posts: mod.POSTS, site: mod.SITE };
writeFileSync(join(root, 'server/seed-data.json'), JSON.stringify(data, null, 2));
rmSync(tmp, { recursive: true, force: true });
console.log(`Exported ${data.products.length} products, ${data.categories.length} categories, ${data.posts.length} posts → server/seed-data.json`);
