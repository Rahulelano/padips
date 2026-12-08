import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Breadcrumb, SmartImage } from './Primitives';

/** Editorial page banner used across inner pages. */
export function PageHero({
  eyebrow,
  title,
  copy,
  image,
  crumbs,
  children,
  tone = 'cream',
}: {
  eyebrow: string;
  title: ReactNode;
  copy?: ReactNode;
  image?: string;
  crumbs: { label: string; to?: string }[];
  children?: ReactNode;
  tone?: 'cream' | 'forest';
}) {
  const dark = tone === 'forest';
  return (
    <section className={`relative overflow-hidden ${dark ? 'bg-forest text-cream' : 'bg-cream'}`}>
      <div className={`container-x relative grid items-center gap-10 py-10 sm:py-14 ${image ? 'lg:grid-cols-[1.05fr_1fr] lg:py-16' : 'lg:py-20'}`}>
        <div className={image ? '' : 'mx-auto max-w-3xl text-center'}>
          <div className={image ? '' : 'flex justify-center'}>
            <div className={dark ? '[&_a]:text-cream/70 [&_span]:!text-cream [&_*]:text-cream/70' : ''}>
              <Breadcrumb items={crumbs} />
            </div>
          </div>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className={`eyebrow mt-8 ${dark ? '!text-sage' : ''}`}>
            {eyebrow}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={`mt-4 text-[2rem] font-bold leading-[1.12] sm:text-[2.6rem] lg:text-[3rem] ${dark ? '!text-cream' : ''}`}
          >
            {title}
          </motion.h1>
          {copy && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18 }}
              className={`lead mt-6 max-w-xl ${image ? '' : 'mx-auto'} ${dark ? '!text-cream/75' : ''}`}
            >
              {copy}
            </motion.p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {image && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative"
          >
            <SmartImage src={image} alt="" eager className="aspect-[5/4] rounded-2xl shadow-soft sm:aspect-[16/11]" />
          </motion.div>
        )}
      </div>
    </section>
  );
}
