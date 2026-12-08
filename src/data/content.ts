import { img } from './images';

/** SAMPLE BLOG CONTENT — placeholder articles, clearly marked for later editing. */
export const POSTS = [
  {
    slug: 'beauty-of-sustainable-stationery',
    title: 'The Beauty of Sustainable Stationery',
    excerpt: 'Why the tools we write with every day are a quiet, meaningful place to begin living a little greener.',
    category: 'Materials',
    date: 'Sample article',
    read: '4 min read',
    image: img('journalLeaves', 1000),
  },
  {
    slug: 'greener-workspace',
    title: 'Small Changes for a Greener Workspace',
    excerpt: 'From reusable bags to recycled-paper notebooks — simple swaps that make your desk feel calmer and more considered.',
    category: 'Workspace',
    date: 'Sample article',
    read: '5 min read',
    image: img('minimalDesk', 1000),
  },
  {
    slug: 'thoughtful-gifting',
    title: 'Thoughtful Gifting for Every Occasion',
    excerpt: 'A gentle guide to gifts that are useful, beautiful and kinder to the planet — for friends, family and teams.',
    category: 'Gifting',
    date: 'Sample article',
    read: '3 min read',
    image: img('giftBlack', 1000),
  },
];

/** Configurable promotional offers. ⚠ Demo discounts — replace once real offers are confirmed. */
export const OFFERS = [
  {
    title: 'Sustainable Stationery Combo',
    note: 'Demo offer · up to 15% off',
    copy: 'Journal, pencils & pens — beautifully boxed.',
    image: img('stationeryFlat', 900),
    to: '/product/sustainable-stationery-combo',
    tone: 'terracotta' as const,
  },
  {
    title: 'Work Essentials Collection',
    note: 'Demo offer · save on the set',
    copy: 'Planner, notepad & pens for a greener desk.',
    image: img('deskNotebook', 900),
    to: '/product/work-essentials-collection',
    tone: 'cream' as const,
  },
  {
    title: 'Everyday Writing Kit',
    note: 'Demo offer · gift-ready',
    copy: 'Small, useful and perfect for return gifts.',
    image: img('notebookPen', 900),
    to: '/product/everyday-writing-kit',
    tone: 'sage' as const,
  },
  {
    title: 'Corporate Gift Collection',
    note: 'Bulk pricing on request',
    copy: 'Custom kits for teams, clients and events.',
    image: img('officeMeeting', 900),
    to: '/corporate-solutions',
    tone: 'forest' as const,
  },
];

export const FAQS: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: 'Orders & Payment',
    items: [
      { q: 'How do I place an order?', a: 'Browse the shop, add products to your bag and proceed to checkout. You will receive confirmation details once online ordering is live. The current checkout is a preview only.' },
      { q: 'Which payment methods will you accept?', a: 'Payment options will be announced when online checkout launches. Until then, please contact us by phone, email or WhatsApp to place an order.' },
      { q: 'Can I modify or cancel my order?', a: 'Please contact us as soon as possible. Orders that have not yet been dispatched can usually be modified or cancelled.' },
    ],
  },
  {
    group: 'Products & Materials',
    items: [
      { q: 'What is Areca leather?', a: 'Areca leather is a material crafted using naturally fallen Areca palm sheaths. We use it as a distinctive alternative to conventional synthetic leather in products such as our laptop bag.' },
      { q: 'Are your pencils really made from newspaper?', a: 'Yes — our Newspaper HB Pencils and Eco Colour Pencils are made using rolled recycled newspaper in place of a wooden body, wrapped around the pencil core.' },
      { q: 'Will natural products vary in appearance?', a: 'Products made with natural materials such as Areca palm sheaths can show variations in tone and texture. We consider these part of each piece’s character.' },
    ],
  },
  {
    group: 'Shipping & Returns',
    items: [
      { q: 'Do you ship across India?', a: 'We aim to deliver across India. Delivery timelines and charges are shared in our Shipping Policy and at checkout.' },
      { q: 'What is your return policy?', a: 'Please review our Return & Refund Policy for eligibility and timelines. Unused products in original condition may be eligible for return.' },
    ],
  },
  {
    group: 'Corporate & Bulk',
    items: [
      { q: 'Do you offer corporate and bulk orders?', a: 'Yes. Visit our Corporate Gifting page and share your requirements — our team will get back to you with options and pricing.' },
      { q: 'Can products be customised with our logo?', a: 'Customisation options depend on the product and quantity. Mention your requirements in the enquiry form and we will advise what is possible.' },
    ],
  },
];
