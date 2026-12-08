// One-time setup: creates the first admin and copies the current catalogue into MongoDB.
// Safe to run again — existing products, categories, posts and settings are never overwritten.
// Usage (from server/): npm run seed
import 'dotenv/config';
import fs from 'node:fs';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Category, Post, Product, Setting, User } from './models/index.js';
import { readMinutes } from './util.js';

const data = JSON.parse(fs.readFileSync(new URL('../seed-data.json', import.meta.url), 'utf8'));
await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });

// 1. Admin user
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  const email = ADMIN_EMAIL.toLowerCase();
  if (await User.exists({ email })) console.log(`Admin ${email} already exists — left unchanged.`);
  else {
    await User.create({ name: 'PADIPS Admin', email, role: 'admin', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) });
    console.log(`Created admin ${email} (password is in server/.env).`);
  }
}

// 2. Categories
let n = 0;
for (const [i, c] of data.categories.entries()) {
  const res = await Category.updateOne({ slug: c.slug }, { $setOnInsert: { slug: c.slug, name: c.name, short: c.short, title: c.title, intro: c.intro, image: c.image, heroImage: c.heroImage, order: i } }, { upsert: true });
  n += res.upsertedCount;
}
console.log(`Categories: ${n} added, ${data.categories.length - n} already present.`);

// 3. Products
n = 0;
for (const p of data.products) {
  const { id, ...rest } = p; // eslint-disable-line no-unused-vars
  const res = await Product.updateOne({ slug: p.slug }, { $setOnInsert: { ...rest, badge: p.badge || '', published: true } }, { upsert: true });
  n += res.upsertedCount;
}
console.log(`Products: ${n} added, ${data.products.length - n} already present.`);

// 4. Sample blog posts (published, clearly marked as samples to replace)
n = 0;
for (const [i, p] of data.posts.entries()) {
  const content = `> _Sample article — edit or replace this text in the admin panel._\n\n${p.excerpt}\n\n## Why it matters\n\nWrite the full article here. You can add headings, lists, links and images from the editor.`;
  const res = await Post.updateOne(
    { slug: p.slug },
    { $setOnInsert: { title: p.title, slug: p.slug, excerpt: p.excerpt, content, coverImage: p.image, coverAlt: p.title, category: p.category, tags: [p.category], status: 'published', publishedAt: new Date(Date.now() - i * 86400000), readMinutes: readMinutes(content), seo: { title: p.title, description: p.excerpt } } },
    { upsert: true },
  );
  n += res.upsertedCount;
}
console.log(`Blog posts: ${n} added.`);

// 5. Site settings
const s = data.site;
const res = await Setting.updateOne(
  { key: 'site' },
  { $setOnInsert: { key: 'site', announcement: s.announcement, tagline: s.tagline, phone: s.phone, email: s.email, whatsapp: s.whatsapp, address: s.address, social: s.social, showDemoNotice: s.showDemoNotice, freeShippingThreshold: s.freeShippingThreshold, flatShipping: s.flatShipping, heroTitle: 'Write your story,', heroAccent: 'choose a greener future.', heroCopy: 'Thoughtfully designed stationery and everyday essentials, made with recycled paper and Areca palm — for homes, schools and offices.' } },
  { upsert: true },
);
console.log(res.upsertedCount ? 'Site settings created.' : 'Site settings already present.');

await mongoose.disconnect();
