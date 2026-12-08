import { Router } from 'express';
import { Post } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { ah, pick, readMinutes, toList, uniqueSlug } from '../util.js';

const r = Router();
const FIELDS = ['title', 'excerpt', 'content', 'coverImage', 'coverAlt', 'category', 'author', 'status'];

function shape(body) {
  const data = pick(body, FIELDS);
  if (body.tags !== undefined) data.tags = toList(body.tags);
  if (body.seo) {
    data.seo = {
      title: String(body.seo.title || '').slice(0, 120),
      description: String(body.seo.description || '').slice(0, 320),
      keywords: toList(body.seo.keywords),
      ogImage: body.seo.ogImage || '',
      canonical: body.seo.canonical || '',
      noindex: !!body.seo.noindex,
    };
  }
  if (body.publishedAt) data.publishedAt = new Date(body.publishedAt);
  if (data.content !== undefined) data.readMinutes = readMinutes(data.content);
  return data;
}

/* ---------- Public ---------- */
r.get('/', ah(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const q = { status: 'published', publishedAt: { $lte: new Date() } };
  if (req.query.category) q.category = req.query.category;
  if (req.query.tag) q.tags = req.query.tag;
  const [items, total] = await Promise.all([
    Post.find(q).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).select('-content').lean(),
    Post.countDocuments(q),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}));

r.get('/slug/:slug', ah(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: 'published', publishedAt: { $lte: new Date() } }).lean();
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const related = await Post.find({ _id: { $ne: post._id }, status: 'published', publishedAt: { $lte: new Date() }, ...(post.category ? { category: post.category } : {}) })
    .sort({ publishedAt: -1 }).limit(3).select('title slug excerpt coverImage coverAlt publishedAt readMinutes category').lean();
  res.json({ post, related });
}));

/* ---------- Admin ---------- */
r.get('/admin/all', requireAdmin, ah(async (req, res) => {
  const q = {};
  if (req.query.status) q.status = req.query.status;
  if (req.query.search) q.title = { $regex: String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  res.json({ items: await Post.find(q).sort({ updatedAt: -1 }).select('-content').lean() });
}));

r.get('/admin/:id', requireAdmin, ah(async (req, res) => {
  const post = await Post.findById(req.params.id).lean();
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  res.json({ post });
}));

r.post('/', requireAdmin, ah(async (req, res) => {
  const data = shape(req.body || {});
  if (!data.title) return res.status(400).json({ error: 'Title is required.' });
  data.slug = await uniqueSlug(Post, req.body.slug || data.title);
  if (data.status === 'published' && !data.publishedAt) data.publishedAt = new Date();
  res.status(201).json({ post: await Post.create(data) });
}));

r.put('/:id', requireAdmin, ah(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const data = shape(req.body || {});
  if (req.body.slug !== undefined && req.body.slug !== post.slug) data.slug = await uniqueSlug(Post, req.body.slug || data.title || post.title, post._id);
  if (data.status === 'published' && !post.publishedAt && !data.publishedAt) data.publishedAt = new Date();
  post.set(data);
  await post.save();
  res.json({ post });
}));

r.delete('/:id', requireAdmin, ah(async (req, res) => {
  await Post.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

export default r;
