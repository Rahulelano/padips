import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { Category, Enquiry, Media, Post, Product, Setting, User } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { ah, pick } from '../util.js';
import { enquiryEmails, sendMail, testEmail, verifyMail, mailEnabled } from '../mailer.js';

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/* ===== Media uploads (images only) ===== */
const MIME_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const sub = new Date().toISOString().slice(0, 7); // uploads/2026-12/
      const dir = path.join(UPLOAD_DIR, sub);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'image';
      cb(null, `${base}-${crypto.randomBytes(4).toString('hex')}${MIME_EXT[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => (MIME_EXT[file.mimetype] ? cb(null, true) : cb(new Error('Only JPG, PNG, WebP, GIF or AVIF images are allowed.'))),
});

export const media = Router();
media.get('/', requireAdmin, ah(async (_req, res) => {
  res.json({ items: await Media.find().sort({ createdAt: -1 }).limit(500).lean() });
}));
media.post('/', requireAdmin, upload.array('files', 20), ah(async (req, res) => {
  const docs = await Media.insertMany(
    (req.files || []).map((f) => ({
      url: `/uploads/${path.relative(UPLOAD_DIR, f.path).split(path.sep).join('/')}`,
      filename: path.relative(UPLOAD_DIR, f.path).split(path.sep).join('/'),
      originalName: f.originalname,
      mime: f.mimetype,
      size: f.size,
      uploadedBy: req.user._id,
    })),
  );
  res.status(201).json({ items: docs });
}));
media.patch('/:id', requireAdmin, ah(async (req, res) => {
  res.json({ item: await Media.findByIdAndUpdate(req.params.id, { alt: String(req.body?.alt || '') }, { new: true }) });
}));
media.delete('/:id', requireAdmin, ah(async (req, res) => {
  const m = await Media.findById(req.params.id);
  if (m) {
    const file = path.resolve(UPLOAD_DIR, m.filename);
    if (file.startsWith(UPLOAD_DIR)) fs.rm(file, { force: true }, () => {});
    await m.deleteOne();
  }
  res.json({ ok: true });
}));

/* ===== Site settings ===== */
const SETTING_FIELDS = ['announcement', 'tagline', 'phone', 'email', 'whatsapp', 'address', 'social', 'heroTitle', 'heroAccent', 'heroCopy', 'showDemoNotice', 'freeShippingThreshold', 'flatShipping', 'defaultSeoTitle', 'defaultSeoDescription', 'agentEnabled', 'agentName', 'agentGreeting', 'agentKnowledge'];
export const settings = Router();
settings.get('/', ah(async (req, res) => {
  const s = await Setting.findOne({ key: 'site' }).lean();
  const isAdmin = req.user?.role === 'admin';
  const out = s ? pick(s, SETTING_FIELDS) : {};
  if (!isAdmin) delete out.agentKnowledge; // internal notes for the assistant stay private
  res.set('Cache-Control', isAdmin ? 'no-store' : 'public, max-age=60');
  res.json({ settings: out });
}));
settings.get('/email', requireAdmin, ah(async (_req, res) => {
  res.json({ enabled: mailEnabled, ...(await verifyMail()) });
}));
settings.post('/test-email', requireAdmin, ah(async (req, res) => {
  const check = await verifyMail();
  if (!check.ok) return res.status(400).json({ error: check.error });
  const sent = await sendMail(testEmail(req.body?.to || req.user.email));
  if (!sent) return res.status(500).json({ error: 'Sending failed — check the server log.' });
  res.json({ ok: true });
}));
settings.put('/', requireAdmin, ah(async (req, res) => {
  const data = pick(req.body || {}, SETTING_FIELDS);
  if (typeof data.address === 'string') data.address = data.address.split('\n').map((l) => l.trim()).filter(Boolean);
  const s = await Setting.findOneAndUpdate({ key: 'site' }, { $set: data }, { new: true, upsert: true }).lean();
  res.json({ settings: pick(s, SETTING_FIELDS) });
}));

/* ===== Enquiries ===== */
/** Admin notification + customer auto-reply for a new enquiry (never blocks the response). */
export function notifyEnquiry(doc) {
  const { admin, customer } = enquiryEmails(doc);
  sendMail(admin);
  if (customer) sendMail(customer);
}

export const enquiries = Router();
const enquiryLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many messages. Please try again later.' } });
enquiries.post('/', enquiryLimiter, ah(async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot field — bots fill it, people don't
  if (!['contact', 'quote'].includes(b.kind)) return res.status(400).json({ error: 'Unknown enquiry type.' });
  if (!String(b.name || '').trim()) return res.status(400).json({ error: 'Name is required.' });
  if (!String(b.email || '').trim() && !String(b.phone || '').trim()) return res.status(400).json({ error: 'Email or phone is required.' });
  const fields = Object.fromEntries(Object.entries(b.fields || {}).slice(0, 20).map(([k, v]) => [String(k).slice(0, 60), String(v ?? '').slice(0, 500)]));
  const doc = await Enquiry.create({ kind: b.kind, name: String(b.name).slice(0, 120), email: String(b.email || '').slice(0, 160), phone: String(b.phone || '').slice(0, 40), organisation: String(b.organisation || '').slice(0, 160), topic: String(b.topic || '').slice(0, 120), message: String(b.message || '').slice(0, 5000), fields });
  notifyEnquiry(doc);
  res.status(201).json({ ok: true });
}));
enquiries.get('/', requireAdmin, ah(async (req, res) => {
  const q = {};
  if (req.query.status) q.status = req.query.status;
  if (req.query.kind) q.kind = req.query.kind;
  res.json({ items: await Enquiry.find(q).sort({ createdAt: -1 }).limit(500).lean() });
}));
enquiries.patch('/:id', requireAdmin, ah(async (req, res) => {
  res.json({ item: await Enquiry.findByIdAndUpdate(req.params.id, pick(req.body || {}, ['status', 'note']), { new: true, runValidators: true }) });
}));
enquiries.delete('/:id', requireAdmin, ah(async (req, res) => {
  await Enquiry.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

/* ===== Users (admin) ===== */
export const users = Router();
users.get('/', requireAdmin, ah(async (_req, res) => {
  res.json({ items: (await User.find().sort({ createdAt: -1 })).map((u) => u.toPublic()) });
}));
users.patch('/:id', requireAdmin, ah(async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ error: 'User not found.' });
  const isSelf = String(u._id) === String(req.user._id);
  if (isSelf && (req.body.role === 'user' || req.body.active === false)) return res.status(400).json({ error: 'You cannot remove your own admin access.' });
  if (req.body.role && ['user', 'admin'].includes(req.body.role)) u.role = req.body.role;
  if (req.body.active !== undefined) u.active = !!req.body.active;
  if (req.body.name !== undefined) u.name = String(req.body.name).trim() || u.name;
  await u.save();
  res.json({ user: u.toPublic() });
}));
users.delete('/:id', requireAdmin, ah(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ error: 'You cannot delete your own account.' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

/* ===== Dashboard stats ===== */
export const stats = Router();
stats.get('/', requireAdmin, ah(async (_req, res) => {
  const [posts, published, productsN, categoriesN, usersN, enquiriesNew, mediaN, recentEnquiries] = await Promise.all([
    Post.countDocuments(), Post.countDocuments({ status: 'published' }), Product.countDocuments(), Category.countDocuments(),
    User.countDocuments(), Enquiry.countDocuments({ status: 'new' }), Media.countDocuments(),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  res.json({ posts, published, products: productsN, categories: categoriesN, users: usersN, enquiriesNew, media: mediaN, recentEnquiries });
}));

/* ===== sitemap.xml (products, categories, published posts) ===== */
export const sitemap = Router();
sitemap.get('/', ah(async (_req, res) => {
  const base = (process.env.SITE_URL || '').replace(/\/$/, '');
  const [cats, prods, posts] = await Promise.all([
    Category.find().select('slug updatedAt').lean(),
    Product.find({ published: true }).select('slug updatedAt').lean(),
    Post.find({ status: 'published', publishedAt: { $lte: new Date() }, 'seo.noindex': { $ne: true } }).select('slug updatedAt').lean(),
  ]);
  const staticPaths = ['/', '/shop', '/about', '/sustainability', '/corporate-solutions', '/contact', '/blog', '/faq', '/shipping-policy', '/return-policy', '/privacy-policy', '/terms'];
  const urls = [
    ...staticPaths.map((p) => ({ loc: p })),
    ...cats.map((c) => ({ loc: `/collections/${c.slug}`, lastmod: c.updatedAt })),
    ...prods.map((p) => ({ loc: `/product/${p.slug}`, lastmod: p.updatedAt })),
    ...posts.map((p) => ({ loc: `/blog/${p.slug}`, lastmod: p.updatedAt })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${base}${u.loc}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  res.type('application/xml').send(xml);
}));
