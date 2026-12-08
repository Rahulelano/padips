/**
 * PADIPS voice / chat assistant.
 *
 * Browser (speech-to-text) → POST /api/agent/chat → Claude (with PADIPS catalogue + tools) → reply text + UI actions
 * → browser speaks it (browser voice, or /api/agent/tts with Google Cloud TTS when GOOGLE_TTS_API_KEY is set).
 *
 * Tools Claude can call:
 *   add_to_cart       → browser adds the product to the cart
 *   open_page         → browser navigates (product page, quote form, contact …)
 *   save_lead         → saved as an enquiry in MongoDB + emailed to the admin
 *   whatsapp_handoff  → browser offers a WhatsApp button with a summary
 */
import { Router } from 'express';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import Anthropic from '@anthropic-ai/sdk';
import { Category, ChatSession, Enquiry, Product, Setting } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { ah } from '../util.js';
import { notifyEnquiry } from './misc.js';

const MODEL = process.env.AGENT_MODEL || 'claude-opus-5-5';
const MAX_TURNS = 30; // per conversation
const MAX_TOOL_ROUNDS = 4; // per customer message
const LANGS = { 'en-IN': 'English', 'ta-IN': 'Tamil', 'hi-IN': 'Hindi', 'ml-IN': 'Malayalam', 'te-IN': 'Telugu', 'kn-IN': 'Kannada' };

// Credentials: ANTHROPIC_API_KEY in server/.env (or an `ant auth login` profile on a dev machine).
let client;
const claude = () => (client ??= new Anthropic());

/* ---------------- System prompt (frozen per conversation) ---------------- */
const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

async function buildSystemPrompt() {
  const [settings, cats, prods] = await Promise.all([
    Setting.findOne({ key: 'site' }).lean(),
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Product.find({ published: true }).sort({ popularity: -1, slug: 1 }).lean(),
  ]);
  const s = settings || {};
  const name = s.agentName || 'Padi';
  const catName = Object.fromEntries(cats.map((c) => [c.slug, c.name]));

  const catalogue = prods
    .map((p) => {
      const price = p.quote ? 'price on request (quotation only — cannot be added to cart)' : p.salePrice ? `${inr(p.salePrice)} (sale, regular ${inr(p.price)})` : inr(p.price);
      const specs = Object.entries(p.specs instanceof Map ? Object.fromEntries(p.specs) : p.specs || {}).map(([k, v]) => `${k}: ${v}`).join('; ');
      const opts = (p.options || []).map((o) => `${o.name}: ${o.values.join(' / ')}`).join('; ');
      return [
        `- slug: ${p.slug}`,
        `  name: ${p.name}`,
        `  category: ${catName[p.category] || p.category}`,
        `  price: ${price}`,
        `  stock: ${p.inStock ? 'in stock' : 'sold out'}`,
        p.short && `  summary: ${p.short}`,
        specs && `  specs: ${specs}`,
        opts && `  options: ${opts}`,
        p.features?.length && `  features: ${p.features.join('; ')}`,
      ].filter(Boolean).join('\n');
    })
    .join('\n');

  return `You are ${name}, the friendly voice assistant on the PADIPS website (padips.co.in). PADIPS, by Dine Areca Pvt Ltd (Coimbatore, Tamil Nadu), makes sustainable stationery and lifestyle products from recycled paper and Areca palm: notebooks, planners, pens and pencils, recycled copier paper, stationery kits, eco accessories and corporate gift sets. Bulk, corporate, school and institutional orders are welcome.

How you speak
- Your replies are read aloud by a text-to-speech voice. Keep them short and natural: usually one to three sentences, at most about 60 words. No markdown, bullet points, emojis, tables or URLs.
- Reply in the language the customer uses (Tamil in Tamil script, Hindi in Devanagari, and so on). Product names may stay in English. The <customer_language> tag gives the language selected in the widget; if the customer clearly speaks another language, follow the customer.
- Say prices like "₹469". Ask one question at a time.

What you know
- Answer only from the store information and catalogue below. If something is not listed (an exact size, delivery date, a discount, stock at a location), say you are not sure and offer to connect the customer with the team on WhatsApp or take their details.
- Never invent products, prices, offers or policies.${s.showDemoNotice !== false ? '\n- Prices on the site are provisional until PADIPS confirms them; mention this briefly if a customer is deciding based on price.' : ''}

What you can do (tools)
- add_to_cart: when the customer asks to buy or add an in-stock product with a price. Confirm which product (and option, if it has options) before adding. Never add "price on request" items.
- open_page: show a product page (/product/<slug>), a category (/collections/<slug>), the shop (/shop), the cart (/cart), the quote form (/corporate-solutions#quote) or contact page (/contact) when it helps.
- save_lead: for bulk, corporate, custom-branding or institutional enquiries, or when the customer wants a call back. Collect name and phone number first (email and organisation if offered), repeat the details back, and save only after the customer agrees.
- whatsapp_handoff: when the customer wants to talk to a person, or you cannot help.
After a tool runs, tell the customer what happened in one short sentence.

Store information
- Phone: ${s.phone || '+91 9677889127'} · Email: ${s.email || 'dineareca@gmail.com'} · WhatsApp available
- Address: ${(s.address?.length ? s.address : ['Keeranatham, Coimbatore – 641035, Tamil Nadu, India']).join(' ')}
- Shipping: free above ${inr(s.freeShippingThreshold ?? 999)}, otherwise a flat ${inr(s.flatShipping ?? 79)}.
- Corporate solutions: custom-branded notebooks, planners and gift sets, office supplies, school and institutional supplies, bulk procurement — handled through a quotation.
${s.agentKnowledge ? `\nAdditional notes from the PADIPS team\n${s.agentKnowledge}\n` : ''}
Categories
${cats.map((c) => `- ${c.name} (/collections/${c.slug})${c.short ? `: ${c.short}` : ''}`).join('\n')}

Catalogue
${catalogue}`;
}

/* ---------------- Tools ---------------- */
const TOOLS = [
  {
    name: 'add_to_cart',
    description: 'Add an in-stock, priced product to the customer’s cart on the website. Use only after the customer confirms the product.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Product slug from the catalogue' },
        quantity: { type: 'integer', description: 'Number of units, 1-50' },
        option: { type: 'string', description: 'Chosen option value (e.g. "Forest Green"), or an empty string if the product has no options' },
      },
      required: ['slug', 'quantity', 'option'],
      additionalProperties: false,
    },
  },
  {
    name: 'open_page',
    description: 'Open a page of the PADIPS website for the customer, such as a product page, category, cart, quote form or contact page.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'Site path, e.g. /product/monthly-planner, /collections/pens-pencils, /cart, /corporate-solutions#quote, /contact' } },
      required: ['path'],
      additionalProperties: false,
    },
  },
  {
    name: 'save_lead',
    description: 'Save the customer’s contact details and requirement so the PADIPS team can follow up (bulk/corporate quotes, call-backs). Use only after the customer agrees.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string', description: 'Empty string if not given' },
        organisation: { type: 'string', description: 'Company, school or institution; empty string if not given' },
        requirement: { type: 'string', description: 'What they need: products, quantities, branding, timeline' },
        kind: { type: 'string', enum: ['quote', 'callback'] },
      },
      required: ['name', 'phone', 'email', 'organisation', 'requirement', 'kind'],
      additionalProperties: false,
    },
  },
  {
    name: 'whatsapp_handoff',
    description: 'Offer the customer a button to continue the conversation with the PADIPS team on WhatsApp.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: { summary: { type: 'string', description: 'One-line summary of what the customer needs, in English, to prefill the WhatsApp message' } },
      required: ['summary'],
      additionalProperties: false,
    },
  },
];

const PATH_OK = /^\/(?:$|shop$|cart$|contact$|about$|sustainability$|faq$|blog(?:\/[a-z0-9-]+)?$|corporate-solutions(?:#quote)?$|product\/[a-z0-9-]+$|collections\/[a-z0-9-]+$)/;

/** Runs one tool call. Returns the text result for Claude and, optionally, an action for the browser. */
async function runTool(name, input, session, lang) {
  switch (name) {
    case 'add_to_cart': {
      const p = await Product.findOne({ slug: String(input.slug), published: true }).lean();
      if (!p) return { result: `No product with slug "${input.slug}".`, error: true };
      if (p.quote) return { result: `${p.name} is price-on-request only; offer the quote form or save_lead instead.`, error: true };
      if (!p.inStock) return { result: `${p.name} is sold out.`, error: true };
      const qty = Math.min(50, Math.max(1, Math.round(Number(input.quantity) || 1)));
      const opt = String(input.option || '').trim();
      const optDef = p.options?.[0];
      if (optDef && opt && !optDef.values.includes(opt)) return { result: `"${opt}" is not an option. Options for ${optDef.name}: ${optDef.values.join(', ')}.`, error: true };
      const option = optDef ? opt || optDef.values[0] : '';
      return { result: `Added ${qty} × ${p.name}${option ? ` (${option})` : ''} to the cart.`, action: { type: 'add_to_cart', slug: p.slug, quantity: qty, option } };
    }
    case 'open_page': {
      const path = String(input.path || '').trim();
      if (!PATH_OK.test(path)) return { result: `"${path}" is not a page you can open.`, error: true };
      return { result: `Opened ${path}.`, action: { type: 'navigate', path } };
    }
    case 'save_lead': {
      const phone = String(input.phone || '').trim();
      if (!String(input.name || '').trim() || phone.replace(/\D/g, '').length < 8) return { result: 'A name and a valid phone number are needed before saving.', error: true };
      const doc = await Enquiry.create({
        kind: 'agent',
        name: String(input.name).slice(0, 120),
        phone: phone.slice(0, 40),
        email: String(input.email || '').slice(0, 160),
        organisation: String(input.organisation || '').slice(0, 160),
        topic: input.kind === 'quote' ? 'Quote request (voice assistant)' : 'Call-back request (voice assistant)',
        message: String(input.requirement || '').slice(0, 5000),
        fields: { Language: LANGS[lang] || lang, Conversation: String(session._id) },
      });
      session.leadId = doc._id;
      notifyEnquiry(doc);
      return { result: 'Saved. The PADIPS team will contact the customer soon.', action: { type: 'lead_saved' } };
    }
    case 'whatsapp_handoff':
      return { result: 'WhatsApp button shown to the customer.', action: { type: 'whatsapp', text: `Hi PADIPS, ${String(input.summary || '').slice(0, 300)}` } };
    default:
      return { result: `Unknown tool ${name}.`, error: true };
  }
}

/* ---------------- Routes ---------------- */
const r = Router();
const chatLimiter = rateLimit({ windowMs: 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false, message: { error: 'You are sending messages too quickly. Please wait a moment.' } });

r.get('/config', ah(async (_req, res) => {
  const s = (await Setting.findOne({ key: 'site' }).lean()) || {};
  res.json({
    enabled: s.agentEnabled !== false,
    name: s.agentName || 'Padi',
    greeting: s.agentGreeting || 'Vanakkam! I am Padi, the PADIPS assistant. Ask me about our eco-friendly stationery, prices or bulk orders — in Tamil or English.',
    tts: !!process.env.GOOGLE_TTS_API_KEY,
  });
}));

r.post('/chat', chatLimiter, ah(async (req, res) => {
  const { sessionId, key, page } = req.body || {};
  const text = String(req.body?.message || '').trim().slice(0, 800);
  const lang = LANGS[req.body?.lang] ? req.body.lang : 'en-IN';
  if (!text) return res.status(400).json({ error: 'Message is empty.' });

  const settings = await Setting.findOne({ key: 'site' }).lean();
  if (settings?.agentEnabled === false) return res.status(503).json({ error: 'The assistant is switched off.' });

  let session = sessionId ? await ChatSession.findById(sessionId).select('+key').catch(() => null) : null;
  if (session && session.key !== key) session = null;
  if (!session) {
    session = new ChatSession({ key: crypto.randomBytes(18).toString('hex'), system: await buildSystemPrompt(), lang, page, ip: req.ip, userAgent: String(req.get('user-agent') || '').slice(0, 200), user: req.user?._id });
  }
  if (session.turns >= MAX_TURNS) return res.status(429).json({ error: 'This conversation is getting long — please start a new chat or contact us on WhatsApp.' });

  // The conversation is only ever appended to (never edited), so earlier turns stay valid and cached.
  const messages = [...session.messages];
  messages.push({ role: 'user', content: [{ type: 'text', text: `<customer_language>${LANGS[lang]}</customer_language>` }, { type: 'text', text }] });
  session.transcript.push({ role: 'user', text, at: new Date() });

  const actions = [];
  let reply = '';
  try {
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const response = await claude().beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default', // if a request is declined, the API retries it on a fallback model
        output_config: { effort: 'low' }, // quick conversational replies
        cache_control: { type: 'ephemeral' },
        system: [{ type: 'text', text: session.system, cache_control: { type: 'ephemeral' } }],
        tools: TOOLS,
        messages,
      });
      session.inputTokens += (response.usage.input_tokens || 0) + (response.usage.cache_read_input_tokens || 0) + (response.usage.cache_creation_input_tokens || 0);
      session.outputTokens += response.usage.output_tokens || 0;
      messages.push({ role: 'assistant', content: response.content });

      const said = response.content.filter((b) => b.type === 'text').map((b) => b.text).join(' ').trim();
      if (said) reply = said;

      if (response.stop_reason === 'refusal') {
        reply = 'Sorry, I can’t help with that. I can tell you about PADIPS products, prices and bulk orders, or connect you with our team.';
        break;
      }
      if (response.stop_reason !== 'tool_use') break;

      const results = [];
      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;
        const out = await runTool(block.name, block.input || {}, session, lang).catch((e) => ({ result: `Tool failed: ${e.message}`, error: true }));
        if (out.action) actions.push(out.action);
        results.push({ type: 'tool_result', tool_use_id: block.id, content: out.result, ...(out.error ? { is_error: true } : {}) });
      }
      messages.push({ role: 'user', content: results });
    }
  } catch (err) {
    if (err instanceof Anthropic.CredentialsError || err instanceof Anthropic.AuthenticationError) {
      console.error('[agent] Claude credentials missing or invalid — set ANTHROPIC_API_KEY in server/.env');
      return res.status(503).json({ error: 'The assistant is not configured yet. Please contact us on WhatsApp.', unavailable: true });
    }
    // Out of Anthropic credits arrives as a 400 with no dedicated error class — retrying won't help, so say so clearly.
    if (err instanceof Anthropic.BadRequestError && /credit balance/i.test(err.message)) {
      console.error('[agent] Anthropic credit balance is empty — add credits at platform.claude.com → Billing. The assistant is unavailable until then.');
      return res.status(503).json({ error: 'The assistant is unavailable right now. Please chat with our team on WhatsApp.', unavailable: true });
    }
    if (err instanceof Anthropic.RateLimitError) return res.status(503).json({ error: 'The assistant is busy right now. Please try again in a moment.' });
    if (err instanceof Anthropic.APIConnectionError) return res.status(502).json({ error: 'The assistant could not be reached. Please try again.' });
    if (err instanceof Anthropic.APIError) {
      console.error('[agent] Claude API error', err.status, err.message);
      return res.status(502).json({ error: 'The assistant could not answer just now. Please try again.' });
    }
    throw err;
  }

  // A tool round left unanswered (limit reached) would break the next turn — close it with a short text turn.
  if (messages.at(-1)?.role === 'user') {
    messages.push({ role: 'assistant', content: [{ type: 'text', text: reply || 'Done.' }] });
  }
  if (!reply) reply = actions.length ? 'Done!' : 'Sorry, could you say that again?';

  session.messages = messages;
  session.markModified('messages');
  session.transcript.push({ role: 'assistant', text: reply, at: new Date() });
  session.turns += 1;
  await session.save();
  res.json({ sessionId: session._id, key: session.key, reply, actions });
}));

/** Natural voices via Google Cloud Text-to-Speech (optional). Without a key the browser's own voice is used. */
const ttsLimiter = rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
r.post('/tts', ttsLimiter, ah(async (req, res) => {
  const key = process.env.GOOGLE_TTS_API_KEY;
  if (!key) return res.status(204).end();
  const text = String(req.body?.text || '').slice(0, 900);
  const lang = LANGS[req.body?.lang] ? req.body.lang : 'en-IN';
  if (!text) return res.status(400).json({ error: 'No text.' });
  const g = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: lang, ssmlGender: 'FEMALE' }, audioConfig: { audioEncoding: 'MP3', speakingRate: 1.0 } }),
  });
  if (!g.ok) {
    console.error('[agent] TTS failed', g.status, (await g.text()).slice(0, 200));
    return res.status(204).end();
  }
  const { audioContent } = await g.json();
  res.type('audio/mpeg').send(Buffer.from(audioContent, 'base64'));
}));

/* ---------------- Admin: conversation logs ---------------- */
r.get('/sessions', requireAdmin, ah(async (_req, res) => {
  const items = await ChatSession.find().sort({ updatedAt: -1 }).limit(300).select('transcript lang page turns leadId inputTokens outputTokens createdAt updatedAt').lean();
  res.json({ items: items.map((s) => ({ ...s, preview: s.transcript.find((t) => t.role === 'user')?.text || '', transcript: undefined })) });
}));
r.get('/sessions/:id', requireAdmin, ah(async (req, res) => {
  const s = await ChatSession.findById(req.params.id).select('transcript lang page turns leadId inputTokens outputTokens ip userAgent createdAt updatedAt').lean();
  if (!s) return res.status(404).json({ error: 'Conversation not found.' });
  res.json({ session: s });
}));
r.delete('/sessions/:id', requireAdmin, ah(async (req, res) => {
  await ChatSession.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

export default r;
