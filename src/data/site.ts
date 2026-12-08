/**
 * Global site configuration. Edit values here to update the whole storefront.
 */
export const SITE = {
  brand: 'PADIPS',
  company: 'Dine Areca Pvt Ltd',
  established: 2020,
  tagline: 'Thoughtfully Made. Naturally Better.',
  /** Production domain — used for canonical URLs, sitemap and structured data. Update before launch. */
  url: 'https://padips.co.in',
  description:
    'PADIPS by Dine Areca Pvt Ltd — sustainable stationery, notebooks, planners, recycled copier paper, stationery kits and corporate gifting solutions for individuals, businesses and institutions.',
  announcement: 'Bulk & corporate orders welcome — request a quote',
  /** Homepage banner text (editable in Admin → Settings). */
  heroTitle: 'Write your story,',
  heroAccent: 'choose a greener future.',
  heroCopy: 'Thoughtfully designed stationery and everyday essentials, made with recycled paper and Areca palm — for homes, schools and offices.',
  address: ['No.1A, South Garden,', 'Keeranatham, Coimbatore – 641035,', 'Tamil Nadu, India.'],
  phone: '+91 9677889127',
  phoneHref: 'tel:+919677889127',
  email: 'dineareca@gmail.com',
  gstin: '33AAHCD6997R1ZM',
  /** WhatsApp number in international format without "+". Set to '' to hide all WhatsApp buttons. */
  whatsapp: '919677889127',
  /** Social profile URLs — replace with live profile links when available. */
  social: {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    linkedin: 'https://www.linkedin.com/',
    youtube: 'https://www.youtube.com/',
  },
  /** Shipping configuration (demo values — confirm before launch). */
  freeShippingThreshold: 999,
  flatShipping: 79,
  /** Shows "demo" labels on prices and offers until confirmed data is provided. */
  showDemoNotice: true,
  /** Google Maps embed URL for the contact page. */
  mapEmbed:
    'https://www.google.com/maps?q=Keeranatham,+Coimbatore,+Tamil+Nadu+641035&output=embed',
};

export const whatsappLink = (message: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}` : '';

export const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isPhone = (v: string) => /^(\+?\d[\d\s-]{8,14}\d)$/.test(v.trim());
