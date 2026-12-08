import nodemailer from 'nodemailer';

/**
 * Email via Nodemailer (any SMTP: Gmail app password, Zoho, Brevo, Hostinger, SES …).
 * If SMTP_HOST is not set, emails are logged to the console instead of sent, so
 * development and forms keep working without a mail server.
 */
const {
  SMTP_HOST, SMTP_PORT = '587', SMTP_SECURE, SMTP_USER, SMTP_PASS,
  MAIL_FROM, ADMIN_NOTIFY_EMAIL, SITE_URL = 'http://localhost:5173',
} = process.env;

export const mailEnabled = !!SMTP_HOST;
const transport = mailEnabled
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE ? SMTP_SECURE === 'true' : Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    })
  : null;

const FROM = MAIL_FROM || (SMTP_USER ? `PADIPS <${SMTP_USER}>` : 'PADIPS <no-reply@padips.co.in>');
export const adminInbox = () => ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || '';

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Branded HTML wrapper (inline styles — email clients ignore <style>). */
function layout(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;background:#F5F0E4;font-family:'DM Sans',Arial,sans-serif;color:#29382D">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E4;padding:28px 12px"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FAF8F1;border:1px solid #E6D9C5;border-radius:16px;overflow:hidden">
    <tr><td style="background:#173D2B;padding:20px 28px;color:#F5F0E4;font-size:20px;font-weight:700;letter-spacing:.5px">padips <span style="font-size:12px;font-weight:400;opacity:.75">#ecostationery</span></td></tr>
    <tr><td style="padding:28px">
      <h1 style="margin:0 0 16px;font-size:20px;color:#173D2B">${esc(title)}</h1>
      ${bodyHtml}
    </td></tr>
    <tr><td style="padding:16px 28px;border-top:1px solid #E6D9C5;font-size:12px;color:#806247">PADIPS · Thoughtfully made. Naturally better. · <a href="${SITE_URL}" style="color:#B66C4B">${SITE_URL.replace(/^https?:\/\//, '')}</a></td></tr>
  </table></td></tr></table></body></html>`;
}
const p = (t) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.6">${t}</p>`;
const btn = (href, label) => `<p style="margin:20px 0"><a href="${href}" style="background:#173D2B;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px;font-weight:600;display:inline-block">${esc(label)}</a></p>`;
const table = (rows) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px;margin:8px 0 16px">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:7px 10px;border:1px solid #E6D9C5;background:#F5F0E4;width:38%;color:#806247">${esc(k)}</td><td style="padding:7px 10px;border:1px solid #E6D9C5;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table>`;

/** Send an email. Never throws — failures are logged so a form never breaks because of mail. */
export async function sendMail({ to, subject, html, text, replyTo }) {
  if (!to) return false;
  if (!transport) {
    console.log(`[mail:dev] would send to ${to}: ${subject}`);
    return false;
  }
  try {
    await transport.sendMail({ from: FROM, to, subject, html, text, replyTo });
    return true;
  } catch (err) {
    console.error('[mail] send failed:', err.message);
    return false;
  }
}

export async function verifyMail() {
  if (!transport) return { ok: false, error: 'SMTP is not configured (set SMTP_HOST etc. in server/.env).' };
  try {
    await transport.verify();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/* ---------------- Templates ---------------- */
const KIND_LABEL = { contact: 'Contact message', quote: 'Quote request', agent: 'Voice assistant lead' };

export function enquiryEmails(e) {
  const fields = e.fields instanceof Map ? Object.fromEntries(e.fields) : e.fields || {};
  const rows = [['Type', KIND_LABEL[e.kind] || e.kind], ['Name', e.name], ['Organisation', e.organisation], ['Email', e.email], ['Phone', e.phone], ['Topic', e.topic], ...Object.entries(fields), ['Message', e.message]];
  const admin = {
    to: adminInbox(),
    replyTo: e.email || undefined,
    subject: `New ${KIND_LABEL[e.kind] || 'enquiry'} — ${e.name}${e.organisation ? ` (${e.organisation})` : ''}`,
    html: layout(`New ${KIND_LABEL[e.kind] || 'enquiry'}`, table(rows) + btn(`${SITE_URL}/admin/enquiries`, 'Open in admin panel')),
  };
  const customer = e.email
    ? {
        to: e.email,
        subject: 'We received your message — PADIPS',
        html: layout(
          `Thank you, ${e.name.split(' ')[0]}!`,
          p('We have received your ' + (e.kind === 'quote' ? 'quote request' : 'message') + ' and our team will get back to you shortly, usually within one working day.') +
            table(rows.filter(([k]) => !['Type', 'Email'].includes(k))) +
            p('Need a faster reply? Just reply to this email.'),
        ),
      }
    : null;
  return { admin, customer };
}

export const welcomeEmail = (u) => ({
  to: u.email,
  subject: 'Welcome to PADIPS',
  html: layout(`Welcome, ${u.name.split(' ')[0]}!`, p('Your PADIPS account is ready. Thank you for choosing stationery that is kinder to the planet.') + btn(`${SITE_URL}/shop`, 'Explore the shop')),
});

export const resetEmail = (u, link) => ({
  to: u.email,
  subject: 'Reset your PADIPS password',
  html: layout(
    'Reset your password',
    p(`Hi ${esc(u.name.split(' ')[0])}, we received a request to reset your password. This link is valid for 1 hour.`) +
      btn(link, 'Choose a new password') +
      p('If you did not ask for this, you can ignore this email — your password will not change.'),
  ),
});

export const testEmail = (to) => ({ to, subject: 'PADIPS test email', html: layout('Email is working', p('This is a test email from your PADIPS admin panel. SMTP is configured correctly.')) });
