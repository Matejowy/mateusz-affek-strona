(() => {
  'use strict';

  /* ========================================================================
     Sticky Header State
     ======================================================================== */
  const header = document.getElementById('site-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ========================================================================
     Subtle Animated AI Neural Network Canvas in Hero Background
     ======================================================================== */
  const canvas = document.getElementById('ai-network-canvas');
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let nodes = [];
      let rafId = 0;

      const resize = () => {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = width < 640 ? 18 : 34;
        nodes = Array.from({ length: count }, (_, idx) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.28,
          r: idx % 5 === 0 ? 2.6 : 1.7,
          warm: idx % 4 === 0,
        }));
      };

      const draw = () => {
        ctx.clearRect(0, 0, width, height);
        const maxDist = width < 640 ? 115 : 155;

        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          for (let j = i + 1; j < nodes.length; j += 1) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const dist = Math.hypot(dx, dy);
            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * 0.28;
              ctx.strokeStyle = n.warm
                ? `rgba(226, 85, 37, ${alpha.toFixed(3)})`
                : `rgba(103, 212, 246, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = n.warm ? 'rgba(255, 138, 92, 0.78)' : 'rgba(103, 212, 246, 0.82)';
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = window.requestAnimationFrame(draw);
      };

      resize();
      draw();
      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.cancelAnimationFrame(rafId);
        } else {
          draw();
        }
      });
    }
  }

  /* ========================================================================
     Optional Form Details Drawer Toggle
     ======================================================================== */
  const optionalToggle = document.getElementById('optional-toggle');
  const optionalToggleLabel = document.getElementById('optional-toggle-label');
  const optionalFields = document.getElementById('optional-fields');

  const setOptionalOpen = (open) => {
    if (!optionalToggle || !optionalFields) return;
    optionalFields.hidden = !open;
    optionalToggle.setAttribute('aria-expanded', String(open));
    if (optionalToggleLabel) {
      optionalToggleLabel.textContent = open
        ? '− Ukryj opcje dodatkowe'
        : '+ Doprecyzuj (social media, strona www, wyceny — opcjonalnie)';
    }
  };

  if (optionalToggle && optionalFields) {
    optionalToggle.addEventListener('click', () => {
      setOptionalOpen(optionalFields.hidden);
    });
  }

  /* ========================================================================
     Consultation Form Validation & Async Submission
     ======================================================================== */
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
    const budgetEl = form.querySelector('input[name="monthlyBudget"]:checked');
    const monthlyBudget = budgetEl ? budgetEl.value : '';
    const areas = Array.from(form.querySelectorAll('input[name="areas"]:checked')).map((el) => el.value);
    const biggestTimeSink = form.biggestTimeSink ? form.biggestTimeSink.value.trim() : '';
    const consent = form.consent.checked;
    const website = form.website ? form.website.value : '';

    return {
      fullName,
      companyName,
      email,
      phone,
      monthlyBudget,
      teamSize: 'Nie podano',
      industry: '',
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
    if (!data.phone) {
      errors.phone = 'Podaj numer telefonu.';
    } else if (!PHONE_REGEX.test(data.phone)) {
      errors.phone = 'Podaj poprawny numer telefonu.';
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
      ...(record.phone ? [{ key: 'Telefon', val: record.phone }] : []),
      ...(record.monthlyBudget && record.monthlyBudget !== 'Nie podano'
        ? [{ key: 'Budżet na AI / mies.', val: record.monthlyBudget }]
        : []),
      ...(record.areas && record.areas.length ? [{ key: 'Obszary', val: record.areas.join(', ') }] : []),
      ...(record.biggestTimeSink ? [{ key: 'Wiadomość', val: record.biggestTimeSink }] : []),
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
    submitBtnText.textContent = loading ? 'Wysyłanie...' : 'Chcę darmową konsultację';
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAllErrors();

    const data = collectFormData();
    const errors = validate(data);
    const errorKeys = Object.keys(errors);

    if (errorKeys.length > 0) {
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

      const formHeader = document.getElementById('form-header');
      renderSummary(payload.submission || { id: 'OK', ...data });
      form.hidden = true;
      if (formHeader) formHeader.hidden = true;
      if (successBox) {
        successBox.classList.add('is-visible');
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
      const formHeader = document.getElementById('form-header');
      form.reset();
      clearAllErrors();
      setOptionalOpen(false);
      if (successBox) successBox.classList.remove('is-visible');
      if (formHeader) formHeader.hidden = false;
      form.hidden = false;
      form.fullName.focus();
    });
  }
})();
