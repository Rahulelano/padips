import { motion, useReducedMotion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Minus, Plus } from 'lucide-react';
import { LeafMark } from './Botanical';
import { formatINR, SITE } from '../../data/site';
import type { Product } from '../../data/products';
import { discountPct } from '../../data/products';

/* ---------- Logo ---------- */
/** Official PADIPS logo (public/logo-padips*.png). `light` uses the cream version for dark backgrounds. */
export function Logo({ light = false, large = false, className = '', heightClass }: { light?: boolean; large?: boolean; className?: string; heightClass?: string }) {
  return (
    <Link to="/" aria-label="PADIPS — #ecostationery, home" className={`group inline-flex shrink-0 items-center ${className}`}>
      <img
        src={light ? '/logo-padips-light.png' : '/logo-padips.png'}
        alt="padips #ecostationery"
        width={559}
        height={277}
        className={`w-auto transition-transform duration-500 group-hover:scale-[1.03] ${heightClass ?? (large ? 'h-16 sm:h-20' : 'h-10 sm:h-12')}`}
      />
    </Link>
  );
}

/* ---------- Reveal on scroll ---------- */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'article';
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}

/* ---------- Image with fade-in + graceful fallback ---------- */
export function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-beige/60 ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-all duration-[1.2s] ease-out ${loaded ? 'scale-100 opacity-100' : 'scale-105 opacity-0'} ${imgClassName}`}
        />
      ) : (
        <div className="paper flex h-full w-full items-center justify-center text-forest/40" role="img" aria-label={alt}>
          <LeafMark className="h-12 w-12" />
        </div>
      )}
    </div>
  );
}

/* ---------- Organic blobs ---------- */
const BLOBS = [
  'M421 312Q389 374 330 410Q271 446 202 427Q133 408 96 347Q59 286 79 216Q99 146 160 104Q221 62 291 80Q361 98 407 160Q453 222 421 312Z',
  'M444 294Q412 338 377 386Q342 434 278 438Q214 442 160 410Q106 378 78 318Q50 258 81 198Q112 138 166 100Q220 62 287 72Q354 82 405 132Q456 182 466 216Q476 250 444 294Z',
  'M398 326Q358 402 280 420Q202 438 138 386Q74 334 84 254Q94 174 158 122Q222 70 300 92Q378 114 408 182Q438 250 398 326Z',
];
export function Blob({
  className = '',
  variant = 0,
  color = 'currentColor',
  float = true,
}: {
  className?: string;
  variant?: 0 | 1 | 2;
  color?: string;
  float?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 500 500"
      aria-hidden
      className={`pointer-events-none ${className}`}
      animate={float && !reduce ? { rotate: [0, 6, -4, 0], scale: [1, 1.04, 0.98, 1] } : undefined}
      transition={{ duration: 18 + variant * 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d={BLOBS[variant]} fill={color} />
    </motion.svg>
  );
}

/* ---------- Section heading ---------- */
export function SectionHeading({
  eyebrow,
  title,
  copy,
  align = 'center',
  light = false,
  className = '',
}: {
  eyebrow?: string;
  title: ReactNode;
  copy?: ReactNode;
  align?: 'center' | 'left';
  light?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={`${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'} ${className}`}>
      {eyebrow && <p className={`eyebrow mb-4 ${light ? 'text-sage' : ''}`}>{eyebrow}</p>}
      <h2 className={`h-section ${light ? '!text-cream' : ''}`}>{title}</h2>
      {copy && <p className={`lead mt-5 ${light ? '!text-cream/75' : ''}`}>{copy}</p>}
    </Reveal>
  );
}

/* ---------- Breadcrumb ---------- */
export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[12px] tracking-wide text-ink/60">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="hover:text-forest">Home</Link>
        </li>
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 opacity-50" />
            {it.to ? (
              <Link to={it.to} className="hover:text-forest">{it.label}</Link>
            ) : (
              <span aria-current="page" className="text-forest">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Price ---------- */
export function Price({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const big = size === 'lg';
  if (product.quote)
    return <span className={`font-display font-semibold text-terracotta ${big ? 'text-2xl' : 'text-[15px]'}`}>Price on request</span>;
  return (
    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <span className={`font-display font-semibold text-forest ${big ? 'text-[1.75rem]' : 'text-[17px]'}`}>
        {formatINR(product.salePrice ?? product.price)}
      </span>
      {product.salePrice && (
        <>
          <span className={`text-ink/45 line-through ${big ? 'text-base' : 'text-[13px]'}`}>{formatINR(product.price)}</span>
          <span className={`font-medium text-terracotta ${big ? 'text-sm' : 'text-[11px]'}`}>{discountPct(product)}% off</span>
        </>
      )}
    </div>
  );
}

export const DemoNote = ({ className = '' }: { className?: string }) =>
  SITE.showDemoNotice ? (
    <p className={`text-[11px] text-earth/80 ${className}`}>Demo pricing — final prices to be confirmed by PADIPS.</p>
  ) : null;

/* ---------- Quantity stepper ---------- */
export function QtyStepper({ value, onChange, small = false }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  const s = small ? 'h-9' : 'h-12';
  return (
    <div className={`inline-flex ${s} items-center rounded-full border border-beige bg-ivory`}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(value - 1)} className={`grid ${s} w-10 place-items-center rounded-full text-forest transition hover:bg-cream`}>
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(value + 1)} className={`grid ${s} w-10 place-items-center rounded-full text-forest transition hover:bg-cream`}>
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ---------- Badge ---------- */
export function Badge({ label }: { label: string }) {
  const tone =
    label === 'Bestseller' ? 'bg-forest text-cream' : label === 'New Arrival' ? 'bg-terracotta text-ivory' : label === 'Sold out' ? 'bg-ink/70 text-ivory' : 'bg-sage text-forest';
  return <span className={`chip px-3 shadow-sm ${tone}`}>{label}</span>;
}

/* ---------- Social icons (brand-neutral glyphs) ---------- */
export const WhatsAppIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3ZM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm0-21.6A11.8 11.8 0 0 0 1.9 18l-1.7 6 6.2-1.6A11.8 11.8 0 1 0 12 .2Z" />
  </svg>
);
