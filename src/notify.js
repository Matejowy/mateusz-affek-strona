'use strict';

const nodemailer = require('nodemailer');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmailContent(submission) {
  const subject = `Nowe zgłoszenie na darmową konsultację: ${submission.companyName} (${submission.fullName})`;

  const areasText = submission.areas && submission.areas.length
    ? submission.areas.join(', ')
    : 'Nie zaznaczono';

  const text = [
    `Nowe zgłoszenie z formularza „Zapisz się na rewolucję” (#${submission.id})`,
    '----------------------------------------------------------------',
    `Imię i nazwisko: ${submission.fullName}`,
    `Firma: ${submission.companyName}`,
    `E-mail: ${submission.email}`,
    `Telefon: ${submission.phone || 'Nie podano'}`,
    `Miesięczny budżet na AI: ${submission.monthlyBudget || 'Nie podano'}`,
    `Wielkość zespołu: ${submission.teamSize}`,
    `Branża: ${submission.industry || 'Nie podano'}`,
    `Priorytetowe obszary: ${areasText}`,
    `Co najbardziej zabiera czas: ${submission.biggestTimeSink || 'Nie podano'}`,
    `Data zgłoszenia (UTC): ${submission.createdAt}`,
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111316; max-width: 620px; margin: 0 auto; line-height: 1.55;">
      <div style="background: #0b0d11; color: #f6f4ef; padding: 22px 24px; border-radius: 14px 14px 0 0; border-bottom: 3px solid #e25525;">
        <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #67d4f6;">Zgłoszenie #${submission.id}</p>
        <h1 style="margin: 0; font-size: 20px;">Nowa darmowa konsultacja — ${escapeHtml(submission.companyName)}</h1>
      </div>
      <div style="background: #ffffff; border: 1px solid #e5e2dc; border-top: none; padding: 24px; border-radius: 0 0 14px 14px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #5d646f; width: 190px;"><strong>Imię i nazwisko</strong></td><td style="padding: 8px 0;">${escapeHtml(submission.fullName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f;"><strong>Firma</strong></td><td style="padding: 8px 0;">${escapeHtml(submission.companyName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f;"><strong>E-mail</strong></td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(submission.email)}" style="color: #e25525;">${escapeHtml(submission.email)}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f;"><strong>Telefon</strong></td><td style="padding: 8px 0;">${submission.phone ? escapeHtml(submission.phone) : 'Nie podano'}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f;"><strong>Budżet miesięczny na AI</strong></td><td style="padding: 8px 0;"><strong>${escapeHtml(submission.monthlyBudget || 'Nie podano')}</strong></td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f;"><strong>Wielkość zespołu</strong></td><td style="padding: 8px 0;">${escapeHtml(submission.teamSize)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f;"><strong>Branża</strong></td><td style="padding: 8px 0;">${submission.industry ? escapeHtml(submission.industry) : 'Nie podano'}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f; vertical-align: top;"><strong>Obszary pomocy</strong></td><td style="padding: 8px 0;">${escapeHtml(areasText)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d646f; vertical-align: top;"><strong>Co zabiera czas</strong></td><td style="padding: 8px 0; white-space: pre-wrap;">${submission.biggestTimeSink ? escapeHtml(submission.biggestTimeSink) : 'Nie podano'}</td></tr>
        </table>
      </div>
    </div>
  `;

  return { subject, text, html };
}

/**
 * Opcja 1A: Gmail OAuth2 (Google Cloud) — działa jeśli ustawiono GMAIL_CLIENT_ID,
 * GMAIL_CLIENT_SECRET i GMAIL_REFRESH_TOKEN w .env
 */
async function sendViaGmailOAuth2(submission, toEmail, content) {
  const clientId = process.env.GMAIL_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) return null;

  const user = process.env.GMAIL_USER || process.env.SMTP_USER || 'mateusz.affek@gmail.com';
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      type: 'OAuth2',
      user,
      clientId,
      clientSecret,
      refreshToken,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Formularz — Mateusz Affek" <${user}>`,
    to: toEmail,
    replyTo: submission.email,
    subject: content.subject,
    text: content.text,
    html: content.html,
  });

  return 'gmail_oauth2';
}

/**
 * Opcja 1B (ZALECANA — najprostsza, 0 zł): Gmail SMTP (Hasło Aplikacji) lub dowolny SMTP (np. OVH)
 */
async function sendViaSmtp(submission, toEmail, content) {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass: pass.replace(/\s+/g, ''),
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Formularz — Mateusz Affek" <${user}>`,
    to: toEmail,
    replyTo: submission.email,
    subject: content.subject,
    text: content.text,
    html: content.html,
  });

  return 'smtp';
}

async function sendViaResend(submission, toEmail, content) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'Mateusz Affek <onboarding@resend.dev>',
      to: [toEmail],
      reply_to: submission.email,
      subject: content.subject,
      text: content.text,
      html: content.html,
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Resend HTTP ${response.status}: ${body.slice(0, 200)}`);
  }

  return 'resend';
}

async function sendViaWebhook(submission, toEmail) {
  const webhookUrl = process.env.WEBHOOK_URL;
  if (!webhookUrl) return null;

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.WEBHOOK_SECRET) {
    headers['X-Webhook-Secret'] = process.env.WEBHOOK_SECRET;
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      event: 'consultation.created',
      notifyTo: toEmail,
      submission,
    }),
  });

  if (!response.ok) {
    throw new Error(`Webhook HTTP ${response.status}`);
  }

  return 'webhook';
}

/**
 * Wysyła powiadomienia przez skonfigurowane kanały (Gmail OAuth2, Gmail/SMTP, Resend, Webhook).
 * Nigdy nie blokuje zapisu zgłoszenia w SQLite — błędy są logowane i zwracane jako status.
 */
async function dispatchNotifications(submission) {
  const toEmail = process.env.NOTIFY_TO_EMAIL || 'mateusz.affek@gmail.com';
  const content = buildEmailContent(submission);

  const channels = [];
  const errors = [];

  for (const [name, fn] of [
    ['gmail_oauth2', () => sendViaGmailOAuth2(submission, toEmail, content)],
    ['smtp', () => sendViaSmtp(submission, toEmail, content)],
    ['resend', () => sendViaResend(submission, toEmail, content)],
    ['webhook', () => sendViaWebhook(submission, toEmail)],
  ]) {
    try {
      const sent = await fn();
      if (sent) channels.push(sent);
    } catch (err) {
      errors.push(`${name}: ${err.message}`);
      console.error(`[notify] Błąd kanału ${name} dla zgłoszenia #${submission.id}:`, err.message);
    }
  }

  if (channels.length > 0) {
    return `sent:${channels.join(',')}`;
  }
  if (errors.length > 0) {
    return `failed:${errors.join(' | ').slice(0, 200)}`;
  }
  return 'saved_only_no_channel_configured';
}

module.exports = {
  dispatchNotifications,
};
