import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Mic, MicOff, RotateCcw, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useCart } from '../../context/CartContext';
import { whatsappLink } from '../../data/site';
import { WhatsAppIcon } from '../ui/Primitives';

/* ---------- Types ---------- */
type Action = { type: 'add_to_cart'; slug: string; quantity: number; option: string } | { type: 'navigate'; path: string } | { type: 'whatsapp'; text: string } | { type: 'lead_saved' };
type Msg = { role: 'user' | 'assistant'; text: string; whatsapp?: string; note?: string };
type Config = { enabled: boolean; name: string; greeting: string; tts: boolean };
type Saved = { sessionId?: string; key?: string; msgs: Msg[]; lang: string };

const LANGS = [
  { code: 'en-IN', label: 'English' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'ml-IN', label: 'മലയാളം' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ' },
];
const STORE = 'padips:assistant';

// Browser speech recognition (Chrome, Edge, Safari, Android). Typed loosely — not in TS's DOM lib.
type Recognition = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; abort(): void; onresult: ((e: any) => void) | null; onend: (() => void) | null; onerror: ((e: any) => void) | null };
const SR: (new () => Recognition) | undefined = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : undefined;

const load = (): Saved => {
  try {
    return { lang: 'en-IN', msgs: [], ...JSON.parse(sessionStorage.getItem(STORE) || '{}') };
  } catch {
    return { lang: 'en-IN', msgs: [] };
  }
};

/** Floating launchers hide while the page scrolls and over the footer (same rule as the WhatsApp button). */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const footerVisible = () => {
      const f = document.querySelector('footer');
      return !!f && f.getBoundingClientRect().top < window.innerHeight - 40;
    };
    const on = () => {
      setHidden(true);
      clearTimeout(t);
      t = setTimeout(() => setHidden(footerVisible()), 700);
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); clearTimeout(t); };
  }, []);
  return hidden;
}

export function VoiceAssistant() {
  const [config, setConfig] = useState<Config | null>(null);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<Saved>(load);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(() => localStorage.getItem('padips:assistant:voice') !== 'off');
  const [error, setError] = useState('');
  const hidden = useHideOnScroll();
  const cart = useCart();
  const navigate = useNavigate();
  const recRef = useRef<Recognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const handsFree = useRef(false); // last message was spoken → listen again after the reply
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    api<Config>('/api/agent/config').then(setConfig).catch(() => setConfig(null));
  }, []);
  useEffect(() => sessionStorage.setItem(STORE, JSON.stringify(state)), [state]);
  useEffect(() => localStorage.setItem('padips:assistant:voice', voiceOn ? 'on' : 'off'), [voiceOn]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [state.msgs, busy, open]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    audioRef.current?.pause();
    audioRef.current = null;
    setSpeaking(false);
  }, []);
  const stopListening = useCallback(() => {
    recRef.current?.abort();
    recRef.current = null;
    setListening(false);
  }, []);
  useEffect(() => {
    if (!open) {
      handsFree.current = false;
      stopListening();
      stopSpeaking();
    }
  }, [open, stopListening, stopSpeaking]);

  /* ----- Text to speech: Google voice via the server when configured, else the browser's voice ----- */
  const speak = useCallback(
    async (text: string, lang: string, then?: () => void) => {
      if (!voiceOn || !text) return then?.();
      stopSpeaking();
      const done = () => { setSpeaking(false); then?.(); };
      if (config?.tts) {
        try {
          const res = await fetch('/api/agent/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, lang }) });
          if (res.status === 200) {
            const audio = new Audio(URL.createObjectURL(await res.blob()));
            audioRef.current = audio;
            audio.onended = done;
            audio.onerror = done;
            setSpeaking(true);
            await audio.play();
            return;
          }
        } catch {
          /* fall through to the browser voice */
        }
      }
      const synth = window.speechSynthesis;
      if (!synth) return then?.();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const base = lang.slice(0, 2);
      const voice = synth.getVoices().find((v) => v.lang === lang) || synth.getVoices().find((v) => v.lang.startsWith(base));
      if (voice) u.voice = voice;
      else if (base !== 'en') return then?.(); // no voice for this language on this device — the text is still shown
      u.rate = 1;
      u.onend = done;
      u.onerror = done;
      setSpeaking(true);
      synth.speak(u);
    },
    [voiceOn, config?.tts, stopSpeaking],
  );

  const runActions = useCallback(
    (actions: Action[]) => {
      let whatsapp: string | undefined;
      let note: string | undefined;
      for (const a of actions) {
        if (a.type === 'add_to_cart') cart.add(a.slug, a.quantity, a.option || undefined, false);
        else if (a.type === 'navigate') navigate(a.path);
        else if (a.type === 'whatsapp') whatsapp = whatsappLink(a.text);
        else if (a.type === 'lead_saved') note = 'Details sent to the PADIPS team';
      }
      return { whatsapp, note };
    },
    [cart, navigate],
  );

  /* ----- Send a message ----- */
  const send = useCallback(
    async (raw: string, viaVoice = false) => {
      const text = raw.trim();
      if (!text || busy) return;
      handsFree.current = viaVoice;
      stopSpeaking();
      setError('');
      setInput('');
      setState((s) => ({ ...s, msgs: [...s.msgs, { role: 'user', text }] }));
      setBusy(true);
      try {
        const r = await api<{ sessionId: string; key: string; reply: string; actions: Action[] }>('/api/agent/chat', {
          body: { message: text, sessionId: state.sessionId, key: state.key, lang: state.lang, page: window.location.pathname },
        });
        const extra = runActions(r.actions);
        setState((s) => ({ ...s, sessionId: r.sessionId, key: r.key, msgs: [...s.msgs, { role: 'assistant', text: r.reply, ...extra }] }));
        speak(r.reply, state.lang, () => {
          if (handsFree.current && openRef.current) startListening(); // eslint-disable-line @typescript-eslint/no-use-before-define
        });
      } catch (e) {
        setError((e as Error).message);
        handsFree.current = false;
      } finally {
        setBusy(false);
      }
    },
    [busy, state.sessionId, state.key, state.lang, runActions, speak, stopSpeaking], // eslint-disable-line react-hooks/exhaustive-deps
  );

  /* ----- Speech to text ----- */
  const startListening = useCallback(() => {
    if (!SR) return;
    stopSpeaking();
    recRef.current?.abort();
    const rec = new SR();
    rec.lang = state.lang;
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      setInput(finalText || interim);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setError('Microphone access was blocked. Allow the mic in your browser settings, or type your question.');
      else if (e.error !== 'no-speech' && e.error !== 'aborted') setError('I could not hear that clearly — please try again.');
      handsFree.current = false;
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      if (finalText.trim()) send(finalText, true);
    };
    recRef.current = rec;
    setError('');
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }, [state.lang, send, stopSpeaking]);

  const reset = () => {
    stopListening();
    stopSpeaking();
    setState((s) => ({ lang: s.lang, msgs: [] }));
    setError('');
  };

  if (!config?.enabled) return null;
  const greeting: Msg = { role: 'assistant', text: config.greeting };
  const msgs = [greeting, ...state.msgs];

  return (
    <>
      {/* Launcher — sits above the WhatsApp button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: hidden ? 0 : 1, scale: 1, y: hidden ? 16 : 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setOpen(true)}
            aria-label={`Talk to ${config.name}, the PADIPS voice assistant`}
            tabIndex={hidden ? -1 : 0}
            className={`fixed bottom-[76px] right-4 z-30 flex h-12 items-center gap-2 rounded-full bg-terracotta pl-3.5 pr-3.5 text-ivory shadow-soft ring-4 ring-ivory transition-colors hover:bg-terracotta-600 sm:bottom-[92px] sm:right-5 sm:h-14 sm:pl-4 sm:pr-5 ${hidden ? 'pointer-events-none' : ''}`}
          >
            <span className="relative grid place-items-center">
              <Mic className="h-5 w-5" />
              <span className="absolute inset-0 animate-ping rounded-full bg-ivory/30" aria-hidden />
            </span>
            <span className="hidden text-[14px] font-semibold sm:inline">Ask {config.name}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label={`${config.name} — PADIPS assistant`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-2 bottom-2 z-[60] flex max-h-[min(640px,calc(100dvh-16px))] flex-col overflow-hidden rounded-3xl border border-beige bg-ivory shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[390px]"
          >
            <header className="flex items-center gap-3 bg-forest px-4 py-3 text-cream">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream/15 ${speaking || listening ? 'animate-pulse' : ''}`}><Sparkles className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight">{config.name}</p>
                <p className="text-[12px] text-cream/70">{listening ? 'Listening…' : speaking ? 'Speaking…' : busy ? 'Thinking…' : 'PADIPS voice assistant'}</p>
              </div>
              <select
                value={state.lang}
                onChange={(e) => setState((s) => ({ ...s, lang: e.target.value }))}
                aria-label="Language"
                className="rounded-lg border border-cream/25 bg-forest-800 px-2 py-1.5 text-[12.5px] text-cream outline-none"
              >
                {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
              <button type="button" onClick={() => { if (voiceOn) stopSpeaking(); setVoiceOn(!voiceOn); }} aria-label={voiceOn ? 'Mute voice replies' : 'Turn on voice replies'} title={voiceOn ? 'Voice replies on' : 'Voice replies off'} className="rounded-lg p-1.5 hover:bg-cream/10">
                {voiceOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-lg p-1.5 hover:bg-cream/10"><X className="h-5 w-5" /></button>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${m.role === 'user' ? 'rounded-br-md bg-forest text-cream' : 'rounded-bl-md border border-beige bg-white text-ink'}`}>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    {m.whatsapp && (
                      <a href={m.whatsapp} target="_blank" rel="noreferrer" className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-[#1f8a4c] px-3.5 py-1.5 text-[13px] font-medium text-white"><WhatsAppIcon className="h-4 w-4" /> Continue on WhatsApp</a>
                    )}
                    {m.note && <p className="mt-2 rounded-lg bg-sage/30 px-2.5 py-1 text-[12.5px] text-forest">✓ {m.note}</p>}
                    {m.role === 'assistant' && i > 0 && voiceOn && (
                      <button type="button" onClick={() => speak(m.text, state.lang)} className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-ink/45 hover:text-forest"><Volume2 className="h-3.5 w-3.5" /> Play</button>
                    )}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex justify-start"><div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-beige bg-white px-3.5 py-2.5 text-[13.5px] text-ink/55"><Loader2 className="h-4 w-4 animate-spin" /> {config.name} is thinking…</div></div>
              )}
              {state.msgs.length === 0 && !busy && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Show me eco notebooks', 'நோட்புக் விலை என்ன?', 'Bulk order for my office', 'Corporate gift sets'].map((q) => (
                    <button key={q} type="button" onClick={() => send(q)} className="rounded-full border border-beige bg-white px-3 py-1.5 text-[13px] text-forest hover:border-forest">{q}</button>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="mx-4 mb-2 rounded-xl bg-terracotta/10 px-3 py-2 text-[13px] text-terracotta-600" role="alert">
                <p>{error}</p>
                {whatsappLink('') && (
                  <a href={whatsappLink(`Hi PADIPS, ${state.msgs.filter((m) => m.role === 'user').slice(-1)[0]?.text ?? 'I have a question.'}`)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#1f8a4c] px-3 py-1.5 text-[12.5px] font-medium text-white">
                    <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
                  </a>
                )}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 border-t border-beige bg-white p-3">
              <button type="button" onClick={reset} title="New chat" aria-label="Start a new chat" className="grid h-11 w-9 shrink-0 place-items-center rounded-full text-ink/40 hover:text-forest"><RotateCcw className="h-4 w-4" /></button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
                rows={1}
                maxLength={800}
                placeholder={listening ? 'Listening…' : SR ? 'Type or tap the mic…' : 'Type your question…'}
                aria-label="Your message"
                className="max-h-28 min-h-[44px] flex-1 resize-none rounded-2xl border border-beige bg-ivory px-3.5 py-2.5 text-[14.5px] outline-none focus:border-forest"
              />
              {SR && (
                <button
                  type="button"
                  onClick={() => (listening ? stopListening() : startListening())}
                  disabled={busy}
                  aria-label={listening ? 'Stop listening' : 'Speak your question'}
                  className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition disabled:opacity-40 ${listening ? 'bg-terracotta text-white' : 'bg-cream text-forest hover:bg-beige'}`}
                >
                  {listening && <span className="absolute inset-0 animate-ping rounded-full bg-terracotta/40" aria-hidden />}
                  {listening ? <MicOff className="relative h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>
              )}
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest text-white transition hover:bg-forest-800 disabled:opacity-40"><Send className="h-4 w-4" /></button>
            </form>
            <p className="bg-white px-4 pb-2 text-center text-[10.5px] text-ink/40">AI assistant — answers may be imperfect. Prices confirmed by PADIPS.</p>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
