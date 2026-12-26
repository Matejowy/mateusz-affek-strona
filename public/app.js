(() => {
  'use strict';

  /* Sticky Header & Mobile Drawer */
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };

  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  const setMenuOpen = (open) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Zamknij menu nawigacji' : 'Otwórz menu nawigacji');
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMenuOpen(!mobileMenu.classList.contains('is-open'));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* Active Section Highlight */
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const clearActiveNav = () => {
      navLinks.forEach((link) => link.classList.remove('is-active'));
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (!visible.length) return;
        const topSection = visible[0].target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${topSection}`);
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    observedSections.forEach((section) => navObserver.observe(section));

    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY < 240) clearActiveNav();
      },
      { passive: true }
    );
  }

  /* Scroll Reveal */
  const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* Consultation Form Validation & Submission */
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
    const phone = form.phone.value.trim();
    const teamSizeInput = form.querySelector('input[name="teamSize"]:checked');
    const teamSize = teamSizeInput ? teamSizeInput.value : '';
    const industry = form.industry.value.trim();
    const areas = Array.from(form.querySelectorAll('input[name="areas"]:checked')).map((el) => el.value);
    const biggestTimeSink = form.biggestTimeSink.value.trim();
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
      errors.fullName = 'Podaj imię i nazwisko (minimum 2 znaki).';
    } else if (data.fullName.length > 120) {
      errors.fullName = 'Imię i nazwisko jest za długie (maks. 120 znaków).';
    }

    if (!data.companyName || data.companyName.length < 2) {
      errors.companyName = 'Podaj nazwę swojej firmy.';
    } else if (data.companyName.length > 150) {
      errors.companyName = 'Nazwa firmy jest za długa (maks. 150 znaków).';
    }

    if (!data.email) {
      errors.email = 'Podaj adres e-mail, na który mogę odpowiedzieć.';
    } else if (!EMAIL_REGEX.test(data.email)) {
      errors.email = 'Wpisz poprawny adres e-mail (np. jan@firma.pl).';
    }

    if (data.phone && !PHONE_REGEX.test(data.phone)) {
      errors.phone = 'Podaj poprawny numer telefonu lub zostaw to pole puste.';
    }

    if (!data.teamSize) {
      errors.teamSize = 'Wybierz wielkość swojego zespołu.';
    }

    if (data.industry.length > 150) {
      errors.industry = 'Nazwa branży jest za długa (maks. 150 znaków).';
    }

    if (data.biggestTimeSink.length > 2000) {
      errors.biggestTimeSink = 'Opis jest za długi (maks. 2000 znaków).';
    }

    if (!data.consent) {
      errors.consent = 'Zaznacz zgodę na kontakt zwrotny, aby wysłać zgłoszenie.';
    }

    return errors;
  };

  form.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (name) setFieldError(name, '');
  });

  form.addEventListener('change', (e) => {
    const name = e.target?.name;
    if (name) setFieldError(name, '');
  });

  const renderSummary = (record) => {
    if (!summaryBox) return;
    summaryBox.innerHTML = '';

    const rows = [
      { key: 'Numer zgłoszenia', val: `#${record.id}` },
      { key: 'Osoba kontaktowa', val: record.fullName },
      { key: 'Firma', val: record.companyName },
      { key: 'E-mail', val: record.email },
      ...(record.phone ? [{ key: 'Telefon', val: record.phone }] : []),
      { key: 'Wielkość zespołu', val: record.teamSize },
      ...(record.industry ? [{ key: 'Branża', val: record.industry }] : []),
      ...(record.areas && record.areas.length ? [{ key: 'Wybrane obszary', val: record.areas.join(', ') }] : []),
      ...(record.biggestTimeSink ? [{ key: 'Najbardziej czasochłonne zadania', val: record.biggestTimeSink }] : []),
    ];

    rows.forEach(({ key, val }) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'summary-row';

      const keyEl = document.createElement('span');
      keyEl.className = 'summary-key';
      keyEl.textContent = key;

      const valEl = document.createElement('span');
      valEl.className = 'summary-val';
      valEl.textContent = val;

      rowEl.appendChild(keyEl);
      rowEl.appendChild(valEl);
      summaryBox.appendChild(rowEl);
    });
  };

  const setSubmitting = (loading) => {
    if (!submitBtn || !submitBtnText) return;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('is-loading', loading);
    submitBtnText.textContent = loading
      ? 'Wysyłanie zgłoszenia...'
      : 'Zapisz się na rewolucję — chcę darmową konsultację';
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAllErrors();

    const data = collectFormData();
    const errors = validate(data);
    const errorKeys = Object.keys(errors);

    if (errorKeys.length > 0) {
      errorKeys.forEach((key) => setFieldError(key, errors[key]));
      showGlobalError('Sprawdź proszę zaznaczone pola formularza i uzupełnij brakujące dane.');
      const firstErrorField = form.querySelector(
        `[data-field="${errorKeys[0]}"] input, [data-field="${errorKeys[0]}"] textarea`
      );
      if (firstErrorField) firstErrorField.focus();
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(data),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (payload.fieldErrors && typeof payload.fieldErrors === 'object') {
          Object.entries(payload.fieldErrors).forEach(([key, msg]) => setFieldError(key, msg));
        }
        showGlobalError(
          payload.message ||
            'Nie udało się wysłać formularza. Spróbuj ponownie lub zadzwoń pod 731 040 977.'
        );
        return;
      }

      renderSummary(payload.submission || { id: 'OK', ...data });
      form.hidden = true;
      if (successBox) {
        successBox.classList.add('is-visible');
        successBox.focus();
      }
    } catch (_err) {
      showGlobalError(
        'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie lub napisz na mateusz.affek@gmail.com.'
      );
    } finally {
      setSubmitting(false);
    }
  });

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      form.reset();
      clearAllErrors();
      if (successBox) successBox.classList.remove('is-visible');
      form.hidden = false;
      form.fullName.focus();
    });
  }
})();
