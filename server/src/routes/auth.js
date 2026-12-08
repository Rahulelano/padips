import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { clearAuthCookie, requireUser, setAuthCookie } from '../middleware/auth.js';
import crypto from 'node:crypto';
import { ah } from '../util.js';
import { resetEmail, sendMail, welcomeEmail } from '../mailer.js';

const r = Router();
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

// Slow down password guessing
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Please try again in a few minutes.' } });

r.post('/register', authLimiter, ah(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required.' });
  if (!isEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!password || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  const exists = await User.findOne({ email: email.toLowerCase().trim() }).lean();
  if (exists) return res.status(409).json({ error: 'An account with this email already exists.' });
  const user = await User.create({ name: name.trim(), email, phone: phone || '', passwordHash: await bcrypt.hash(password, 12), role: 'user' });
  setAuthCookie(res, user);
  sendMail(welcomeEmail(user)); // fire-and-forget
  res.status(201).json({ user: user.toPublic() });
}));

r.post('/login', authLimiter, ah(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+passwordHash');
  if (!user || !user.active || !(await bcrypt.compare(String(password || ''), user.passwordHash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  user.lastLoginAt = new Date();
  await user.save();
  setAuthCookie(res, user);
  res.json({ user: user.toPublic() });
}));

/* ----- Forgot / reset password (emailed one-hour link) ----- */
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
r.post('/forgot', authLimiter, ah(async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const user = isEmail(email) ? await User.findOne({ email, active: true }) : null;
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha(token);
    user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    const base = (process.env.SITE_URL || '').replace(/\/$/, '');
    await sendMail(resetEmail(user, `${base}/reset-password?token=${token}`));
  }
  // Same answer either way, so the form cannot be used to discover registered emails
  res.json({ ok: true });
}));
r.post('/reset', authLimiter, ah(async (req, res) => {
  const { token, password } = req.body || {};
  if (!password || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  const user = await User.findOne({ resetTokenHash: sha(String(token || '')), resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
  if (!user) return res.status(400).json({ error: 'This reset link is invalid or has expired. Please request a new one.' });
  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  setAuthCookie(res, user);
  res.json({ user: user.toPublic() });
}));

r.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

r.get('/me', (req, res) => res.json({ user: req.user ? req.user.toPublic() : null }));

r.patch('/me', requireUser, ah(async (req, res) => {
  const { name, phone } = req.body || {};
  if (name !== undefined) req.user.name = String(name).trim() || req.user.name;
  if (phone !== undefined) req.user.phone = String(phone).trim();
  await req.user.save();
  res.json({ user: req.user.toPublic() });
}));

r.post('/change-password', requireUser, authLimiter, ah(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(String(currentPassword || ''), user.passwordHash))) return res.status(400).json({ error: 'Current password is incorrect.' });
  if (!newPassword || newPassword.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ ok: true });
}));

export default r;
