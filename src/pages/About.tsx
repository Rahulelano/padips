import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Target } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { Reveal, SectionHeading, SmartImage } from '../components/ui/Primitives';
import { IconEveryday, IconInnovation, IconMaterials } from '../components/ui/Botanical';
import { img } from '../data/images';
import { SITE } from '../data/site';

const JOURNEY = [
  { year: '2020', title: 'A thoughtful beginning', copy: `${SITE.company} is founded in Coimbatore, Tamil Nadu, with a belief that everyday products can be made more responsibly.` },
  { year: 'Then', title: 'Rethinking stationery', copy: 'We begin crafting stationery with recycled paper — pencils made using rolled newspaper and journals for everyday writing.' },
  { year: 'Next', title: 'Areca palm innovation', copy: 'Exploring naturally fallen Areca palm sheaths as a distinctive alternative to conventional synthetic leather.' },
  { year: 'Today', title: 'PADIPS', copy: 'A growing collection of planners, journals, eco stationery and sustainable bags — thoughtfully made, naturally better.' },
];

export default function About() {
  return (
    <Page title="About Us">
      <PageHero
        eyebrow="About PADIPS"
        title={<>Thoughtfully made. <em className="text-terracotta">Naturally better.</em></>}
        copy={`PADIPS is a sustainable stationery and lifestyle brand by ${SITE.company} — designing everyday essentials with thoughtful materials since ${SITE.established}.`}
        image={img('laptopJournal', 1800)}
        crumbs={[{ label: 'About Us' }]}
      />

      {/* Introduction */}
      <section className="bg-ivory py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Brand introduction</p>
            <h2 className="h-section mt-4">Everyday objects, <em className="text-terracotta">reimagined</em> with care.</h2>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-6 lg:col-start-7">
            <p className="font-serif text-2xl leading-snug text-forest sm:text-xl">
              We believe the pen you write with, the journal you think in and the bag you carry every day can all be a little kinder to the planet — without asking you to compromise on beauty or function.
            </p>
            <p className="lead mt-6">That belief shapes every PADIPS product: we start with the material, ask how it can be made more thoughtfully, and design something you will genuinely enjoy using every day.</p>
          </Reveal>
        </div>
      </section>

      {/* Journey */}
      <section className="paper relative overflow-hidden py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={`Our journey since ${SITE.established}`} title={<>Growing, <em className="text-terracotta">one thoughtful step</em> at a time</>} />
          <ol className="relative mx-auto mt-16 max-w-4xl">
            <span className="absolute bottom-0 left-[19px] top-0 w-px bg-earth/25 md:left-1/2" aria-hidden />
            {JOURNEY.map((j, i) => (
              <Reveal as="li" key={j.title} delay={0.05} className={`relative mb-12 grid gap-4 pl-14 md:grid-cols-2 md:gap-16 md:pl-0 ${i % 2 ? 'md:[&>div]:col-start-2' : ''}`}>
                <span className="absolute left-2.5 top-2 h-4 w-4 rounded-full border-4 border-cream bg-terracotta ring-1 ring-terracotta md:left-1/2 md:-translate-x-1/2" aria-hidden />
                <div className={`rounded-2xl bg-ivory p-7 shadow-card ${i % 2 ? '' : 'md:text-right'}`}>
                  <p className="font-serif text-[1.75rem] text-terracotta">{j.year}</p>
                  <h3 className="mt-2 text-2xl">{j.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink/70">{j.copy}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Company background */}
      <section className="bg-ivory py-20 sm:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <SmartImage src={img('deskWriting', 1400)} alt="Designing new PADIPS products" className="aspect-[4/5] w-[85%] rounded-2xl shadow-soft" />
            <div className="absolute -right-2 bottom-10 w-[48%] rounded-2xl bg-forest p-6 text-cream shadow-soft sm:p-8">
              <p className="font-serif text-5xl">{SITE.established}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-cream/75">Founded in Coimbatore, Tamil Nadu, India.</p>
            </div>
          </Reveal>
          <div>
            <Reveal><p className="eyebrow">Company background</p></Reveal>
            <Reveal delay={0.1}><h2 className="h-section mt-4">{SITE.company}</h2></Reveal>
            <Reveal delay={0.2}>
              <p className="lead mt-6">PADIPS is owned and operated by {SITE.company}, established in {SITE.established} and based in Keeranatham, Coimbatore. Our work brings together product design, responsible material selection and a love for useful, beautiful things.</p>
              <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                {[
                  ['Established', String(SITE.established)],
                  ['Headquarters', 'Coimbatore, Tamil Nadu'],
                  ['Brand', 'PADIPS'],
                  ['GSTIN', SITE.gstin],
                ].map(([k, v]) => (
                  <div key={k} className="border-t border-beige pt-4">
                    <dt className="text-[11px] text-earth">{k}</dt>
                    <dd className="mt-1 font-serif text-xl text-forest">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="relative overflow-hidden bg-forest py-20 text-cream sm:py-28">
        <div className="container-x relative grid gap-6 md:grid-cols-2">
          {[
            { Icon: Compass, label: 'Our vision', text: 'To make thoughtful, sustainable choices feel natural in everyday life — one notebook, pencil and bag at a time.' },
            { Icon: Target, label: 'Our mission', text: 'To design functional, beautiful everyday essentials using responsible materials, and to share the story behind every product honestly.' },
          ].map(({ Icon, label, text }, i) => (
            <Reveal key={label} delay={i * 0.12}>
              <div className="h-full rounded-2xl border border-cream/15 p-8 sm:p-12">
                <Icon className="h-8 w-8 text-sage" />
                <p className="eyebrow mt-6 !text-sage">{label}</p>
                <p className="mt-4 font-serif text-2xl leading-snug !text-cream sm:text-[1.75rem]">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Approach */}
      <section className="paper py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Our approach" title={<>Sustainable product <em className="text-terracotta">innovation</em></>} copy="Three principles guide every product we bring to life." />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              { Icon: IconMaterials, t: 'Start with the material', c: 'We look for materials that reduce waste or give a second life to existing resources — like recycled paper and naturally fallen Areca palm sheaths.' },
              { Icon: IconInnovation, t: 'Rethink the familiar', c: 'Pencils, pens, planners and bags are objects everyone uses. Small material changes to everyday items can add up.' },
              { Icon: IconEveryday, t: 'Design for daily use', c: 'A sustainable product only works if people love using it. Function and finish matter as much as the material.' },
            ].map(({ Icon, t, c }, i) => (
              <Reveal key={t} delay={i * 0.1}>
                <div className="h-full rounded-2xl bg-ivory p-8 transition duration-500 hover:-translate-y-1 hover:shadow-soft">
                  <Icon className="h-12 w-12 text-terracotta" />
                  <h3 className="mt-6 text-2xl">{t}</h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ink/70">{c}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-ivory py-20 sm:py-28">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading align="left" eyebrow="In the studio" title="A look at our products" />
            <Reveal><Link to="/shop" className="link-u text-[13px]">Shop the collection <ArrowRight className="h-4 w-4" /></Link></Reveal>
          </div>
          <div className="mt-12 grid auto-rows-[160px] grid-cols-2 gap-4 sm:auto-rows-[220px] md:grid-cols-4">
            {[
              { k: 'journalLeaves' as const, c: 'row-span-2 rounded-2xl' },
              { k: 'colourPencils' as const, c: 'rounded-2xl' },
              { k: 'leatherBag' as const, c: 'row-span-2 rounded-2xl' },
              { k: 'ecoPlanner' as const, c: 'rounded-2xl' },
              { k: 'stationeryMix' as const, c: 'rounded-full' },
              { k: 'toteBag' as const, c: 'rounded-2xl' },
            ].map((g, i) => (
              <Reveal key={g.k} delay={i * 0.06} className={`overflow-hidden ${g.c}`}>
                <img src={img(g.k, 900)} alt="PADIPS product photography" loading="lazy" className="h-full w-full object-cover transition duration-[1.4s] hover:scale-110" />
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-center text-[11px] text-ink/45">Lifestyle imagery shown for illustration — to be replaced with official PADIPS product photography.</p>
        </div>
      </section>

      <section className="paper relative overflow-hidden py-20 text-center">
        <Reveal className="container-x">
          <h2 className="h-section">Let’s write the next chapter together.</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-primary">Shop PADIPS</Link>
            <Link to="/contact" className="btn-outline">Get in touch</Link>
          </div>
        </Reveal>
      </section>
    </Page>
  );
}
