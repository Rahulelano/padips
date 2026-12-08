export type Seo = { title?: string; description?: string; keywords?: string[]; ogImage?: string; canonical?: string; noindex?: boolean };

export type Post = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  coverImage: string;
  coverAlt: string;
  category: string;
  tags: string[];
  author: string;
  status: 'draft' | 'published';
  publishedAt?: string;
  readMinutes: number;
  seo?: Seo;
  createdAt?: string;
  updatedAt?: string;
};

export type Media = { _id: string; url: string; filename: string; originalName: string; mime: string; size: number; alt: string; createdAt: string };

export type Enquiry = { _id: string; kind: 'contact' | 'quote' | 'agent'; name: string; email: string; phone: string; organisation: string; topic: string; message: string; fields: Record<string, string>; status: 'new' | 'in-progress' | 'closed'; note: string; createdAt: string };

export const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
