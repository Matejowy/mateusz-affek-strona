'use strict';

require('dotenv').config();

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const helmet = require('helmet');

const {
  insertConsultation,
  updateNotificationStatus,
  listConsultations,
  closeDatabase,
} = require('./src/db');
const { validateConsultationPayload } = require('./src/validation');
const { dispatchNotifications } = require('./src/notify');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

if (process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:'],
        mediaSrc: ["'self'"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
      },
    },
  })
);

app.use(express.json({ limit: '32kb' }));

// Lekki rate limiter dla formularza (maks. 8 zgłoszeń / 15 min z jednego IP)
const rateBuckets = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 8;

function formRateLimiter(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const entry = rateBuckets.get(key);

  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return next();
  }

  entry.count += 1;
  if (entry.count > MAX_REQUESTS) {
    return res.status(429).json({
      ok: false,
      message:
        'Wysłano zbyt wiele zgłoszeń z tego adresu w krótkim czasie. Odczekaj kilkanaście minut lub zadzwoń pod 731 040 977.',
    });
  }

  return next();
}

// Okresowe czyszczenie mapy rate limitera
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateBuckets.entries()) {
    if (now > entry.resetAt) rateBuckets.delete(key);
  }
}, 5 * 60 * 1000).unref();

// Healthcheck (przydatny do monitoringu i sprawdzenia aktualnej wersji na VPS)
app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, status: 'ok', version: 'v12', timestamp: new Date().toISOString() });
});

// Główny endpoint zapisujący zgłoszenie na darmową konsultację
app.post('/api/consultations', formRateLimiter, async (req, res) => {
  try {
    const { isSpam, fieldErrors, cleaned } = validateConsultationPayload(req.body);

    if (isSpam) {
      return res.status(200).json({
        ok: true,
        message: 'Zgłoszenie przyjęte.',
        submission: {
          id: 0,
          fullName: '',
          companyName: '',
          email: '',
          teamSize: '',
          areas: [],
        },
      });
    }

    if (!cleaned) {
      return res.status(400).json({
        ok: false,
        message: 'Sprawdź proszę zaznaczone pola formularza i popraw błędy.',
        fieldErrors,
      });
    }

    const saved = insertConsultation({
      ...cleaned,
      ipAddress: req.ip || '',
      userAgent: String(req.get('user-agent') || '').slice(0, 300),
    });

    // Asynchroniczne powiadomienie e-mail/webhook — nie opóźnia i nie psuje zapisu w DB
    const notifyStatus = await dispatchNotifications(saved);
    updateNotificationStatus(saved.id, notifyStatus);

    return res.status(201).json({
      ok: true,
      message: 'Zgłoszenie zostało zapisane.',
      submission: saved,
    });
  } catch (err) {
    console.error('[api/consultations] Błąd serwera:', err);
    return res.status(500).json({
      ok: false,
      message:
        'Wystąpił błąd serwera podczas zapisu zgłoszenia. Spróbuj ponownie lub napisz na mateusz.affek@gmail.com.',
    });
  }
});

// Opcjonalny podgląd zgłoszeń (aktywny tylko, gdy ustawiono ADMIN_EXPORT_TOKEN w .env)
app.get('/api/consultations', (req, res) => {
  const configuredToken = process.env.ADMIN_EXPORT_TOKEN;
  if (!configuredToken) {
    return res.status(404).json({ ok: false, message: 'Nie znaleziono zasobu.' });
  }

  const authHeader = req.get('authorization') || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  const expectedBuf = Buffer.from(configuredToken, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return res.status(401).json({ ok: false, message: 'Brak autoryzacji.' });
  }

  const limit = Number(req.query.limit || 100);
  return res.json({ ok: true, items: listConsultations(limit) });
});

// Serwowanie plików statycznych z ./public
// HTML/CSS/JS zawsze rewalidują się (ETag), żeby po git pull na VPS nie zostawał stary cache w przeglądarce
const publicDir = path.join(__dirname, 'public');
app.use(
  express.static(publicDir, {
    extensions: ['html'],
    etag: true,
    lastModified: true,
    setHeaders(res, filePath) {
      if (/\.(mp4|jpg|jpeg|png|webp|svg|woff2?)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      } else if (/\.html$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      } else {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, message: 'Nie znaleziono zasobu.' });
  }
  return res.status(404).sendFile(path.join(publicDir, '404.html'));
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Serwer Mateusz Affek działa na http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
