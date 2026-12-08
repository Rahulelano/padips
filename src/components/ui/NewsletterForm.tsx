import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { isEmail } from '../../data/site';
import { useLocalStorage } from '../../hooks/useLocalStorage';

/** Newsletter signup with validation. Stores subscribers locally until an email provider is connected. */
export function NewsletterForm({ dark = false, compact = false, pill = false }: { dark?: boolean; compact?: boolean; pill?: boolean }) {
  const solid = dark && pill;
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [, setList] = useLocalStorage<string[]>('padips:newsletter', []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setError('Please enter your email address.');
    if (!isEmail(email)) return setError('Please enter a valid email address.');
    setError('');
    setList((l) => Array.from(new Set([...l, email.trim().toLowerCase()])));
    setDone(true);
    setEmail('');
  };

  if (done)
    return (
      <div className={`flex items-center gap-3 rounded-full px-5 py-3.5 ${dark ? 'bg-cream/10 text-cream' : 'bg-sage/30 text-forest'}`} role="status">
        <Check className="h-4 w-4" /> <span className="text-sm">Thank you — you’re on the list. Stay thoughtful.</span>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div
        className={`flex items-center gap-2 rounded-full border p-1.5 transition focus-within:ring-4 ${
          solid ? 'border-transparent bg-ivory focus-within:ring-cream/20' : dark ? 'border-cream/25 bg-cream/5 focus-within:ring-cream/10' : 'border-beige bg-ivory focus-within:ring-sage/25'
        } ${error ? '!border-terracotta' : ''}`}
      >
        <label htmlFor={compact ? 'nl-footer' : 'nl-main'} className="sr-only">Email address</label>
        <input
          id={compact ? 'nl-footer' : 'nl-main'}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-invalid={!!error}
          className={`min-w-0 flex-1 bg-transparent px-4 text-[15px] focus:outline-none ${compact ? 'py-2' : 'py-2.5'} ${dark && !solid ? 'text-cream placeholder:text-cream/45' : 'text-ink placeholder:text-ink/40'}`}
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className={`flex shrink-0 items-center gap-2 rounded-full ${compact ? 'h-10 w-10 justify-center' : 'px-6 py-3'} text-[12px] font-medium transition ${
            dark && !solid ? 'bg-cream text-forest hover:bg-sage' : 'bg-forest text-cream hover:bg-terracotta'
          }`}
        >
          {!compact && <span>Subscribe</span>}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {error && <p className={`mt-2 pl-5 text-[12px] ${dark ? 'text-terracotta-300' : 'text-terracotta-600'}`} role="alert">{error}</p>}
    </form>
  );
}
