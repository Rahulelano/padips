import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { PageHero } from '../components/ui/PageHero';
import { Reveal, WhatsAppIcon } from '../components/ui/Primitives';

import { SelectInput, TextArea, TextInput } from '../components/ui/FormField';
import { required, useForm } from '../hooks/useForm';
import { isEmail, isPhone, SITE, whatsappLink } from '../data/site';
import { api } from '../lib/api';

type Msg = { name: string; email: string; phone: string; topic: string; message: string };

export default function Contact() {
  const [sent, setSent] = useState<Msg | null>(null);
  const [saved, setSaved] = useState(false);
  const send = (m: Msg) => {
    setSent(m);
    setSaved(false);
    api('/api/enquiries', { body: { kind: 'contact', name: m.name, email: m.email, phone: m.phone, topic: m.topic, message: m.message } })
      .then(() => setSaved(true))
      .catch(() => setSaved(false));
  };
  const f = useForm<Msg>(
    { name: '', email: '', phone: '', topic: '', message: '' },
    {
      name: required('Name'),
      email: (v) => (!v.trim() ? 'Email is required' : !isEmail(v) ? 'Enter a valid email address' : undefined),
      phone: (v) => (v.trim() && !isPhone(v) ? 'Enter a valid phone number' : undefined),
      topic: required('Topic'),
      message: (v) => (!v.trim() ? 'Message is required' : v.trim().length < 10 ? 'Please write at least 10 characters' : undefined),
    },
  );
  const body = (m: Msg) => `Name: ${m.name}\nEmail: ${m.email}\nPhone: ${m.phone || '-'}\nTopic: ${m.topic}\n\n${m.message}`;

  const cards = [
    { Icon: Phone, label: 'Call us', value: SITE.phone, href: SITE.phoneHref },
    { Icon: Mail, label: 'Email us', value: SITE.email, href: `mailto:${SITE.email}` },
    { Icon: WhatsAppIcon, label: 'WhatsApp', value: 'Chat with our team', href: whatsappLink('Hello PADIPS!') },
  ].filter((c) => c.href);

  return (
    <Page title="Contact Us">
      <PageHero
        eyebrow="Contact us"
        title={<>We’d love to <em className="text-terracotta">hear from you.</em></>}
        copy="Questions about a product, an order or a gifting idea? Reach out — we’re happy to help."
        crumbs={[{ label: 'Contact' }]}
      />

      <section className="bg-ivory py-16 sm:py-24">
        <div className="container-x">
          <div className="grid gap-4 sm:grid-cols-3">
            {cards.map(({ Icon, label, value, href }, i) => (
              <Reveal key={label} delay={i * 0.08}>
                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group flex h-full items-center gap-5 rounded-2xl border border-beige bg-cream/50 p-6 transition hover:-translate-y-1 hover:border-forest/30 hover:bg-cream">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-forest text-cream transition group-hover:bg-terracotta"><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0">
                    <span className="block text-[11px] text-earth">{label}</span>
                    <span className="block break-words font-serif text-xl text-forest">{value}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
            <div className="space-y-6">
              <Reveal>
                <div className="paper relative overflow-hidden rounded-2xl p-8">
                  <h2 className="text-2xl">Visit our office</h2>
                  <div className="mt-6 space-y-5 text-[15px] text-ink/80">
                    <p className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" /><span><b className="font-medium text-forest">{SITE.company}</b><br />{SITE.address.map((l) => <span key={l} className="block">{l}</span>)}</span></p>
                    <p className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" /><span>Business hours to be confirmed — please call ahead before visiting.</span></p>
                    <p className="text-[12px] text-ink/55">GSTIN: {SITE.gstin}</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="overflow-hidden rounded-2xl border border-beige bg-cream">
                  <iframe title="PADIPS location map — Keeranatham, Coimbatore" src={SITE.mapEmbed} className="h-[300px] w-full grayscale-[40%] sepia-[15%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                </div>
                <p className="mt-2 text-[11px] text-ink/45">Map shows the Keeranatham area — exact pin to be updated.</p>
              </Reveal>
            </div>

            <Reveal delay={0.1}>
              <div className="relative overflow-hidden rounded-2xl bg-cream p-6 sm:p-10">
                <div className="relative">
                  {sent ? (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-10 text-center" role="status">
                      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage/50 text-forest"><Check className="h-7 w-7" /></span>
                      <h2 className="mt-6 text-2xl">Thank you, {sent.name.split(' ')[0]}!</h2>
                      <p className="mx-auto mt-3 max-w-md text-ink/70">{saved ? 'We have received your message and will get back to you soon. Need a faster reply? Reach us directly:' : 'Your message is ready — send it to us instantly using one of the options below.'}</p>
                      <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`${sent.topic} — website enquiry`)}&body=${encodeURIComponent(body(sent))}`} className="btn-primary"><Mail className="h-4 w-4" /> Send via Email</a>
                        {SITE.whatsapp && <a href={whatsappLink(body(sent))} target="_blank" rel="noreferrer" className="btn-outline"><WhatsAppIcon className="h-4 w-4" /> Send via WhatsApp</a>}
                      </div>
                      <button type="button" onClick={() => { setSent(null); f.reset(); }} className="mt-6 text-[12px] text-terracotta hover:underline">Write another message</button>
                    </motion.div>
                  ) : (
                    <>
                      <h2 className="text-2xl sm:text-[1.75rem]">Send us a message</h2>
                      <p className="mt-2 text-[14.5px] text-ink/65">Fields marked * are required.</p>
                      <form onSubmit={f.submit(send)} noValidate className="mt-7 grid items-start gap-x-5 gap-y-5 sm:grid-cols-2">
                        <TextInput label="Name" name="c-name" required value={f.values.name} onChange={f.set('name')} error={f.errors.name} autoComplete="name" />
                        <TextInput label="Email" name="c-email" type="email" required value={f.values.email} onChange={f.set('email')} error={f.errors.email} autoComplete="email" />
                        <TextInput label="Phone" name="c-phone" type="tel" value={f.values.phone} onChange={f.set('phone')} error={f.errors.phone} autoComplete="tel" placeholder="+91 (optional)" />
                        <SelectInput label="Topic" name="c-topic" required value={f.values.topic} onChange={f.set('topic')} error={f.errors.topic} options={['Product question', 'Order support', 'Corporate / bulk order', 'Partnership', 'Other']} />
                        <TextArea className="sm:col-span-2" label="Message" name="c-message" required value={f.values.message} onChange={f.set('message')} error={f.errors.message} placeholder="How can we help?" />
                        <div className="flex flex-col-reverse gap-4 border-t border-beige pt-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-[12px] text-ink/50">For bulk orders, visit <Link to="/corporate-solutions" className="underline">Corporate Solutions</Link>.</p>
                          <button type="submit" className="btn-primary w-full sm:w-auto"><Send className="h-4 w-4" /> Send message</button>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </Page>
  );
}
