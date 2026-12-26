(() => {
  'use strict';

  /* Sticky Header State */
  const header = document.getElementById('site-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* Optional Form Details Toggle */
  const detailsToggle = document.getElementById('details-toggle');
  const detailsToggleText = document.getElementById('details-toggle-text');
  const optionalDetails = document.getElementById('optional-details');

  if (detailsToggle && optionalDetails) {
    detailsToggle.addEventListener('click', () => {
      const open = optionalDetails.hidden;
      optionalDetails.hidden = !open;
      detailsToggle.setAttribute('aria-expanded', String(open));
      if (detailsToggleText) {
        detailsToggleText.textContent = open
          ? '− Ukryj opcjonalne szczegóły'
          : '+ Dodaj telefon, branżę i obszary pomocy (opcjonalnie)';
      }
    });
  }

  /* Consultation Form Validation & Async Submission */
  const form = document.getElementById('consultation-form');
  const submitBtn = document.getElementById('submit-btn');
  const submitBtnText = document.getElementById('submit-btn-text');
  const globalError = document.getElementById('form-global-error');
  const successBox = document.getElementById('form-success');
  const summaryBox = document.getElementById('submission-summary');
  const resetFormBtn = document.getElementById('reset-form-btn');

  if (!form) return;

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_REGEX = /^[+\d\s()\-]{7,22}$/;

  const setFieldError = (fieldName, message) => {
    const fieldEl = form.querySelector(`[data-field="${fieldName}"]`);
    const errorEl = document.getElementById(`error-${fieldName}`);
    if (!fieldEl || !errorEl) return;

    if (message) {
      fieldEl.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      fieldEl.classList.remove('has-error');
      errorEl.textContent = '';
    }
  };

  const clearAllErrors = () => {
    form.querySelectorAll('.field.has-error').forEach((f) => f.classList.remove('has-error'));
    form.querySelectorAll('.field-error').forEach((e) => {
      e.textContent = '';
    });
    if (globalError) {
      globalError.textContent = '';
      globalError.classList.remove('is-visible');
    }
  };

  const showGlobalError = (msg) => {
    if (!globalError) return;
    globalError.textContent = msg;
    globalError.classList.add('is-visible');
  };

  const collectFormData = () => {
    const fullName = form.fullName.value.trim();
    const companyName = form.companyName.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone ? form.phone.value.trim() : '';
    const teamSizeInput = form.querySelector('input[name="teamSize"]:checked');
    const teamSize = teamSizeInput ? teamSizeInput.value : '';
    const industry = form.industry ? form.industry.value.trim() : '';
    const areas = Array.from(form.querySelectorAll('input[name="areas"]:checked')).map((el) => el.value);
    const biggestTimeSink = form.biggestTimeSink ? form.biggestTimeSink.value.trim() : '';
    const consent = form.consent.checked;
    const website = form.website ? form.website.value : '';

    return {
      fullName,
      companyName,
      email,
      phone,
      teamSize,
      industry,
      areas,
      biggestTimeSink,
      consent,
      website,
    };
  };

  const validate = (data) => {
    const errors = {};

    if (!data.fullName || data.fullName.length < 2) {
      errors.fullName = 'Podaj imię i nazwisko.';
    }
    if (!data.companyName || data.companyName.length < 2) {
      errors.companyName = 'Podaj nazwę firmy.';
    }
    if (!data.email || !EMAIL_REGEX.test(data.email)) {
      errors.email = 'Wpisz poprawny adres e-mail.';
    }
    if (data.phone && !PHONE_REGEX.test(data.phone)) {
      errors.phone = 'Podaj poprawny numer telefonu.';
    }
    if (!data.teamSize) {
      errors.teamSize = 'Wybierz wielkość zespołu.';
    }
    if (!data.consent) {
      errors.consent = 'Zaznacz zgodę na kontakt zwrotny.';
    }

    return errors;
  };

  form.addEventListener('input', (e) => {
    if (e.target?.name) setFieldError(e.target.name, '');
  });

  form.addEventListener('change', (e) => {
    if (e.target?.name) setFieldError(e.target.name, '');
  });

  const renderSummary = (record) => {
    if (!summaryBox) return;
    summaryBox.innerHTML = '';

    const rows = [
      { key: 'Zgłoszenie', val: `#${record.id}` },
      { key: 'Osoba', val: record.fullName },
      { key: 'Firma', val: record.companyName },
      { key: 'E-mail', val: record.email },
      { key: 'Zespół', val: record.teamSize },
      ...(record.phone ? [{ key: 'Telefon', val: record.phone }] : []),
      ...(record.industry ? [{ key: 'Branża', val: record.industry }] : []),
      ...(record.areas && record.areas.length ? [{ key: 'Obszary', val: record.areas.join(', ') }] : []),
    ];

    rows.forEach(({ key, val }) => {
      const row = document.createElement('div');
      row.className = 'summary-row';
      const k = document.createElement('span');
      k.className = 'summary-key';
      k.textContent = key;
      const v = document.createElement('span');
      v.className = 'summary-val';
      v.textContent = val;
      row.appendChild(k);
      row.appendChild(v);
      summaryBox.appendChild(row);
    });
  };

  const setSubmitting = (loading) => {
    if (!submitBtn || !submitBtnText) return;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('is-loading', loading);
    submitBtnText.textContent = loading
      ? 'Wysyłanie...'
      : 'Zapisz się na rewolucję — darmowa konsultacja';
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAllErrors();

    const data = collectFormData();
    const errors = validate(data);
    const errorKeys = Object.keys(errors);

    if (errorKeys.length > 0) {
      if ((errors.phone || errors.industry || errors.biggestTimeSink) && optionalDetails) {
        optionalDetails.hidden = false;
      }
      errorKeys.forEach((key) => setFieldError(key, errors[key]));
      showGlobalError('Uzupełnij zaznaczone pola formularza.');
      const first = form.querySelector(`[data-field="${errorKeys[0]}"] input, [data-field="${errorKeys[0]}"] textarea`);
      if (first) first.focus();
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (payload.fieldErrors) {
          Object.entries(payload.fieldErrors).forEach(([k, msg]) => setFieldError(k, msg));
        }
        showGlobalError(payload.message || 'Nie udało się wysłać formularza. Spróbuj ponownie.');
        return;
      }

      renderSummary(payload.submission || { id: 'OK', ...data });
      form.hidden = true;
      if (successBox) {
        successBox.classList.add('is-visible');
        successBox.focus();
      }
    } catch (_err) {
      showGlobalError('Brak połączenia z serwerem. Zadzwoń: 731 040 977.');
    } finally {
      setSubmitting(false);
    }
  });

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      form.reset();
      clearAllErrors();
      if (optionalDetails) optionalDetails.hidden = true;
      if (detailsToggle) detailsToggle.setAttribute('aria-expanded', 'false');
      if (detailsToggleText) {
        detailsToggleText.textContent = '+ Dodaj telefon, branżę i obszary pomocy (opcjonalnie)';
      }
      if (successBox) successBox.classList.remove('is-visible');
      form.hidden = false;
      form.fullName.focus();
    });
  }
})();
