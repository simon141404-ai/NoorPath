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

// Ephemeral in-memory fallback when AUTH_SECRET is not set (never persisted, never logged)
const SIGNING_SECRET = process.env.AUTH_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function isEmailProviderConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
  );
  return hasResend || hasSmtp;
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

function signSessionToken(email: string): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ email, provider: 'otp', iat: now, exp: now + SESSION_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { email: string; provider: 'otp' } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('base64url');
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      provider?: string;
      exp?: number;
    };
    if (!parsed.email || parsed.provider !== 'otp' || !parsed.exp || Date.now() > parsed.exp) return null;
    return { email: parsed.email, provider: 'otp' };
  } catch {
    return null;
  }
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
    const token = signSessionToken(email);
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
    const session = token ? verifySessionToken(token) : null;
    if (!session) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, email: session.email, provider: session.provider });
  });

  app.post('/api/auth/logout', (_req, res) => {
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
