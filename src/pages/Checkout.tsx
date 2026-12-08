import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Banknote, Check, CreditCard, Info, Lock, Smartphone } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Breadcrumb, DemoNote, WhatsAppIcon } from '../components/ui/Primitives';
import { LeafMark } from '../components/ui/Botanical';
import { SelectInput, TextInput } from '../components/ui/FormField';
import { required, useForm } from '../hooks/useForm';
import { useCart, type CartLine } from '../context/CartContext';
import { formatINR, isEmail, isPhone, SITE, whatsappLink } from '../data/site';

const STATES = ['Andhra Pradesh', 'Delhi', 'Goa', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra', 'Puducherry', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other'];

type Ship = { email: string; phone: string; name: string; address: string; city: string; state: string; pincode: string };

/**
 * DEMO CHECKOUT — collects no payment details and transmits nothing.
 * Connect a payment gateway (e.g. Razorpay) and order backend before launch.
 */
export default function Checkout() {
  const cart = useCart();
  const [pay, setPay] = useState<'upi' | 'card' | 'cod'>('upi');
  const [placed, setPlaced] = useState<{ id: string; lines: CartLine[]; total: number; name: string } | null>(null);

  const f = useForm<Ship>(
    { email: '', phone: '', name: '', address: '', city: '', state: 'Tamil Nadu', pincode: '' },
    {
      email: (v) => (!v.trim() ? 'Email is required' : !isEmail(v) ? 'Enter a valid email address' : undefined),
      phone: (v) => (!v.trim() ? 'Phone is required' : !isPhone(v) ? 'Enter a valid phone number' : undefined),
      name: required('Full name'),
      address: required('Address'),
      city: required('City'),
      state: required('State'),
      pincode: (v) => (!/^\d{6}$/.test(v.trim()) ? 'Enter a valid 6-digit PIN code' : undefined),
    },
  );

  const place = (v: Ship) => {
    setPlaced({ id: `PD-DEMO-${Date.now().toString().slice(-6)}`, lines: cart.lines, total: cart.total, name: v.name });
    cart.clear();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (placed) {
    const msg = `Hi PADIPS! I'd like to order:\n${placed.lines.map((l) => `• ${l.product.name}${l.option ? ` (${l.option})` : ''} × ${l.qty}`).join('\n')}\nTotal (demo): ${formatINR(placed.total)}`;
    return (
      <Page title="Order preview complete">
        <section className="paper relative overflow-hidden py-20 sm:py-28">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container-x max-w-2xl text-center">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest text-cream"><Check className="h-9 w-9" /></span>
            <p className="eyebrow mt-8">Demo order · {placed.id}</p>
            <h1 className="mt-3 font-serif text-5xl font-medium">Thank you, {placed.name.split(' ')[0]}!</h1>
            <p className="lead mx-auto mt-4 max-w-lg">This was a checkout preview — no payment was taken and no order was sent. To place this order today, send it to our team on WhatsApp or email.</p>
            <div className="mt-8 rounded-2xl bg-ivory p-6 text-left">
              <ul className="divide-y divide-beige">
                {placed.lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-4 py-3">
                    <img src={l.product.images[0]} alt="" className="h-14 w-12 rounded-xl object-cover" />
                    <span className="flex-1 text-[14px]"><span className="font-serif text-lg text-forest">{l.product.name}</span>{l.option && <span className="text-ink/55"> · {l.option}</span>} × {l.qty}</span>
                    <span className="text-[14px]">{formatINR(l.total)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between border-t border-beige pt-3 font-serif text-2xl text-forest"><span>Total</span><span>{formatINR(placed.total)}</span></p>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {SITE.whatsapp && <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="btn-primary"><WhatsAppIcon className="h-4 w-4" /> Order via WhatsApp</a>}
              <a href={`mailto:${SITE.email}?subject=${encodeURIComponent('Order request')}&body=${encodeURIComponent(msg)}`} className="btn-outline">Order via Email</a>
            </div>
            <Link to="/shop" className="link-u mt-8 text-[13px]">Continue shopping</Link>
          </motion.div>
        </section>
      </Page>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <Page title="Checkout">
        <section className="paper py-24 text-center">
          <div className="container-x">
            <h1 className="mt-4 font-serif text-5xl">Your bag is empty</h1>
            <p className="lead mx-auto mt-3 max-w-sm">Add a few thoughtful essentials before checking out.</p>
            <Link to="/shop" className="btn-primary mt-8">Explore the shop</Link>
          </div>
        </section>
      </Page>
    );
  }

  const PAY = [
    { id: 'upi' as const, label: 'UPI', Icon: Smartphone },
    { id: 'card' as const, label: 'Card', Icon: CreditCard },
    { id: 'cod' as const, label: 'Cash on delivery', Icon: Banknote },
  ];

  return (
    <Page title="Checkout">
      <section className="paper pb-8 pt-8">
        <div className="container-x">
          <Breadcrumb items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
          <h1 className="mt-6 font-serif text-4xl font-semibold sm:text-5xl">Checkout</h1>
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-terracotta/30 bg-ivory/80 p-4 text-[13.5px] text-ink/80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
            <p><b className="text-forest">Demo checkout.</b> No payment details are collected and nothing is transmitted. Online payments will be enabled once a payment gateway is connected.</p>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-12 sm:py-16">
        <form onSubmit={f.submit(place)} noValidate className="container-x grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-14">
          <div className="space-y-10">
            <fieldset>
              <legend className="flex items-center gap-3 font-serif text-2xl text-forest"><span className="grid h-9 w-9 place-items-center rounded-full bg-forest font-sans text-sm text-cream">1</span> Contact</legend>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextInput label="Email" name="co-email" type="email" required value={f.values.email} onChange={f.set('email')} error={f.errors.email} autoComplete="email" />
                <TextInput label="Phone" name="co-phone" type="tel" required value={f.values.phone} onChange={f.set('phone')} error={f.errors.phone} autoComplete="tel" placeholder="+91" />
              </div>
            </fieldset>

            <fieldset>
              <legend className="flex items-center gap-3 font-serif text-2xl text-forest"><span className="grid h-9 w-9 place-items-center rounded-full bg-forest font-sans text-sm text-cream">2</span> Shipping address</legend>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextInput className="sm:col-span-2" label="Full name" name="co-name" required value={f.values.name} onChange={f.set('name')} error={f.errors.name} autoComplete="name" />
                <TextInput className="sm:col-span-2" label="Address" name="co-address" required value={f.values.address} onChange={f.set('address')} error={f.errors.address} autoComplete="street-address" placeholder="House no., street, area" />
                <TextInput label="City" name="co-city" required value={f.values.city} onChange={f.set('city')} error={f.errors.city} autoComplete="address-level2" />
                <SelectInput label="State" name="co-state" required value={f.values.state} onChange={f.set('state')} error={f.errors.state} options={STATES} />
                <TextInput label="PIN code" name="co-pin" required value={f.values.pincode} onChange={f.set('pincode')} error={f.errors.pincode} autoComplete="postal-code" />
              </div>
            </fieldset>

            <fieldset>
              <legend className="flex items-center gap-3 font-serif text-2xl text-forest"><span className="grid h-9 w-9 place-items-center rounded-full bg-forest font-sans text-sm text-cream">3</span> Payment</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Payment method">
                {PAY.map(({ id, label, Icon }) => (
                  <button key={id} type="button" role="radio" aria-checked={pay === id} onClick={() => setPay(id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-[14px] transition ${pay === id ? 'border-forest bg-cream text-forest' : 'border-beige hover:border-forest/40'}`}>
                    <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${pay === id ? 'border-forest' : 'border-earth/40'}`}>{pay === id && <span className="h-2 w-2 rounded-full bg-forest" />}</span>
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
              </div>
              <div className="paper mt-4 flex items-start gap-3 rounded-2xl p-5 text-[13.5px] text-ink/75">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <p>{pay === 'cod' ? 'Cash on delivery availability will be confirmed at launch.' : `${pay === 'upi' ? 'UPI' : 'Card'} payments will be handled securely by a payment gateway once connected. This demo never asks for ${pay === 'upi' ? 'UPI IDs' : 'card numbers'}.`}</p>
              </div>
            </fieldset>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="paper rounded-2xl p-7">
              <h2 className="flex items-center gap-2 text-2xl"><LeafMark className="h-5 w-5 text-terracotta" /> Your order</h2>
              <ul className="mt-5 max-h-[320px] space-y-4 overflow-y-auto pr-1">
                {cart.lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-4">
                    <span className="relative">
                      <img src={l.product.images[0]} alt="" className="h-16 w-14 rounded-xl object-cover" />
                      <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-forest px-1 text-[10px] text-cream">{l.qty}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-lg text-forest">{l.product.name}</span>
                      {l.option && <span className="block text-[12px] text-ink/55">{l.option}</span>}
                    </span>
                    <span className="text-[14px]">{formatINR(l.total)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-6 space-y-3 border-t border-beige pt-5 text-[15px]">
                <div className="flex justify-between"><dt className="text-ink/65">Subtotal</dt><dd>{formatINR(cart.subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-ink/65">Shipping</dt><dd>{cart.shipping ? formatINR(cart.shipping) : 'Free'}</dd></div>
                <div className="flex justify-between border-t border-beige pt-4 font-serif text-2xl text-forest"><dt>Total</dt><dd>{formatINR(cart.total)}</dd></div>
              </dl>
              <button type="submit" className="btn-primary mt-6 w-full"><Lock className="h-4 w-4" /> Place demo order</button>
              <DemoNote className="mt-3 text-center" />
              <p className="mt-3 text-center text-[12px] text-ink/50">By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/return-policy" className="underline">Return Policy</Link>.</p>
            </div>
          </aside>
        </form>
      </section>
    </Page>
  );
}
