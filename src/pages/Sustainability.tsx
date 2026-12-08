import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, Check, Package, Recycle, Ruler, TreePalm } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Breadcrumb, Reveal, SectionHeading, SmartImage } from '../components/ui/Primitives';
import { img } from '../data/images';

const ease = [0.22, 1, 0.36, 1] as const;

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  return (
    <section ref={ref} className="relative overflow-hidden bg-forest text-cream">
      <motion.img style={{ y }} src={img('forest', 2000)} alt="" className="absolute inset-0 h-[120%] w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-b from-forest/40 via-forest/70 to-forest" />
      <div className="container-x relative py-14 sm:py-20 lg:py-28">
        <div className="[&_*]:!text-cream/70"><Breadcrumb items={[{ label: 'Sustainability' }]} /></div>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="eyebrow mt-10 !text-sage">Our sustainability approach</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.1, ease }} className="mt-5 max-w-4xl font-serif text-[2.2rem] font-semibold leading-[1.1] !text-cream sm:text-5xl lg:text-[3.6rem]">
          Sustainability, <em className="text-sage">thoughtfully</em> considered.
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25 }} className="mt-8 max-w-xl text-[16px] leading-relaxed text-cream/75">
          We don’t claim to be perfect. We do commit to making careful, honest choices — about the materials we use, the products we design and the stories we tell about them.
        </motion.p>
      </div>
    </section>
  );
}

function Feature({
  eyebrow,
  title,
  body,
  points,
  image,
  flip = false,
  shape,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  points: string[];
  image: string;
  flip?: boolean;
  shape: string;
}) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <Reveal className={`relative ${flip ? 'lg:order-2' : ''}`}>
        <SmartImage src={image} alt="" className={`aspect-[5/6] shadow-soft ${shape}`} />
      </Reveal>
      <div>
        <Reveal><p className="eyebrow">{eyebrow}</p></Reveal>
        <Reveal delay={0.1}><h2 className="h-section mt-4">{title}</h2></Reveal>
        <Reveal delay={0.2}><p className="lead mt-6 max-w-lg">{body}</p></Reveal>
        <Reveal delay={0.3}>
          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] text-ink/80"><Check className="mt-0.5 h-5 w-5 shrink-0 text-forest" />{p}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}

export default function Sustainability() {
  return (
    <Page title="Sustainability">
      <Hero />

      {/* Sustainable thinking */}
      <section className="paper relative overflow-hidden py-20 sm:py-28">
        <div className="container-x relative grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">01 · Sustainable thinking</p>
            <h2 className="h-section mt-4">It begins with a <em className="text-terracotta">question.</em></h2>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-6 lg:col-start-7">
            <p className="font-serif text-2xl leading-snug text-forest sm:text-2xl">“Can this everyday object be made with a more thoughtful material — and still be something people love to use?”</p>
            <p className="lead mt-6">Every PADIPS product starts here. Sometimes the answer is recycled paper. Sometimes it is a naturally fallen Areca palm sheath. Always, it is a product designed to be used, kept and enjoyed.</p>
          </Reveal>
        </div>
      </section>

      {/* Recycled paper + Areca */}
      <section className="bg-ivory py-20 sm:py-28">
        <div className="container-x space-y-28">
          <Feature
            eyebrow="02 · Recycled paper products"
            title={<>Giving paper <em className="text-terracotta">a second story.</em></>}
            body="Paper is one of the most familiar materials on any desk. We use recycled paper across parts of our stationery range to give existing resources another life."
            points={[
              'Newspaper HB Pencils and Eco Colour Pencils are made using rolled recycled newspaper in place of a wooden body.',
              'Our Sustainable A5 Journal is crafted with recycled paper.',
              'Kraft Paper Pens use a kraft paper barrel to reduce plastic in an everyday object.',
            ]}
            image={img('pastelPencils', 1300)}
            shape="rounded-2xl"
          />
          <Feature
            flip
            eyebrow="03 · Areca palm sheath innovation"
            title={<>From fallen sheath to <em className="text-terracotta">everyday bag.</em></>}
            body="Areca palms naturally shed their sheaths. We use these naturally fallen sheaths to craft Areca leather — a distinctive alternative to conventional synthetic leather."
            points={[
              'Made using sheaths that fall from the Areca palm on their own.',
              'Used in our signature Areca Leather Laptop Bag.',
              'Natural variation in tone and texture gives every piece its own character.',
            ]}
            image={img('leatherBag', 1300)}
            shape="rounded-2xl"
          />
        </div>
      </section>

      {/* Process strip */}
      <section className="relative overflow-hidden bg-forest py-20 text-cream sm:py-28">
        <div className="container-x relative">
          <SectionHeading light eyebrow="How we think about materials" title={<>From material <em className="text-sage">to meaningful product</em></>} />
          <ol className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: TreePalm, t: 'Source', c: 'Identify materials that reuse existing resources or naturally available by-products.' },
              { Icon: Ruler, t: 'Design', c: 'Shape the material into something functional, durable and beautiful to use.' },
              { Icon: Package, t: 'Make', c: 'Craft products with attention to detail and quality at every step.' },
              { Icon: Recycle, t: 'Use & reuse', c: 'Create products meant to be used fully — like undated planners that waste no pages.' },
            ].map(({ Icon, t, c }, i) => (
              <Reveal as="li" key={t} delay={i * 0.1}>
                <div className="relative h-full rounded-2xl border border-cream/15 bg-cream/[0.04] p-7">
                  <span className="font-serif text-[1.75rem] font-semibold text-sage/40">0{i + 1}</span>
                  <Icon className="absolute right-7 top-8 h-7 w-7 text-sage" />
                  <h3 className="mt-2 text-2xl !text-cream">{t}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-cream/70">{c}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Material selection & responsible design */}
      <section className="paper py-20 sm:py-28">
        <div className="container-x grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl bg-ivory p-8 sm:p-12">
              <p className="eyebrow">04 · Material selection</p>
              <h2 className="mt-4 text-[1.75rem] sm:text-5xl">Chosen product by product.</h2>
              <p className="lead mt-5">There is no single “perfect” material. We assess each product on its own — what it needs to do, how long it should last and which materials can do that job more thoughtfully.</p>
              <div className="mt-8 grid grid-cols-3 gap-3 text-center">
                {[['Recycled paper', 'Journals'], ['Newspaper', 'Pencils'], ['Areca sheath', 'Bags']].map(([m, p]) => (
                  <div key={m} className="rounded-3xl bg-cream p-4">
                    <Check className="mx-auto h-5 w-5 text-forest" />
                    <p className="mt-2 font-serif text-lg leading-tight text-forest">{m}</p>
                    <p className="text-[11px] text-earth">{p}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="relative h-full overflow-hidden rounded-2xl bg-terracotta p-8 text-ivory sm:p-12">
              <p className="eyebrow !text-ivory/80">05 · Responsible product design</p>
              <h2 className="mt-4 text-[1.75rem] !text-ivory sm:text-5xl">Designed to be used fully.</h2>
              <ul className="relative mt-6 space-y-4 text-[15px] text-ivory/90">
                <li>— Undated planners and trackers, so no page is wasted.</li>
                <li>— Reusable bags designed for everyday, long-term use.</li>
                <li>— Familiar formats that slot easily into daily routines.</li>
                <li>— Honest product information, with claims based on actual product details.</li>
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Commitment */}
      <section className="relative overflow-hidden bg-ivory py-24 sm:py-32">
        <div className="container-x relative text-center">
          <Reveal>
            <p className="eyebrow mt-6">06 · Our commitment</p>
            <h2 className="h-section mx-auto mt-4 max-w-3xl">Make every sheet count — <em className="text-terracotta">today, and as we grow.</em></h2>
            <p className="mx-auto mt-5 max-w-2xl text-[14.5px] leading-relaxed text-ink/60">Our environmental communication is evidence-based. We publish recycled-content, resource or emissions figures only when supported by reliable product data and, where required, independent verification. Purchasing PADIPS products does not generate carbon credits.</p>
            <p className="lead mx-auto mt-6 max-w-2xl">We will keep exploring better materials, keep improving our products, and keep sharing what we learn openly. We will only publish environmental information that is supported by actual product details.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link to="/shop" className="btn-primary">Shop thoughtfully <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/about" className="btn-outline">Our story</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </Page>
  );
}
