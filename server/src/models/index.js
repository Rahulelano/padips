import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const opts = { timestamps: true };

/* ---------- Users (customers + admins) ---------- */
const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    active: { type: Boolean, default: true },
    lastLoginAt: Date,
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  opts,
);
UserSchema.methods.toPublic = function toPublic() {
  return { id: this._id, name: this.name, email: this.email, phone: this.phone, role: this.role, active: this.active, createdAt: this.createdAt, lastLoginAt: this.lastLoginAt };
};

/* ---------- Blog posts ---------- */
const SeoSchema = new Schema(
  {
    title: { type: String, default: '', maxlength: 120 },
    description: { type: String, default: '', maxlength: 320 },
    keywords: { type: [String], default: [] },
    ogImage: { type: String, default: '' },
    canonical: { type: String, default: '' },
    noindex: { type: Boolean, default: false },
  },
  { _id: false },
);

const PostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, default: '', maxlength: 400 },
    content: { type: String, default: '' }, // Markdown
    coverImage: { type: String, default: '' },
    coverAlt: { type: String, default: '' },
    category: { type: String, default: '', trim: true },
    tags: { type: [String], default: [] },
    author: { type: String, default: 'PADIPS' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: Date,
    readMinutes: { type: Number, default: 1 },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  opts,
);
PostSchema.index({ status: 1, publishedAt: -1 });

/* ---------- Catalogue ---------- */
const CategorySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    short: { type: String, default: '' },
    title: { type: String, default: '' },
    intro: { type: String, default: '' },
    image: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    order: { type: Number, default: 0 },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  opts,
);

const ProductSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    type: { type: String, default: '' },
    tagline: { type: String, default: '' },
    price: { type: Number, default: 0, min: 0 },
    salePrice: { type: Number, min: 0 },
    quote: { type: Boolean, default: false },
    badge: { type: String, enum: ['', 'Bestseller', 'New Arrival', 'Gift Set'], default: '' },
    images: { type: [String], default: [] },
    short: { type: String, default: '' },
    description: { type: [String], default: [] },
    materials: { type: [String], default: [] },
    specs: { type: Map, of: String, default: {} },
    features: { type: [String], default: [] },
    options: { type: [{ name: String, values: [String] }], default: [] },
    inStock: { type: Boolean, default: true },
    published: { type: Boolean, default: true },
    popularity: { type: Number, default: 50 },
    addedOn: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  opts,
);

/* ---------- Site settings (single document) ---------- */
const SettingSchema = new Schema(
  {
    key: { type: String, default: 'site', unique: true },
    announcement: String,
    tagline: String,
    phone: String,
    email: String,
    whatsapp: String,
    address: [String],
    social: { instagram: String, facebook: String, linkedin: String, youtube: String },
    heroTitle: String,
    heroAccent: String,
    heroCopy: String,
    showDemoNotice: Boolean,
    freeShippingThreshold: Number,
    flatShipping: Number,
    defaultSeoTitle: String,
    defaultSeoDescription: String,
    agentEnabled: Boolean,
    agentName: String,
    agentGreeting: String,
    agentKnowledge: String, // extra facts/FAQ the voice assistant may use
  },
  opts,
);

/* ---------- Enquiries (contact form + corporate quote form) ---------- */
const EnquirySchema = new Schema(
  {
    kind: { type: String, enum: ['contact', 'quote', 'agent'], required: true },
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, maxlength: 160 },
    phone: { type: String, maxlength: 40 },
    organisation: String,
    topic: String,
    fields: { type: Map, of: String, default: {} },
    message: { type: String, maxlength: 5000 },
    status: { type: String, enum: ['new', 'in-progress', 'closed'], default: 'new' },
    note: { type: String, default: '' },
  },
  opts,
);

/* ---------- Media library ---------- */
const MediaSchema = new Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
    originalName: String,
    mime: String,
    size: Number,
    alt: { type: String, default: '' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  opts,
);

/* ---------- Voice assistant conversations ----------
 * messages[] holds the exact Claude API turns (including thinking / tool blocks) and is only ever
 * appended to; `system` is frozen when the chat starts. Both keep the conversation valid for the API
 * and the prompt cache warm. `transcript` is a clean text copy for the admin panel. */
const ChatSessionSchema = new Schema(
  {
    key: { type: String, required: true, select: false }, // secret the browser must send to continue the chat
    system: { type: String, required: true },
    messages: { type: [Schema.Types.Mixed], default: [] },
    transcript: { type: [{ role: String, text: String, at: Date, _id: false }], default: [] },
    lang: { type: String, default: 'en-IN' },
    page: String,
    ip: String,
    userAgent: String,
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    leadId: { type: Schema.Types.ObjectId, ref: 'Enquiry' },
    turns: { type: Number, default: 0 },
    inputTokens: { type: Number, default: 0 },
    outputTokens: { type: Number, default: 0 },
  },
  { ...opts, minimize: false },
);
ChatSessionSchema.index({ updatedAt: -1 });

export const User = model('User', UserSchema);
export const ChatSession = model('ChatSession', ChatSessionSchema);
export const Post = model('Post', PostSchema);
export const Category = model('Category', CategorySchema);
export const Product = model('Product', ProductSchema);
export const Setting = model('Setting', SettingSchema);
export const Enquiry = model('Enquiry', EnquirySchema);
export const Media = model('Media', MediaSchema);
