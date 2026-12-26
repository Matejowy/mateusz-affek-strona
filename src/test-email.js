#!/usr/bin/env node
'use strict';

require('dotenv').config();
const { dispatchNotifications } = require('./notify');

(async () => {
  const sample = {
    id: 'TEST',
    fullName: 'Test Formularza',
    companyName: 'Testowa Firma (OVH VPS)',
    email: process.env.NOTIFY_TO_EMAIL || 'mateusz.affek@gmail.com',
    phone: '731 040 977',
    teamSize: '1–10 osób (mikrofirma)',
    industry: 'Test połączenia Gmail',
    areas: ['Obsługa social mediów', 'Strony www', 'Wyceny i oferty'],
    biggestTimeSink: 'To jest automatyczna wiadomość testowa z Twojego serwera VPS.',
    createdAt: new Date().toISOString(),
  };

  console.log(`Wysyłam testowe zgłoszenie na: ${process.env.NOTIFY_TO_EMAIL || 'mateusz.affek@gmail.com'}...`);
  const status = await dispatchNotifications(sample);
  console.log('Wynik:', status);

  if (status === 'saved_only_no_channel_configured') {
    console.log('\nNie skonfigurowano jeszcze hasła w pliku .env.');
    console.log('Uzupełnij SMTP_PASS (16-znakowe Hasło aplikacji Gmail) lub dane GMAIL_* w .env i uruchom ponownie: npm run test-email');
    process.exit(1);
  }

  if (status.startsWith('failed:')) {
    process.exit(1);
  }

  console.log('Sukces! Sprawdź skrzynkę mateusz.affek@gmail.com.');
})();
