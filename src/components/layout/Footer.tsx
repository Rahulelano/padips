import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { Logo } from '../ui/Primitives';
import { SITE } from '../../data/site';
import { SHOP_LINKS } from './Header';

const COMPANY = [
  { label: 'About Us', to: '/about' },
  { label: 'Sustainability', to: '/sustainability' },
  { label: 'Corporate Solutions', to: '/corporate-solutions' },
  { label: 'Institutional Supplies', to: '/corporate-solutions?type=institutional#quote' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Wishlist', to: '/wishlist' },
];
const HELP = [
  { label: 'Track Order', to: '/account' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Return & Refund', to: '/return-policy' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
];

function Col({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h3 className="mb-4 text-[12.5px] font-semibold uppercase tracking-[0.14em] !text-forest">{title}</h3>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="text-[14.5px] text-ink/70 transition hover:text-forest">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const socials = [
    { Icon: Instagram, href: SITE.social.instagram, label: 'Instagram' },
    { Icon: Facebook, href: SITE.social.facebook, label: 'Facebook' },
    { Icon: Linkedin, href: SITE.social.linkedin, label: 'LinkedIn' },
    { Icon: Youtube, href: SITE.social.youtube, label: 'YouTube' },
  ];
  return (
    <footer className="border-t border-beige bg-cream text-ink">
      <div className="container-x">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr] lg:gap-10 lg:py-16">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-[280px] text-[14.5px] leading-relaxed text-ink/70">{SITE.tagline} Sustainable stationery and lifestyle essentials by {SITE.company}.</p>
            <ul className="mt-5 flex gap-2" aria-label="Social media">
              {socials.map(({ Icon, href, label }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-beige bg-ivory text-forest transition hover:border-forest hover:bg-forest hover:text-cream">
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <Col title="Shop" links={SHOP_LINKS} />
          <Col title="Company" links={COMPANY} />
          <Col title="Help" links={HELP} />

          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h3 className="mb-4 text-[12.5px] font-semibold uppercase tracking-[0.14em] !text-forest">Get in touch</h3>
            <ul className="space-y-3 text-[14.5px] text-ink/70">
              <li><a href={SITE.phoneHref} className="font-medium text-forest hover:text-terracotta">{SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.email}`} className="break-all hover:text-forest">{SITE.email}</a></li>
              <li className="leading-relaxed">{SITE.address.join(' ')}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-beige pb-24 pt-6 text-[12.5px] text-ink/55 sm:flex-row sm:justify-between sm:pb-6">
          <p>© {new Date().getFullYear()} {SITE.brand} · {SITE.company}</p>
          <p>GSTIN: {SITE.gstin}</p>
        </div>
      </div>
    </footer>
  );
}
