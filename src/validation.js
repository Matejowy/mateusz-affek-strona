'use strict';

const ALLOWED_TEAM_SIZES = new Set([
  '1–10 osób (mikrofirma)',
  '11–50 osób',
  '51–100 osób',
  'Powyżej 100 osób',
]);

const ALLOWED_AREAS = new Set([
  'Obsługa social mediów',
  'Strony www',
  'Reklama i promocja',
  'Wyceny i oferty',
  'Dokumenty i faktury',
  'Automatyzacja codziennej pracy',
  'Inne',
]);

const ALLOWED_BUDGETS = new Set([
  '100 – 300 zł',
  '300 – 700 zł',
  '700 – 1 500 zł',
  'Powyżej 1 500 zł',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d\s()\-]{7,22}$/;

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateConsultationPayload(body) {
  const data = body && typeof body === 'object' ? body : {};

  // Honeypot antyspamowy — jeśli wypełnione, traktujemy jako spam
  if (typeof data.website === 'string' && data.website.trim().length > 0) {
    return { isSpam: true, fieldErrors: {}, cleaned: null };
  }

  const fieldErrors = {};

  const fullName = cleanText(data.fullName, 121);
  if (!fullName || fullName.length < 2) {
    fieldErrors.fullName = 'Podaj imię i nazwisko (minimum 2 znaki).';
  } else if (fullName.length > 120) {
    fieldErrors.fullName = 'Imię i nazwisko jest za długie (maks. 120 znaków).';
  }

  const companyName = cleanText(data.companyName, 151);
  if (!companyName || companyName.length < 2) {
    fieldErrors.companyName = 'Podaj nazwę swojej firmy.';
  } else if (companyName.length > 150) {
    fieldErrors.companyName = 'Nazwa firmy jest za długa (maks. 150 znaków).';
  }

  const email = cleanText(data.email, 254).toLowerCase();
  if (!email) {
    fieldErrors.email = 'Podaj adres e-mail.';
  } else if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email = 'Wpisz poprawny adres e-mail (np. jan@firma.pl).';
  }

  const phone = cleanText(data.phone, 30);
  if (!phone) {
    fieldErrors.phone = 'Podaj numer telefonu.';
  } else if (!PHONE_REGEX.test(phone)) {
    fieldErrors.phone = 'Podaj poprawny numer telefonu.';
  }

  const rawBudget = cleanText(data.monthlyBudget, 60);
  const monthlyBudget = rawBudget && ALLOWED_BUDGETS.has(rawBudget)
    ? rawBudget
    : 'Nie podano';

  const rawTeamSize = cleanText(data.teamSize, 60);
  const teamSize = rawTeamSize && ALLOWED_TEAM_SIZES.has(rawTeamSize)
    ? rawTeamSize
    : 'Nie podano';

  const industry = cleanText(data.industry, 151);
  if (industry.length > 150) {
    fieldErrors.industry = 'Nazwa branży jest za długa (maks. 150 znaków).';
  }

  const rawAreas = Array.isArray(data.areas) ? data.areas : [];
  const areas = [...new Set(rawAreas.filter((item) => typeof item === 'string' && ALLOWED_AREAS.has(item)))];

  const biggestTimeSink = cleanText(data.biggestTimeSink, 2001);
  if (biggestTimeSink.length > 2000) {
    fieldErrors.biggestTimeSink = 'Opis jest za długi (maks. 2000 znaków).';
  }

  const consent = data.consent === true || data.consent === 'true' || data.consent === 'on';
  if (!consent) {
    fieldErrors.consent = 'Zaznacz zgodę na kontakt zwrotny w sprawie darmowej konsultacji.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { isSpam: false, fieldErrors, cleaned: null };
  }

  return {
    isSpam: false,
    fieldErrors: {},
    cleaned: {
      fullName,
      companyName,
      email,
      phone,
      monthlyBudget,
      teamSize,
      industry,
      areas,
      biggestTimeSink,
      consent: true,
    },
  };
}

module.exports = {
  ALLOWED_TEAM_SIZES,
  ALLOWED_AREAS,
  ALLOWED_BUDGETS,
  validateConsultationPayload,
};
