import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

const rateStore = new Map<string, number[]>();

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  // Prune stale IP buckets occasionally to keep memory bounded
  if (rateStore.size > 500) {
    for (const [key, timestamps] of rateStore.entries()) {
      const recent = timestamps.filter((t) => t > cutoff);
      if (recent.length === 0) rateStore.delete(key);
      else rateStore.set(key, recent);
    }
  }

  const hits = (rateStore.get(ip) || []).filter((t) => t > cutoff);
  if (hits.length >= RATE_LIMIT_MAX) {
    const oldest = hits[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateStore.set(ip, hits);
    return { limited: true, retryAfterSec };
  }

  hits.push(now);
  rateStore.set(ip, hits);
  return { limited: false, retryAfterSec: 0 };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientIp = getClientIp(req);
  const { limited, retryAfterSec } = isRateLimited(clientIp);
  if (limited) {
    res.setHeader('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      error: 'Too many messages sent. Please wait a few minutes or email prikaushionv@gmail.com directly.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { name, email, projectTypes, message, honeypot } = body;

    // Bot honeypot check: silently accept without sending email
    if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
      return res.status(200).json({ ok: true });
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide your name.' });
    }

    if (
      !email ||
      typeof email !== 'string' ||
      /[\r\n]/.test(email) ||
      !EMAIL_RE.test(email.trim())
    ) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return res.status(400).json({ error: 'Message must be at least 5 characters long.' });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('Contact endpoint misconfigured: RESEND_API_KEY is missing.');
      return res.status(500).json({
        error: 'Email service is temporarily unavailable. Please email prikaushionv@gmail.com directly.',
      });
    }

    const cleanName = name.trim().replace(/[\r\n]+/g, ' ').slice(0, 100);
    const cleanEmail = email.trim().slice(0, 160);
    const cleanTypes = Array.isArray(projectTypes)
      ? projectTypes
          .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
          .map((t) => t.trim().slice(0, 50))
          .slice(0, 5)
      : [];
    const typesList = cleanTypes.length > 0 ? cleanTypes : ['General Inquiry'];
    const cleanMessage = message.trim().slice(0, 2000);

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeTypes = typesList.map(escapeHtml).join(', ');
    const safeMessageHtml = escapeHtml(cleanMessage).replace(/\r?\n/g, '<br />');

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: 'prikaushion Portfolio <onboarding@resend.dev>',
      to: ['prikaushionv@gmail.com'],
      replyTo: cleanEmail,
      subject: `New inquiry from ${cleanName} — ${typesList.join(', ')}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; color: #0A0A0B; line-height: 1.6;">
          <h2 style="margin: 0 0 16px; border-bottom: 2px solid #E01B24; padding-bottom: 8px;">New Portfolio Inquiry</h2>
          <p style="margin: 6px 0;"><strong>Name:</strong> ${safeName}</p>
          <p style="margin: 6px 0;"><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
          <p style="margin: 6px 0;"><strong>Project types:</strong> ${safeTypes}</p>
          <div style="margin-top: 16px; padding: 14px; background: #F4EFE4; border-left: 3px solid #E01B24;">
            <strong style="display: block; margin-bottom: 6px;">Message:</strong>
            <p style="margin: 0;">${safeMessageHtml}</p>
          </div>
        </div>
      `,
      text: [
        'New Portfolio Inquiry',
        `Name: ${cleanName}`,
        `Email: ${cleanEmail}`,
        `Project types: ${typesList.join(', ')}`,
        '',
        'Message:',
        cleanMessage,
      ].join('\n'),
    });

    if (error || !data?.id) {
      console.error('Resend API delivery failed:', error?.name || 'unknown_error');
      return res.status(502).json({
        error: 'Could not deliver your message right now. Please try again or use your mail app.',
      });
    }

    return res.status(200).json({
      ok: true,
      id: data.id,
      message: 'Message delivered. Prakhar will reply within 24 hours.',
    });
  } catch (err) {
    const errName = err instanceof Error ? err.name : 'UnknownError';
    console.error('Contact form handler failed:', errName);
    return res.status(500).json({
      error: 'Something went wrong while sending your message. Please try email directly.',
    });
  }
}
