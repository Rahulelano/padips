import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, FileStack, Gift, GraduationCap, Mail, Package, PenTool, Phone, Repeat, Upload, Users, X } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { Reveal, SmartImage, WhatsAppIcon } from '../components/ui/Primitives';
import { SelectInput, TextArea, TextInput } from '../components/ui/FormField';
import { required, useForm } from '../hooks/useForm';
import { api } from '../lib/api';
import { img } from '../data/images';
import { isEmail, isPhone, SITE, whatsappLink } from '../data/site';

/** Enquiry types — the `key` can be passed in the URL as ?type=<key> to pre-select it. */
export const ENQUIRY_TYPES = [
  { key: 'gifting', label: 'Corporate gifting' },
  { key: 'welcome-kits', label: 'Employee welcome kits' },
  { key: 'custom-stationery', label: 'Customised stationery' },
  { key: 'copier-paper', label: 'Recycled A4 copier paper' },
  { key: 'office-supplies', label: 'Regular office supplies' },
  { key: 'institutional', label: 'Institutional / educational supplies' },
  { key: 'other', label: 'Other' },
];

const SOLUTIONS = [
  { Icon: Gift, key: 'gifting', title: 'Corporate gifting', copy: 'Sustainable gift sets for clients, festivals, milestones and events.' },
  { Icon: Users, key: 'welcome-kits', title: 'Employee welcome kits', copy: 'Onboarding kits of journals, planners and writing essentials.' },
  { Icon: PenTool, key: 'custom-stationery', title: 'Customised stationery', copy: 'Notebooks, diaries, pens and pencils with your branding.' },
  { Icon: FileStack, key: 'copier-paper', title: 'Recycled A4 copier paper', copy: '70, 75 and 80 GSM options (as offered) for everyday office printing.' },
  { Icon: Repeat, key: 'office-supplies', title: 'Regular office supplies', copy: 'Monthly or quarterly supply of the stationery your team uses.' },
  { Icon: Package, key: 'bulk', title: 'Bulk procurement', copy: 'Volume orders for offices, conferences and distributors.' },
];

const BUDGETS = ['Under ₹25,000', '₹25,000 – ₹1,00,000', '₹1,00,000 – ₹5,00,000', 'Above ₹5,00,000', 'Not sure yet'];
const FREQUENCIES = ['One-time order', 'Monthly', 'Quarterly', 'Half-yearly', 'Not sure yet'];
const MAX_FILE_MB = 10;

/** Set to false to hide the WhatsApp option after submitting. */
const ENABLE_WHATSAPP_ENQUIRY = true;

type Enquiry = {
  name: string; organisation: string; email: string; phone: string; type: string; products: string;
  quantity: string; budget: string; frequency: string; date: string; message: string;
};

export default function CorporateSolutions() {
  const [params] = useSearchParams();
  const typeLabel = ENQUIRY_TYPES.find((t) => t.key === params.get('type'))?.label ?? '';
  const [sent, setSent] = useState<Enquiry | null>(null);
  const [saved, setSaved] = useState(false);
  const send = (e: Enquiry) => {
    setSent(e);
    setSaved(false);
    api('/api/enquiries', {
      body: {
        kind: 'quote', name: e.name, email: e.email, phone: e.phone, organisation: e.organisation, topic: e.type, message: e.message,
        fields: { Products: e.products, Quantity: e.quantity, Budget: e.budget, Frequency: e.frequency, 'Required by': e.date, Attachment: file ? `${file.name} (send by email)` : '' },
      },
    })
      .then(() => setSaved(true))
      .catch(() => setSaved(false));
  };
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const f = useForm<Enquiry>(
    { name: '', organisation: '', email: '', phone: '', type: typeLabel, products: params.get('product') ?? '', quantity: '', budget: '', frequency: '', date: '', message: '' },
    {
      name: required('Name'),
      organisation: required('Company / institution'),
      email: (v) => (!v.trim() ? 'Email is required' : !isEmail(v) ? 'Enter a valid email address' : undefined),
      phone: (v) => (!v.trim() ? 'Phone is required' : !isPhone(v) ? 'Enter a valid phone number' : undefined),
      type: required('Enquiry type'),
      quantity: (v) => (!v.trim() ? 'Approximate quantity is required' : undefined),
    },
  );

  // Pre-fill when arriving from a product page or a section link
  useEffect(() => {
    if (typeLabel) f.set('type')({ target: { value: typeLabel } });
    const product = params.get('product');
    if (product) f.set('products')({ target: { value: product } });
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickType = (key: string) => {
    const label = ENQUIRY_TYPES.find((t) => t.key === key)?.label ?? 'Other';
    f.set('type')({ target: { value: label } });
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fl = e.target.files?.[0];
    if (!fl) return;
    if (fl.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`Please choose a file under ${MAX_FILE_MB} MB.`);
      setFile(null);
      e.target.value = '';
      return;
    }
    setFileError('');
    setFile(fl);
  };

  const summary = (e: Enquiry) =>
    [
      'Business enquiry — PADIPS',
      '',
      `Name: ${e.name}`, `Company / institution: ${e.organisation}`, `Email: ${e.email}`, `Phone: ${e.phone}`,
      `Enquiry type: ${e.type}`, `Products: ${e.products || '-'}`, `Approx. quantity: ${e.quantity}`,
      `Budget: ${e.budget || '-'}`, `Order frequency: ${e.frequency || '-'}`, `Required by: ${e.date || '-'}`,
      `Logo / brief: ${file ? `${file.name} (will attach by email)` : '-'}`, `Message: ${e.message || '-'}`,
    ].join('\n');

  return (
    <Page title="Corporate Solutions" description="Corporate gifting, employee welcome kits, customised stationery, recycled A4 copier paper, regular office supplies and bulk procurement from PADIPS. Request a quote.">
      <PageHero
        eyebrow="Corporate & institutional"
        title="Sustainable stationery for business."
        copy="Corporate gifting, customised stationery, recycled copier paper and regular office supplies — with quotations for bulk and repeat orders."
        image={img('officeMeeting', 1600)}
        crumbs={[{ label: 'Corporate Solutions' }]}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#quote" className="btn-primary">Request a quote <ArrowRight className="h-4 w-4" /></a>
          <a href="#institutions" className="btn-outline">For institutions</a>
        </div>
      </PageHero>

      {/* Solutions */}
      <section className="bg-white py-14 sm:py-20">
        <div className="container-x">
          <h2 className="h-section">What we offer</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.map(({ Icon, key, title, copy }) => (
              <button key={title} type="button" onClick={() => pickType(key)} className="group flex flex-col items-start rounded-2xl border border-beige p-6 text-left transition hover:border-forest hover:shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-forest transition group-hover:bg-forest group-hover:text-white"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-5 text-lg">{title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/65">{copy}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-forest">Request a quote <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Copier paper spotlight */}
      <section className="bg-cream py-14 sm:py-20">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal><SmartImage src={img('deskTop', 1400)} alt="Office desk with paper and laptop" className="aspect-[4/3] rounded-2xl" /></Reveal>
          <div>
            <p className="eyebrow">Recurring office supply</p>
            <h2 className="h-section mt-3">Recycled A4 copier paper</h2>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink/70">For offices that print every day. Order once, or set up a regular monthly or quarterly supply.</p>
            <dl className="mt-6 grid max-w-lg grid-cols-2 gap-px overflow-hidden rounded-xl border border-beige bg-beige text-[14px]">
              {[
                ['Size', 'A4 (210 × 297 mm)'],
                ['GSM', '70 / 75 / 80 (as offered)'],
                ['Pack & carton', 'To be confirmed'],
                ['Pricing', 'Bulk quotation'],
              ].map(([k, v]) => (
                <div key={k} className="bg-white p-4">
                  <dt className="text-ink/50">{k}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => pickType('copier-paper')} className="btn-primary">Get bulk pricing <ArrowRight className="h-4 w-4" /></button>
              <Link to="/collections/copier-paper" className="btn-outline">View product</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Institutions */}
      <section id="institutions" className="scroll-mt-24 lg:scroll-mt-40 bg-white py-14 sm:py-20">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-cream text-forest"><GraduationCap className="h-6 w-6" /></span>
            <h2 className="h-section mt-5">For schools, colleges & universities</h2>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink/70">Bulk stationery, customised student and staff kits, and regular institutional supplies — planned around your academic calendar.</p>
            <ul className="mt-6 space-y-2.5 text-[15px] text-ink/80">
              {['Bulk notebooks, pens and pencils', 'Customised kits for students, staff and events', 'Recycled copier paper for administration', 'Term-wise or annual supply planning'].map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-forest" />{t}</li>
              ))}
            </ul>
            <button type="button" onClick={() => pickType('institutional')} className="btn-primary mt-8">Enquire for your institution <ArrowRight className="h-4 w-4" /></button>
          </div>
          <Reveal><SmartImage src={img('pastelPencils', 1400)} alt="Pencils and stationery for students" className="aspect-[4/3] rounded-2xl" /></Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-beige/70 bg-white py-12">
        <ol className="container-x grid gap-8 sm:grid-cols-3">
          {[
            ['Share your requirement', 'Products, quantity, budget and timeline.'],
            ['Receive a quotation', 'We suggest options, customisation and pricing.'],
            ['Confirm & we deliver', 'One-time or scheduled repeat deliveries.'],
          ].map(([t, c], i) => (
            <li key={t} className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest font-display font-bold text-white">{i + 1}</span>
              <div>
                <h3 className="text-[17px]">{t}</h3>
                <p className="mt-1 text-[14.5px] text-ink/65">{c}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Quote form */}
      <section id="quote" className="scroll-mt-24 lg:scroll-mt-40 bg-cream py-14 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.4fr] lg:gap-14">
          <div>
            <p className="eyebrow">Request a quote</p>
            <h2 className="h-section mt-3">Tell us what you need.</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/70">Share your requirement and our team will reply with options and a quotation.</p>
            <ul className="mt-8 space-y-3 text-[15px]">
              <li><a href={SITE.phoneHref} className="flex items-center gap-3 font-medium text-ink hover:text-forest"><Phone className="h-5 w-5 text-forest" />{SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.email}`} className="flex items-center gap-3 font-medium text-ink hover:text-forest"><Mail className="h-5 w-5 text-forest" />{SITE.email}</a></li>
              {SITE.whatsapp && (
                <li><a href={whatsappLink('Hi PADIPS, I have a business enquiry.')} target="_blank" rel="noreferrer" className="flex items-center gap-3 font-medium text-ink hover:text-forest"><WhatsAppIcon className="h-5 w-5 text-forest" />Chat on WhatsApp</a></li>
              )}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
            {sent ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-6 text-center" role="status">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage/40 text-forest"><Check className="h-7 w-7" /></span>
                <h3 className="mt-5 text-2xl">Thank you, {sent.name.split(' ')[0]}!</h3>
                <p className="mx-auto mt-3 max-w-md text-ink/70">{saved ? 'We have received your enquiry — our team will reply with options and a quotation.' : 'Your enquiry is ready. Send it to our team using one of the options below.'}{file ? ' Please email us your logo/brief as an attachment.' : saved ? ' For a quicker response you can also reach us here:' : ''}</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Business enquiry — ${sent.organisation}`)}&body=${encodeURIComponent(summary(sent))}`} className="btn-primary"><Mail className="h-4 w-4" /> Send via email</a>
                  {ENABLE_WHATSAPP_ENQUIRY && SITE.whatsapp && (
                    <a href={whatsappLink(summary(sent))} target="_blank" rel="noreferrer" className="btn-outline"><WhatsAppIcon className="h-4 w-4" /> Send via WhatsApp</a>
                  )}
                </div>
                <button type="button" onClick={() => { setSent(null); setFile(null); f.reset(); }} className="mt-6 text-[13px] text-forest hover:underline">Start a new enquiry</button>
              </motion.div>
            ) : (
              <form onSubmit={f.submit(send)} noValidate className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Name" name="name" required value={f.values.name} onChange={f.set('name')} error={f.errors.name} autoComplete="name" />
                <TextInput label="Company / institution" name="organisation" required value={f.values.organisation} onChange={f.set('organisation')} error={f.errors.organisation} autoComplete="organization" />
                <TextInput label="Email" name="email" type="email" required value={f.values.email} onChange={f.set('email')} error={f.errors.email} autoComplete="email" />
                <TextInput label="Phone" name="phone" type="tel" required value={f.values.phone} onChange={f.set('phone')} error={f.errors.phone} autoComplete="tel" placeholder="+91" />
                <SelectInput label="Enquiry type" name="type" required value={f.values.type} onChange={f.set('type')} error={f.errors.type} options={ENQUIRY_TYPES.map((t) => t.label)} />
                <TextInput label="Products of interest" name="products" value={f.values.products} onChange={f.set('products')} placeholder="e.g. A5 journals, 75 GSM paper" />
                <TextInput label="Approximate quantity" name="quantity" required value={f.values.quantity} onChange={f.set('quantity')} error={f.errors.quantity} placeholder="e.g. 200 units / 50 cartons" />
                <SelectInput label="Budget" name="budget" value={f.values.budget} onChange={f.set('budget')} options={BUDGETS} />
                <SelectInput label="Order frequency" name="frequency" value={f.values.frequency} onChange={f.set('frequency')} options={FREQUENCIES} />
                <TextInput label="Required by" name="date" type="date" value={f.values.date} onChange={f.set('date')} />

                <div className="sm:col-span-2">
                  <p className="label mb-1.5">Logo or branding brief <span className="font-normal text-ink/45">(optional)</span></p>
                  <input ref={fileRef} id="brief" type="file" accept=".png,.jpg,.jpeg,.svg,.pdf,.ai,.eps" onChange={onFile} className="sr-only" />
                  {file ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-beige bg-cream px-4 py-3 text-[14px]">
                      <span className="truncate">{file.name} <span className="text-ink/45">· {(file.size / 1024 / 1024).toFixed(1)} MB</span></span>
                      <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ''; }} aria-label="Remove file" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white"><X className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <label htmlFor="brief" className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/25 px-4 py-5 text-[14px] text-ink/65 transition hover:border-forest hover:text-forest">
                      <Upload className="h-4 w-4" /> Upload PNG, JPG, SVG or PDF (max {MAX_FILE_MB} MB)
                    </label>
                  )}
                  {fileError && <p className="error-text mt-1.5" role="alert">{fileError}</p>}
                </div>

                <TextArea className="sm:col-span-2" label="Message" name="message" value={f.values.message} onChange={f.set('message')} placeholder="Customisation, delivery location, repeat-order details…" />
                <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[12.5px] text-ink/50">See our <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.</p>
                  <button type="submit" className="btn-primary">Submit enquiry <ArrowRight className="h-4 w-4" /></button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
}
