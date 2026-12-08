import { img, type ImgKey } from './images';

/**
 * PRODUCT CATALOGUE
 * ------------------------------------------------------------------
 * ⚠ DEMO DATA: all prices, sale prices and specifications below are
 * placeholders for layout purposes only. Replace with confirmed values
 * from Dine Areca Pvt Ltd before launch. No reviews, ratings or
 * certifications are published.
 */

export type CategorySlug =
  | 'notebooks-journals'
  | 'planners-calendars'
  | 'pens-pencils'
  | 'copier-paper'
  | 'stationery-kits'
  | 'eco-accessories'
  | 'corporate-gift-sets';

export interface ProductOption {
  name: string;
  values: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  type: string;
  tagline: string;
  /** Retail price in INR. Ignored when `quote` is true. */
  price: number;
  /** B2B / bulk item sold on quotation only — no online price or cart. */
  quote?: boolean;
  /** Optional sale price (configurable). Leave undefined for no sale. */
  salePrice?: number;
  badge?: 'Bestseller' | 'New Arrival' | 'Gift Set';
  images: string[];
  short: string;
  description: string[];
  materials: string[];
  specs: Record<string, string>;
  features: string[];
  options?: ProductOption[];
  inStock: boolean;
  popularity: number;
  addedOn: string;
}

const g = (...keys: ImgKey[]) => keys.map((k) => img(k, 1400));

export const PRODUCTS: Product[] = [
  {
    id: 'p01',
    slug: 'monthly-planner',
    name: 'Monthly Planner',
    category: 'planners-calendars',
    type: 'Planner',
    tagline: 'See the whole month at a glance.',
    price: 549,
    salePrice: 469,
    badge: 'Bestseller',
    images: g('ecoPlanner', 'notebookGlasses', 'deskNotebook', 'paperTexture'),
    short: 'An undated monthly planner for big-picture planning, goals and reflections.',
    description: [
      'The PADIPS Monthly Planner gives every month its own calm, open spread — space to map deadlines, birthdays, intentions and the small wins worth remembering.',
      'Undated pages let you begin whenever you are ready, so not a single sheet goes to waste.',
    ],
    materials: ['Paper stock to be confirmed by PADIPS', 'Natural-tone cover'],
    specs: { Format: 'Undated monthly layout', Size: 'To be confirmed', Binding: 'To be confirmed', Pages: 'To be confirmed' },
    features: ['Undated — start any month', 'Monthly overview spreads', 'Goal and reflection pages', 'Lay-flat friendly layout'],
    options: [{ name: 'Cover', values: ['Natural Kraft', 'Forest Green'] }],
    inStock: true,
    popularity: 98,
    addedOn: '2025-08-10',
  },
  {
    id: 'p02',
    slug: 'weekly-planner',
    name: 'Weekly Planner',
    category: 'planners-calendars',
    type: 'Planner',
    tagline: 'A gentle rhythm for every week.',
    price: 599,
    badge: 'Bestseller',
    images: g('journalWriting', 'laptopJournal', 'notebookPen', 'minimalDesk'),
    short: 'Week-on-two-pages planning for priorities, to-dos and notes.',
    description: [
      'Designed for the way real weeks unfold, the Weekly Planner balances structure with breathing room — daily columns, a priorities box and a notes margin for everything in between.',
      'A thoughtful companion for students, professionals and anyone building a more intentional routine.',
    ],
    materials: ['Paper stock to be confirmed by PADIPS', 'Natural-tone cover'],
    specs: { Format: 'Undated weekly layout', Size: 'To be confirmed', Binding: 'To be confirmed', Pages: 'To be confirmed' },
    features: ['Week-on-two-pages layout', 'Top priorities section', 'Notes margin each week', 'Undated for flexible use'],
    options: [{ name: 'Cover', values: ['Natural Kraft', 'Terracotta'] }],
    inStock: true,
    popularity: 95,
    addedOn: '2025-07-02',
  },
  {
    id: 'p03',
    slug: 'premium-notepad',
    name: 'Premium Notepad',
    category: 'notebooks-journals',
    type: 'Notepad',
    tagline: 'For lists, sketches and sudden ideas.',
    price: 249,
    images: g('spiralNotebook', 'paperStack', 'minimalPen', 'paperTexture'),
    short: 'A clean, everyday notepad for quick notes at your desk or on the go.',
    description: [
      'Simple, tactile and endlessly useful — the Premium Notepad is the one you will reach for every day, whether it is a shopping list, a meeting note or the first sketch of a big idea.',
    ],
    materials: ['Paper stock to be confirmed by PADIPS'],
    specs: { Ruling: 'To be confirmed', Size: 'To be confirmed', Sheets: 'To be confirmed' },
    features: ['Smooth writing surface', 'Easy everyday format', 'Desk and bag friendly'],
    options: [{ name: 'Ruling', values: ['Ruled', 'Plain', 'Dotted'] }],
    inStock: true,
    popularity: 80,
    addedOn: '2025-05-18',
  },
  {
    id: 'p04',
    slug: 'sustainable-a5-journal',
    name: 'Sustainable A5 Journal',
    category: 'notebooks-journals',
    type: 'Journal',
    tagline: 'Write your story, naturally.',
    price: 449,
    salePrice: 399,
    badge: 'New Arrival',
    images: g('journalLeaves', 'notebookPen', 'fountainPen', 'deskWriting'),
    short: 'An A5 journal crafted with recycled paper, made for everyday writing.',
    description: [
      'Our Sustainable A5 Journal is crafted with recycled paper and finished with a natural cover — a quietly beautiful place for journaling, notes and plans.',
      'The versatile A5 size slips easily into a tote or laptop bag, so your thoughts can travel with you.',
    ],
    materials: ['Recycled paper', 'Natural-tone cover'],
    specs: { Size: 'A5', Ruling: 'To be confirmed', Binding: 'To be confirmed', Pages: 'To be confirmed' },
    features: ['Crafted with recycled paper', 'Portable A5 format', 'Ideal for journaling and notes', 'Thoughtful gift choice'],
    options: [{ name: 'Ruling', values: ['Ruled', 'Plain'] }],
    inStock: true,
    popularity: 92,
    addedOn: '2026-09-20',
  },
  {
    id: 'p05',
    slug: 'habit-tracker',
    name: 'Habit Tracker',
    category: 'planners-calendars',
    type: 'Planner',
    tagline: 'Small habits. Meaningful change.',
    price: 299,
    badge: 'New Arrival',
    images: g('checklist', 'clipboard', 'ecoPlanner', 'paperTexture'),
    short: 'Track daily habits, moods and goals with a simple visual system.',
    description: [
      'The PADIPS Habit Tracker turns intentions into routines. Mark each day, watch your streaks grow and reflect on what works for you.',
    ],
    materials: ['Paper stock to be confirmed by PADIPS'],
    specs: { Format: 'Undated habit grids', Size: 'To be confirmed', Pages: 'To be confirmed' },
    features: ['Daily habit grids', 'Monthly reflection prompts', 'Undated — start any time'],
    inStock: true,
    popularity: 76,
    addedOn: '2026-10-05',
  },
  {
    id: 'p06',
    slug: 'newspaper-hb-pencils',
    name: 'Newspaper HB Pencils',
    category: 'pens-pencils',
    type: 'Pencil',
    tagline: 'Yesterday’s news, today’s ideas.',
    price: 149,
    badge: 'Bestseller',
    images: g('stationeryMix', 'pastelPencils', 'deskTop', 'paperStack'),
    short: 'HB graphite pencils made using rolled recycled newspaper in place of wood.',
    description: [
      'Each Newspaper HB Pencil is made using tightly rolled recycled newspaper wrapped around an HB graphite core — a clever, everyday swap for conventional wooden pencils.',
      'Great for writing, sketching and school, with a story worth sharing.',
    ],
    materials: ['Recycled newspaper', 'HB graphite core'],
    specs: { Grade: 'HB', 'Pack size': 'To be confirmed' },
    features: ['Made with recycled newspaper', 'Smooth HB graphite', 'Sharpens like a regular pencil', 'Great for school and office'],
    inStock: true,
    popularity: 90,
    addedOn: '2025-04-12',
  },
  {
    id: 'p07',
    slug: 'eco-colour-pencils',
    name: 'Eco Colour Pencils',
    category: 'pens-pencils',
    type: 'Pencil',
    tagline: 'Colour, made more thoughtfully.',
    price: 249,
    salePrice: 219,
    images: g('colourPencils', 'pastelPencils', 'stationeryFlat', 'paperTexture'),
    short: 'Colour pencils made using recycled newspaper — bright shades for every creative moment.',
    description: [
      'Eco Colour Pencils use recycled newspaper as the outer body, wrapped around vibrant colour cores. Perfect for young artists, journaling and colouring.',
    ],
    materials: ['Recycled newspaper', 'Colour cores'],
    specs: { 'Pack size': 'To be confirmed', Shades: 'To be confirmed' },
    features: ['Made with recycled newspaper', 'Vibrant everyday shades', 'Ideal for kids and creatives'],
    inStock: true,
    popularity: 85,
    addedOn: '2025-06-01',
  },
  {
    id: 'p08',
    slug: 'kraft-paper-pen',
    name: 'Kraft Paper Pen',
    category: 'pens-pencils',
    type: 'Pen',
    tagline: 'The everyday pen, reimagined.',
    price: 99,
    images: g('minimalPen', 'penTeal', 'notebookPen', 'paperTexture'),
    short: 'A smooth-writing pen with a kraft paper barrel — a lighter alternative to all-plastic bodies.',
    description: [
      'The Kraft Paper Pen pairs a reliable refill with a barrel made from kraft paper, reducing the plastic used in an object most of us use every single day.',
    ],
    materials: ['Kraft paper barrel', 'Ink refill'],
    specs: { 'Ink colour': 'To be confirmed', 'Pack size': 'To be confirmed' },
    features: ['Kraft paper barrel', 'Smooth everyday writing', 'Lightweight and portable'],
    options: [{ name: 'Ink', values: ['Blue', 'Black'] }],
    inStock: true,
    popularity: 70,
    addedOn: '2025-03-15',
  },
  {
    id: 'p09',
    slug: 'areca-leather-laptop-bag',
    name: 'Areca Leather Laptop Bag',
    category: 'eco-accessories',
    type: 'Bag',
    tagline: 'Nature’s innovation, designed for everyday.',
    price: 3499,
    salePrice: 2999,
    badge: 'Bestseller',
    images: g('leatherBag', 'workBag', 'laptopSweater', 'laptopDesk'),
    short: 'A distinctive laptop bag crafted using naturally fallen Areca palm sheaths.',
    description: [
      'The Areca Leather Laptop Bag is our signature piece — a distinctive alternative to conventional synthetic leather, crafted using naturally fallen Areca palm sheaths.',
      'Designed for the daily commute, client meetings and weekend work sessions, it carries your essentials with understated character. Each sheath is unique, so natural variations in tone and texture make every bag one of a kind.',
    ],
    materials: ['Areca palm sheath material', 'Lining and hardware to be confirmed'],
    specs: { 'Laptop fit': 'To be confirmed', Dimensions: 'To be confirmed', Closure: 'To be confirmed', Care: 'Keep dry; wipe with a soft cloth' },
    features: ['Crafted using naturally fallen Areca palm sheaths', 'Padded laptop compartment', 'Natural, one-of-a-kind texture', 'Everyday professional silhouette'],
    options: [{ name: 'Tone', values: ['Natural', 'Walnut'] }],
    inStock: true,
    popularity: 99,
    addedOn: '2025-11-01',
  },
  {
    id: 'p10',
    slug: 'canvas-tote-bag',
    name: 'Canvas Tote Bag',
    category: 'eco-accessories',
    type: 'Bag',
    tagline: 'Carry more, waste less.',
    price: 699,
    badge: 'New Arrival',
    images: g('toteBag', 'kraftBag', 'books', 'minimalDesk'),
    short: 'A premium, reusable canvas tote for books, groceries and everyday errands.',
    description: [
      'Our Premium Canvas Tote is roomy, sturdy and made to be used again and again — the easiest way to say no to single-use bags.',
    ],
    materials: ['Canvas fabric (composition to be confirmed)'],
    specs: { Dimensions: 'To be confirmed', Handles: 'Shoulder length', Care: 'Spot clean' },
    features: ['Reusable everyday tote', 'Spacious main compartment', 'Comfortable shoulder handles'],
    options: [{ name: 'Colour', values: ['Natural', 'Charcoal'] }],
    inStock: true,
    popularity: 82,
    addedOn: '2026-08-14',
  },
  // ---------- Gift sets (combos) ----------
  {
    id: 'g01',
    slug: 'sustainable-stationery-combo',
    name: 'Sustainable Stationery Combo',
    category: 'stationery-kits',
    type: 'Stationery Kit',
    tagline: 'Everything to write, sketch and plan.',
    price: 899,
    salePrice: 749,
    badge: 'Gift Set',
    images: g('stationeryFlat', 'stationeryMix', 'journalLeaves', 'giftBlack'),
    short: 'A5 journal, newspaper pencils and kraft paper pens — beautifully boxed.',
    description: ['A curated combo of our most-loved eco stationery, ready to gift or keep. Contents may be updated as the range evolves.'],
    materials: ['See individual products'],
    specs: { Includes: 'Sustainable A5 Journal, Newspaper HB Pencils, Kraft Paper Pens', Packaging: 'Gift-ready box' },
    features: ['Curated eco stationery', 'Gift-ready packaging', 'Great for students and creatives'],
    inStock: true,
    popularity: 88,
    addedOn: '2026-09-01',
  },
  {
    id: 'g02',
    slug: 'work-essentials-collection',
    name: 'Work Essentials Collection',
    category: 'corporate-gift-sets',
    type: 'Corporate Gift Set',
    tagline: 'For thoughtful workdays.',
    price: 1299,
    salePrice: 1099,
    badge: 'Gift Set',
    images: g('deskNotebook', 'laptopJournal', 'ecoPlanner', 'giftPink'),
    short: 'Weekly planner, premium notepad and kraft paper pens for a greener desk.',
    description: ['Everything a modern workspace needs to stay organised — thoughtfully put together for professionals and teams.'],
    materials: ['See individual products'],
    specs: { Includes: 'Weekly Planner, Premium Notepad, Kraft Paper Pens', Packaging: 'Gift-ready box' },
    features: ['Ideal for professionals', 'Gift-ready packaging', 'Pairs well with corporate gifting'],
    inStock: true,
    popularity: 84,
    addedOn: '2026-07-11',
  },
  {
    id: 'g03',
    slug: 'everyday-writing-kit',
    name: 'Everyday Writing Kit',
    category: 'stationery-kits',
    type: 'Stationery Kit',
    tagline: 'Little things, used every day.',
    price: 499,
    salePrice: 429,
    badge: 'Gift Set',
    images: g('notebookPen', 'pastelPencils', 'spiralNotebook', 'giftRed'),
    short: 'Notepad, newspaper HB pencils and kraft paper pen in one easy kit.',
    description: ['A compact kit of everyday writing essentials — perfect for back-to-school, welcome kits and return gifts.'],
    materials: ['See individual products'],
    specs: { Includes: 'Premium Notepad, Newspaper HB Pencils, Kraft Paper Pen', Packaging: 'Kraft sleeve' },
    features: ['Compact and giftable', 'Everyday essentials', 'Great for return gifts'],
    inStock: false,
    popularity: 72,
    addedOn: '2026-06-03',
  },
  // ---------- B2B: recycled copier paper & corporate kits (quotation only) ----------
  {
    id: 'b01',
    slug: 'recycled-a4-copier-paper',
    name: 'Recycled A4 Copier Paper',
    category: 'copier-paper',
    type: 'Copier Paper',
    tagline: 'Everyday office paper, made with recycled fibre.',
    price: 0,
    quote: true,
    badge: 'New Arrival',
    images: g('paperTexture', 'minimalDesk', 'deskTop', 'clipboard'),
    short: 'A4 copier paper for printers and copiers in offices, schools and institutions — available for regular bulk supply.',
    description: [
      'PADIPS Recycled A4 Copier Paper is designed for everyday printing, copying and office use, with a focus on recycled fibre content.',
      'Available for one-time bulk orders as well as regular monthly or quarterly supply for offices and institutions. Request a quote with your GSM, quantity and delivery frequency.',
    ],
    materials: ['Recycled paper fibre (recycled content % to be confirmed)'],
    specs: {
      Size: 'A4 (210 × 297 mm)',
      'GSM options': '70 / 75 / 80 GSM (as offered)',
      'Pack size': 'To be confirmed (e.g. ream of 500 sheets)',
      'Carton': 'To be confirmed (reams per carton)',
      'Recycled content': 'To be confirmed',
      'Minimum order': 'On request',
    },
    features: ['Suited to everyday printing and copying', 'Bulk and repeat-order supply', 'Quotation based on GSM, volume and frequency'],
    options: [{ name: 'GSM', values: ['70 GSM', '75 GSM', '80 GSM'] }],
    inStock: true,
    popularity: 90,
    addedOn: '2026-11-01',
  },
  {
    id: 'b02',
    slug: 'employee-welcome-kit',
    name: 'Employee Welcome Kit',
    category: 'corporate-gift-sets',
    type: 'Corporate Gift Set',
    tagline: 'A thoughtful first day.',
    price: 0,
    quote: true,
    badge: 'Gift Set',
    images: g('teamOffice', 'stationeryFlat', 'laptopJournal', 'giftBlack'),
    short: 'A customisable onboarding kit of sustainable stationery, with optional company branding.',
    description: [
      'Welcome new team members with a kit they will actually use — a journal or planner, pens and pencils, presented in a gift-ready box.',
      'Contents, packaging and branding can be tailored to your quantity and budget. Request a quote to get started.',
    ],
    materials: ['See individual products'],
    specs: { Includes: 'Customisable (journal, planner, pens, pencils and more)', Branding: 'Logo customisation on request', 'Minimum order': 'On request' },
    features: ['Customisable contents', 'Optional company branding', 'Gift-ready packaging'],
    inStock: true,
    popularity: 86,
    addedOn: '2026-10-20',
  },
];

export interface Category {
  slug: CategorySlug;
  name: string;
  short: string;
  title: string;
  intro: string;
  image: string;
  heroImage: string;
  path: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: 'notebooks-journals',
    name: 'Notebooks & Journals',
    short: 'Write, sketch and think on paper.',
    title: 'Notebooks & Journals',
    intro: 'Journals and notepads made with thoughtfully selected paper — for notes, ideas and everyday writing.',
    image: img('journalLeaves', 1000),
    heroImage: img('journalWriting', 1800),
    path: '/collections/notebooks-journals',
  },
  {
    slug: 'planners-calendars',
    name: 'Planners & Calendars',
    short: 'Plan with purpose.',
    title: 'Planners & Calendars',
    intro: 'Undated planners and habit trackers that let you start any time — so no page goes unused.',
    image: img('ecoPlanner', 1000),
    heroImage: img('deskNotebook', 1800),
    path: '/collections/planners-calendars',
  },
  {
    slug: 'pens-pencils',
    name: 'Pens & Pencils',
    short: 'Familiar tools, rethought.',
    title: 'Pens & Pencils',
    intro: 'Pencils made with rolled recycled newspaper and pens with kraft paper barrels.',
    image: img('colourPencils', 1000),
    heroImage: img('pastelPencils', 1800),
    path: '/collections/pens-pencils',
  },
  {
    slug: 'copier-paper',
    name: 'Recycled Copier Paper',
    short: 'For offices and regular supply.',
    title: 'Recycled Copier Paper',
    intro: 'Recycled A4 copier paper in 70, 75 and 80 GSM options (as offered) — available for bulk and repeat orders on quotation.',
    image: img('minimalDesk', 1000),
    heroImage: img('deskTop', 1800),
    path: '/collections/copier-paper',
  },
  {
    slug: 'stationery-kits',
    name: 'Stationery Kits',
    short: 'Curated everyday sets.',
    title: 'Stationery Kits',
    intro: 'Curated combinations of our everyday stationery — ready to use or to gift.',
    image: img('stationeryFlat', 1000),
    heroImage: img('stationeryMix', 1800),
    path: '/collections/stationery-kits',
  },
  {
    slug: 'eco-accessories',
    name: 'Eco-friendly Accessories',
    short: 'Carry your day, naturally.',
    title: 'Eco-friendly Accessories',
    intro: 'From our Areca Leather Laptop Bag to reusable canvas totes — accessories designed to be used for years.',
    image: img('leatherBag', 1000),
    heroImage: img('laptopSweater', 1800),
    path: '/collections/eco-accessories',
  },
  {
    slug: 'corporate-gift-sets',
    name: 'Corporate Gift Sets',
    short: 'Gifting for teams and clients.',
    title: 'Corporate Gift Sets',
    intro: 'Gift sets and welcome kits for teams, clients and events — customisable on request.',
    image: img('giftBlack', 1000),
    heroImage: img('giftPink', 1800),
    path: '/collections/corporate-gift-sets',
  },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const finalPrice = (p: Product) => (p.quote ? 0 : p.salePrice ?? p.price);
export const discountPct = (p: Product) =>
  p.salePrice ? Math.round(((p.price - p.salePrice) / p.price) * 100) : 0;

export const BESTSELLER_SLUGS = [
  'monthly-planner',
  'weekly-planner',
  'premium-notepad',
  'sustainable-a5-journal',
  'newspaper-hb-pencils',
  'eco-colour-pencils',
  'areca-leather-laptop-bag',
  'canvas-tote-bag',
  'habit-tracker',
  'kraft-paper-pen',
];

/** Up to two confirmed specification values for compact display on product cards. */
export const keySpecs = (p: Product) =>
  Object.entries(p.specs)
    .filter(([, v]) => !/to be confirmed|on request|see individual/i.test(v))
    .slice(0, 2)
    .map(([, v]) => v);

/** Link to the business quote form, pre-filled for a product or enquiry type. */
export const quoteLink = (opts: { product?: string; type?: string } = {}) => {
  const q = new URLSearchParams();
  if (opts.type) q.set('type', opts.type);
  if (opts.product) q.set('product', opts.product);
  const qs = q.toString();
  return `/corporate-solutions${qs ? `?${qs}` : ''}#quote`;
};
