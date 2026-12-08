import { Router } from 'express';
import { Category, Product } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { ah, pick, toList, uniqueSlug } from '../util.js';

/** Converts a stored product to the shape the React store expects. */
export const toClientProduct = (p) => ({
  id: String(p._id),
  slug: p.slug,
  name: p.name,
  category: p.category,
  type: p.type,
  tagline: p.tagline,
  price: p.price,
  ...(p.salePrice ? { salePrice: p.salePrice } : {}),
  ...(p.quote ? { quote: true } : {}),
  ...(p.badge ? { badge: p.badge } : {}),
  images: p.images,
  short: p.short,
  description: p.description,
  materials: p.materials,
  specs: p.specs instanceof Map ? Object.fromEntries(p.specs) : p.specs || {},
  features: p.features,
  options: p.options?.map((o) => ({ name: o.name, values: o.values })) ?? [],
  inStock: p.inStock,
  published: p.published,
  popularity: p.popularity,
  addedOn: p.addedOn,
  seo: p.seo,
});

export const toClientCategory = (c) => ({
  id: String(c._id), slug: c.slug, name: c.name, short: c.short, title: c.title || c.name, intro: c.intro,
  image: c.image, heroImage: c.heroImage || c.image, path: `/collections/${c.slug}`, order: c.order, seo: c.seo,
});

const seoOf = (s = {}) => ({ title: s.title || '', description: s.description || '', keywords: toList(s.keywords), ogImage: s.ogImage || '', canonical: s.canonical || '', noindex: !!s.noindex });
const lines = (v) => (Array.isArray(v) ? v : String(v ?? '').split('\n')).map((s) => String(s).trim()).filter(Boolean);

function shapeProduct(b) {
  const d = pick(b, ['name', 'category', 'type', 'tagline', 'short', 'badge', 'addedOn']);
  ['price', 'popularity'].forEach((k) => { if (b[k] !== undefined) d[k] = Number(b[k]) || 0; });
  if (b.salePrice !== undefined) d.salePrice = b.salePrice === '' || b.salePrice === null ? undefined : Number(b.salePrice);
  ['quote', 'inStock', 'published'].forEach((k) => { if (b[k] !== undefined) d[k] = !!b[k]; });
  ['images', 'description', 'materials', 'features'].forEach((k) => { if (b[k] !== undefined) d[k] = lines(b[k]); });
  if (b.specs !== undefined) d.specs = Object.fromEntries(Object.entries(b.specs || {}).filter(([k, v]) => k.trim() && String(v).trim()).map(([k, v]) => [k.trim(), String(v).trim()]));
  if (b.options !== undefined) d.options = (b.options || []).filter((o) => o?.name?.trim()).map((o) => ({ name: o.name.trim(), values: toList(o.values) }));
  if (b.seo) d.seo = seoOf(b.seo);
  return d;
}

/* ===== Public catalogue (one call for the whole store) ===== */
export const publicCatalog = Router();
publicCatalog.get('/', ah(async (_req, res) => {
  const [cats, prods] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Product.find({ published: true }).sort({ popularity: -1 }).lean(),
  ]);
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ categories: cats.map(toClientCategory), products: prods.map(toClientProduct) });
}));

/* ===== Products (admin) ===== */
export const products = Router();
products.get('/', requireAdmin, ah(async (_req, res) => {
  res.json({ items: (await Product.find().sort({ updatedAt: -1 }).lean()).map(toClientProduct) });
}));
products.get('/:id', requireAdmin, ah(async (req, res) => {
  const p = await Product.findById(req.params.id).lean();
  if (!p) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product: toClientProduct(p) });
}));
products.post('/', requireAdmin, ah(async (req, res) => {
  const d = shapeProduct(req.body || {});
  if (!d.name || !d.category) return res.status(400).json({ error: 'Name and category are required.' });
  d.slug = await uniqueSlug(Product, req.body.slug || d.name);
  res.status(201).json({ product: toClientProduct(await Product.create(d)) });
}));
products.put('/:id', requireAdmin, ah(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found.' });
  const d = shapeProduct(req.body || {});
  if (req.body.slug !== undefined && req.body.slug !== p.slug) d.slug = await uniqueSlug(Product, req.body.slug || p.name, p._id);
  p.set(d);
  if (req.body.salePrice === '' || req.body.salePrice === null) p.salePrice = undefined;
  await p.save();
  res.json({ product: toClientProduct(p) });
}));
products.delete('/:id', requireAdmin, ah(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

/* ===== Categories (admin) ===== */
export const categories = Router();
const shapeCat = (b) => {
  const d = pick(b, ['name', 'short', 'title', 'intro', 'image', 'heroImage']);
  if (b.order !== undefined) d.order = Number(b.order) || 0;
  if (b.seo) d.seo = seoOf(b.seo);
  return d;
};
categories.get('/', requireAdmin, ah(async (_req, res) => {
  const cats = await Category.find().sort({ order: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  const byCat = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  res.json({ items: cats.map((c) => ({ ...toClientCategory(c), productCount: byCat[c.slug] || 0 })) });
}));
categories.post('/', requireAdmin, ah(async (req, res) => {
  const d = shapeCat(req.body || {});
  if (!d.name) return res.status(400).json({ error: 'Name is required.' });
  d.slug = await uniqueSlug(Category, req.body.slug || d.name);
  res.status(201).json({ category: toClientCategory(await Category.create(d)) });
}));
categories.put('/:id', requireAdmin, ah(async (req, res) => {
  const c = await Category.findById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Category not found.' });
  c.set(shapeCat(req.body || {})); // slug is kept stable so product links and URLs never break
  await c.save();
  res.json({ category: toClientCategory(c) });
}));
categories.delete('/:id', requireAdmin, ah(async (req, res) => {
  const c = await Category.findById(req.params.id);
  if (!c) return res.json({ ok: true });
  const used = await Product.countDocuments({ category: c.slug });
  if (used) return res.status(400).json({ error: `Move or delete the ${used} product(s) in this category first.` });
  await c.deleteOne();
  res.json({ ok: true });
}));
