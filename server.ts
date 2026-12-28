import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory signing fallback when AUTH_SECRET is not set (never persisted or logged)
const SIGNING_SECRET = process.env.AUTH_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const USER_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Single Super Admin. The authorised pair is fixed; ADMIN_EMAIL / ADMIN_PASSCODE may
// override it for a self-hosted deployment. The built-in scrypt digest keeps the
// plaintext password out of the repository, and the identity is never returned to clients.
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL?.trim() || 'simon141.404@gmail.com').toLowerCase();
const ADMIN_PASSCODE_HASH =
  '36653666366637323730363137343638326436313634366436393665326437363331:ec9aa3c7c8efc4abf4c9f4ae22e3dc95371b9e32f73b57c976c315a8bcd4401c2d6bb463edd8265c5339a98e8c1ff440981eb7c035c6760cfe92bf17129b7fdd';
const ADMIN_MAX_ATTEMPTS = 3;
const ADMIN_LOCK_WINDOW_MS = 30 * 60 * 1000;
const adminLockouts = new Map<string, number>();

interface OtpRecord {
  hashHex: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const otpStore = new Map<string, OtpRecord>();
const emailRateLimits = new Map<string, RateBucket>();
const ipRateLimits = new Map<string, RateBucket>();
const adminLoginLimits = new Map<string, RateBucket>();
const revokedTokenHashes = new Map<string, number>();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

function revokeToken(token: string, expMs: number): void {
  const now = Date.now();
  for (const [k, exp] of revokedTokenHashes) {
    if (now > exp) revokedTokenHashes.delete(k);
  }
  revokedTokenHashes.set(hashToken(token), expMs);
}

function isEmailProviderConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
  );
  return hasResend || hasSmtp;
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPasscode(password: string, expectedPasscode: string): boolean {
  const hashA = crypto.createHash('sha256').update(password, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(expectedPasscode, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashOtp(email: string, otp: string): string {
  return crypto.createHmac('sha256', SIGNING_SECRET).update(`${email}:${otp}`).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    if (ba.length !== bb.length || ba.length === 0) return false;
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function checkRateLimit(store: Map<string, RateBucket>, key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = store.get(key);
  if (!bucket || now > bucket.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count += 1;
  return true;
}

function signToken(payloadObj: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('base64url');
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    const revExp = revokedTokenHashes.get(hashToken(token));
    if (revExp && Date.now() <= revExp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function signUserSessionToken(email: string): string {
  const now = Date.now();
  return signToken({ email, role: 'user', provider: 'otp', iat: now, exp: now + USER_SESSION_TTL_MS });
}

function signAdminSessionToken(email: string): string {
  const now = Date.now();
  return signToken({ email, role: 'admin', iat: now, exp: now + ADMIN_SESSION_TTL_MS });
}

async function sendOtpEmail(email: string, otp: string): Promise<void> {
  const subject = 'নূরপথ (NoorPath) — আপনার ৬-ডিজিট সাইন-ইন কোড';
  const text = `আসসালামু আলাইকুম।\n\nনূরপথে সাইন ইন করতে আপনার ৬-ডিজিট কোড: ${otp}\nএই কোডটি ১০ মিনিটের জন্য কার্যকর থাকবে।\nআপনি এই অনুরোধ না করে থাকলে ইমেইলটি উপেক্ষা করুন।`;
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #E2E0D8;border-radius:12px;background:#FFFFFF;color:#1E2421;">
      <h2 style="margin:0 0 12px;color:#144530;font-size:20px;">নূরপথ (NoorPath)</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">আসসালামু আলাইকুম। সাইন ইন সম্পন্ন করতে নিচের ৬-ডিজিটের কোডটি ব্যবহার করুন:</p>
      <div style="font-size:32px;font-weight:700;letter-spacing:0.25em;text-align:center;padding:16px;border-radius:10px;background:#F7F6F0;color:#144530;margin:0 0 16px;">${otp}</div>
      <p style="margin:0;font-size:12px;color:#5F6B65;">কোডটির মেয়াদ ১০ মিনিট। আপনি অনুরোধ না করে থাকলে এই ইমেইলটি উপেক্ষা করুন।</p>
    </div>
  `;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const from = process.env.EMAIL_FROM?.trim() || 'NoorPath <onboarding@resend.dev>';
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [email], subject, text, html }),
    });
    if (!resp.ok) {
      throw new Error(`Email provider error (${resp.status})`);
    }
    return;
  }

  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const from = process.env.SMTP_FROM?.trim() || process.env.EMAIL_FROM?.trim() || user;

  if (!host || !user || !pass) {
    throw new Error('EMAIL_NOT_CONFIGURED');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({ from, to: email, subject, text, html });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // Public User Auth Capabilities & 6-Digit Gmail OTP
  app.get('/api/auth/capabilities', (_req, res) => {
    res.json({ otpEmailConfigured: isEmailProviderConfigured() });
  });

  app.post('/api/auth/otp/request', async (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const email = rawEmail.trim().toLowerCase();
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ message: 'Please enter a valid email address.' });
      return;
    }

    if (!isEmailProviderConfigured()) {
      res.status(503).json({
        code: 'EMAIL_NOT_CONFIGURED',
        message: 'Email OTP delivery is not configured on the server yet. Please use Google Sign-In.',
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(ipRateLimits, clientIp, 15, 15 * 60 * 1000)) {
      res.status(429).json({ message: 'Too many requests. Please try again later.' });
      return;
    }

    const existing = otpStore.get(email);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < OTP_COOLDOWN_MS) {
      res.status(429).json({ message: 'Please wait a minute before requesting another code.' });
      return;
    }

    if (!checkRateLimit(emailRateLimits, email, 5, 15 * 60 * 1000)) {
      res.status(429).json({ message: 'Too many OTP requests for this email. Please try again later.' });
      return;
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    otpStore.set(email, {
      hashHex: hashOtp(email, otp),
      expiresAt: now + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: now,
    });

    try {
      await sendOtpEmail(email, otp);
      res.json({ ok: true, message: 'A 6-digit code has been sent to your email.' });
    } catch {
      otpStore.delete(email);
      res.status(502).json({ message: 'Could not send OTP email. Please try again or use Google Sign-In.' });
    }
  });

  app.post('/api/auth/otp/verify', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const rawOtp = typeof req.body?.otp === 'string' ? req.body.otp : '';
    const email = rawEmail.trim().toLowerCase();
    const otp = rawOtp.trim();

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email) || !/^\d{6}$/.test(otp)) {
      res.status(400).json({ message: 'Please provide a valid email and 6-digit code.' });
      return;
    }

    const record = otpStore.get(email);
    if (!record || Date.now() > record.expiresAt) {
      otpStore.delete(email);
      res.status(401).json({ message: 'OTP expired or not found. Please request a new code.' });
      return;
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      otpStore.delete(email);
      res.status(429).json({ message: 'Too many invalid attempts. Please request a new code.' });
      return;
    }

    const incomingHash = hashOtp(email, otp);
    if (!safeEqualHex(incomingHash, record.hashHex)) {
      record.attempts += 1;
      res.status(401).json({ message: 'Invalid verification code.' });
      return;
    }

    otpStore.delete(email);
    const token = signUserSessionToken(email);
    res.json({
      ok: true,
      token,
      email,
      displayName: email.split('@')[0],
    });
  });

  app.get('/api/auth/session', (req, res) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const parsed = token ? verifyToken(token) : null;
    if (!parsed || parsed.role !== 'user' || typeof parsed.email !== 'string') {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, email: parsed.email, provider: parsed.provider });
  });

  app.post('/api/auth/logout', (req, res) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const parsed = token ? verifyToken(token) : null;
    if (token && parsed && typeof parsed.exp === 'number') {
      revokeToken(token, parsed.exp);
    }
    res.json({ ok: true });
  });

  // Single Super Admin Auth (server-side scrypt/timingSafeEqual; env override or one-time bootstrap)
  app.get('/api/admin/status', (_req, res) => {
    res.json({ configured: true });
  });

  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    const lockedUntil = adminLockouts.get(clientIp) ?? 0;
    if (lockedUntil > Date.now()) {
      const minutes = Math.ceil((lockedUntil - Date.now()) / 60000);
      res.status(429).json({
        code: 'LOCKED',
        lockedUntil,
        message: `Too many failed attempts. Try again in ${minutes} minute(s).`,
      });
      return;
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    // Count every attempt (right or wrong input shape) towards the 3-strike lock.
    const bucket = adminLoginLimits.get(clientIp);
    const attempts = !bucket || Date.now() > bucket.resetAt ? 0 : bucket.count;

    const emailOk = rawEmail === ADMIN_EMAIL;
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const passwordOk = rawPassword
      ? envPasscode
        ? verifyEnvPasscode(rawPassword, envPasscode)
        : verifyPasswordScrypt(rawPassword, ADMIN_PASSCODE_HASH)
      : false;

    if (!emailOk || !passwordOk) {
      const next = attempts + 1;
      adminLoginLimits.set(clientIp, {
        count: next,
        resetAt: bucket && Date.now() <= bucket.resetAt ? bucket.resetAt : Date.now() + ADMIN_LOCK_WINDOW_MS,
      });
      if (next >= ADMIN_MAX_ATTEMPTS) {
        const until = Date.now() + ADMIN_LOCK_WINDOW_MS;
        adminLockouts.set(clientIp, until);
        adminLoginLimits.delete(clientIp);
        res.status(429).json({
          code: 'LOCKED',
          lockedUntil: until,
          message: 'Too many failed attempts. Admin sign-in is locked for 30 minutes.',
        });
        return;
      }
      res.status(401).json({
        code: 'INVALID',
        message: 'Invalid credentials.',
        attemptsLeft: ADMIN_MAX_ATTEMPTS - next,
      });
      return;
    }

    adminLoginLimits.delete(clientIp);
    adminLockouts.delete(clientIp);
    const token = signAdminSessionToken(ADMIN_EMAIL);
    res.json({ ok: true, token });
  });

  app.get('/api/admin/session', (req, res) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const parsed = token ? verifyToken(token) : null;
    if (!parsed || parsed.role !== 'admin' || typeof parsed.email !== 'string') {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, email: parsed.email });
  });

  app.post('/api/admin/logout', (req, res) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const parsed = token ? verifyToken(token) : null;
    if (token && parsed && typeof parsed.exp === 'number') {
      revokeToken(token, parsed.exp);
    }
    res.json({ ok: true });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Build output missing');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NoorPath server listening on http://localhost:${PORT}`);
  });
}

void startServer();
