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
     AI Bot Block-Builder Animation (Scroll-Driven + Smooth GIF Auto-Loop)
     ======================================================================== */
  const caseSection = document.getElementById('case-study');
  const botStage = document.getElementById('bot-stage');
  const botUnit = document.getElementById('ai-bot-unit');
  const botBeam = document.getElementById('bot-beam');
  const botRail = document.getElementById('bot-progress-rail');
  const botSparks = document.getElementById('bot-sparks');
  const botEyesNormal = document.getElementById('bot-eyes-normal');
  const botEyesHappy = document.getElementById('bot-eyes-happy');
  const botHudStatus = document.getElementById('bot-hud-status');
  const botReplayBtn = document.getElementById('bot-replay-btn');
  const botReplayLabel = document.getElementById('bot-replay-label');

  if (caseSection && botStage && botUnit) {
    const slotCentersX = [110, 290, 470, 650];
    const bricks = [0, 1, 2, 3].map((i) => document.getElementById(`bot-brick-${i + 1}`));
    const bridges = [1, 2, 3].map((i) => ({
      line: document.getElementById(`bot-bridge-${i}`),
      arrow: document.getElementById(`bot-arrow-${i}`),
    }));
    const cards = Array.from(caseSection.querySelectorAll('.bot-card'));
    const statusLabels = [
      'KLOCEK 01/04 • ZDJĘCIA',
      'KLOCEK 02/04 • POLECENIE',
      'KLOCEK 03/04 • POST + ROLKA',
      'KLOCEK 04/04 • PUBLIKACJA',
    ];

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const easeOutBack = (t) => {
      const c1 = 1.55;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    let targetProgress = 0;
    let smoothProgress = 0;
    let prevBotX = slotCentersX[0];
    let autoPlay = false;
    let autoStartTs = 0;
    let sectionVisible = false;
    const AUTO_CYCLE_MS = 7600;

    // On wide desktop (single horizontal row with shorter scroll travel), auto-loop gently when visible
    const isDesktopRow = () => window.innerWidth >= 860;

    const setAutoPlay = (enabled) => {
      autoPlay = enabled;
      if (enabled) {
        const safeSmooth = clamp(Number.isFinite(smoothProgress) ? smoothProgress : 0, 0, 1);
        autoStartTs = performance.now() - safeSmooth * (AUTO_CYCLE_MS * 0.76);
      }
      if (botReplayBtn) botReplayBtn.classList.toggle('is-playing', enabled);
      if (botReplayLabel) botReplayLabel.textContent = enabled ? 'Stop' : 'Auto';
    };

    const computeScrollProgress = () => {
      const flowGrid = document.getElementById('flow-steps');
      if (!flowGrid) return 0;
      const rect = flowGrid.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Start building as soon as the first block enters lower-middle viewport,
      // finish snapping block 4 comfortably before the grid leaves the screen
      const startY = vh * 0.78;
      const endY = Math.min(vh * 0.48, vh - rect.height * 0.35);
      const totalTravel = Math.max(180, startY - (endY - rect.height * 0.55));
      const traveled = startY - rect.top;
      return clamp(traveled / totalTravel, 0, 1);
    };

    const applyBotScene = (rawP) => {
      const p = clamp(Number.isFinite(rawP) ? rawP : 0, 0, 1);
      // Map overall 0..1 progress across 4 bricks (each gets 0.23 slice; final 0.08 holds celebration)
      const stageSpan = 0.23;
      const activeIdx = clamp(Math.floor(p / stageSpan), 0, 3);
      const localP = clamp((p - activeIdx * stageSpan) / stageSpan, 0, 1);
      const isComplete = p >= 0.92;

      // Compute smooth bot X position gliding between slot centers
      let botX = slotCentersX[0];
      if (isComplete) {
        botX = slotCentersX[3];
      } else {
        const movePhase = clamp(localP / 0.34, 0, 1);
        const fromX = activeIdx === 0 ? slotCentersX[0] : slotCentersX[activeIdx - 1];
        const toX = slotCentersX[activeIdx];
        const easedMove = 1 - Math.pow(1 - movePhase, 3);
        botX = fromX + (toX - fromX) * easedMove;
      }

      if (!Number.isFinite(botX)) botX = slotCentersX[0];
      if (!Number.isFinite(prevBotX)) prevBotX = botX;
      const vel = botX - prevBotX;
      prevBotX = botX;
      const tilt = clamp(vel * 0.9, -11, 11);
      const botY = isComplete ? 50 : 56 + (localP > 0.34 && localP < 0.84 ? 5 : 0);

      botUnit.setAttribute('transform', `translate(${botX.toFixed(1)}, ${botY.toFixed(1)}) rotate(${tilt.toFixed(1)})`);

      // Holographic tractor beam activates during brick drop phase
      const beamActive = !isComplete && localP >= 0.25 && localP <= 0.88;
      if (botBeam) {
        botBeam.setAttribute('opacity', beamActive ? '0.92' : '0.16');
        botBeam.setAttribute('fill', activeIdx === 3 ? 'url(#bot-beam-orange)' : 'url(#bot-beam-grad)');
      }

      // Expressive bot eyes: happy arcs when process is 100% assembled
      if (botEyesNormal && botEyesHappy) {
        botEyesNormal.setAttribute('opacity', isComplete ? '0' : '1');
        botEyesHappy.setAttribute('opacity', isComplete ? '1' : '0');
      }

      // Bottom glowing progress rail
      if (botRail) {
        botRail.setAttribute('width', (712 * clamp(p / 0.92, 0, 1)).toFixed(1));
        botRail.setAttribute('fill', isComplete ? '#e25525' : '#67d4f6');
      }

      // Place each of the 4 SVG Lego bricks + snap sparks
      let sparkSlot = -1;
      let sparkStrength = 0;

      bricks.forEach((brick, idx) => {
        if (!brick) return;
        const brickStart = idx * stageSpan + 0.05;
        const brickEnd = (idx + 1) * stageSpan - 0.02;
        const bp = clamp((p - brickStart) / Math.max(0.05, brickEnd - brickStart), 0, 1);

        if (bp <= 0.01) {
          brick.setAttribute('opacity', '0');
          brick.setAttribute('transform', 'translate(0, -68)');
        } else if (bp < 1) {
          const eased = easeOutBack(bp);
          const dy = (1 - eased) * -68;
          brick.setAttribute('opacity', Math.min(1, bp * 2.2).toFixed(2));
          brick.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
          if (bp > 0.78) {
            sparkSlot = idx;
            sparkStrength = 1 - (bp - 0.78) / 0.22;
          }
        } else {
          brick.setAttribute('opacity', '1');
          brick.setAttribute('transform', 'translate(0, 0)');
        }
      });

      // Magnetic snap sparks burst
      if (botSparks) {
        if (sparkSlot >= 0 && sparkStrength > 0.05) {
          const sx = slotCentersX[sparkSlot];
          const sc = 0.7 + (1 - sparkStrength) * 0.7;
          botSparks.setAttribute('transform', `translate(${sx}, 162) scale(${sc.toFixed(2)})`);
          botSparks.setAttribute('opacity', sparkStrength.toFixed(2));
        } else {
          botSparks.setAttribute('opacity', '0');
        }
      }

      // Light up glowing connector bridges between locked bricks
      bridges.forEach((b, idx) => {
        const locked = p >= (idx + 1) * stageSpan;
        const op = locked ? '1' : '0';
        if (b.line) b.line.setAttribute('opacity', op);
        if (b.arrow) b.arrow.setAttribute('opacity', op);
      });

      // Sync the 4 detailed cards below
      cards.forEach((card, idx) => {
        const badge = card.querySelector('.block-state-badge');
        const isLocked = p >= (idx + 1) * stageSpan - 0.02 || isComplete;
        const isBuilding = !isLocked && p >= idx * stageSpan - 0.02;

        card.classList.toggle('is-locked', isLocked);
        card.classList.toggle('is-building', isBuilding);
        card.classList.toggle('is-pending', !isLocked && !isBuilding);

        if (badge) {
          if (isLocked) {
            badge.textContent = idx === 3 ? '✓ Opublikowano' : '✓ Ułożono';
          } else if (isBuilding) {
            badge.textContent = 'Bot układa...';
          } else {
            badge.textContent = 'Czeka';
          }
        }
      });

      // Update live HUD status text (short & readable on mobile with zero ellipsis)
      botStage.classList.toggle('is-complete', isComplete);
      if (botHudStatus) {
        if (p < 0.03) {
          botHudStatus.textContent = 'BOT GOTOWY • PRZEWIŃ W DÓŁ';
        } else if (isComplete) {
          botHudStatus.textContent = '✓ GOTOWE • FB · IG · WWW';
        } else {
          botHudStatus.textContent = statusLabels[activeIdx];
        }
      }
    };

    if (prefersReduced) {
      applyBotScene(1);
    } else {
      const tickBot = (now) => {
        if (autoPlay && sectionVisible) {
          const elapsed = Math.max(0, now - autoStartTs);
          const cycle = (elapsed % AUTO_CYCLE_MS) / AUTO_CYCLE_MS;
          targetProgress = cycle < 0.76 ? cycle / 0.76 : 1;
        } else {
          targetProgress = computeScrollProgress();
        }

        const diff = targetProgress - smoothProgress;
        if (Math.abs(diff) > 0.0008) {
          smoothProgress = clamp(smoothProgress + diff * 0.14, 0, 1);
        } else {
          smoothProgress = clamp(targetProgress, 0, 1);
        }

        applyBotScene(smoothProgress);
        window.requestAnimationFrame(tickBot);
      };

      // Clicking Auto / Stop toggles hands-free GIF loop
      if (botReplayBtn) {
        botReplayBtn.addEventListener('click', () => {
          if (autoPlay) {
            setAutoPlay(false);
          } else {
            smoothProgress = 0;
            autoStartTs = performance.now();
            setAutoPlay(true);
          }
        });
      }

      // Clicking any of the 4 cards snaps the bot straight to that block
      cards.forEach((card, idx) => {
        card.addEventListener('click', () => {
          setAutoPlay(false);
          targetProgress = idx === 3 ? 1 : (idx + 1) * 0.23 - 0.01;
          smoothProgress = targetProgress;
          applyBotScene(smoothProgress);
        });
      });

      // If user scrolls manually on mobile while auto-loop is running, hand control back to scroll
      let lastScrollY = window.scrollY;
      window.addEventListener(
        'scroll',
        () => {
          const delta = Math.abs(window.scrollY - lastScrollY);
          lastScrollY = window.scrollY;
          if (autoPlay && delta > 35 && !isDesktopRow()) {
            setAutoPlay(false);
          }
        },
        { passive: true }
      );

      // Observe visibility; auto-play gently on wide desktop so the 1-row grid stays alive like a GIF
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            sectionVisible = entries[0]?.isIntersecting || false;
            if (sectionVisible && isDesktopRow() && !autoPlay) {
              setAutoPlay(true);
            } else if (!sectionVisible && autoPlay) {
              setAutoPlay(false);
            }
          },
          { threshold: 0.15 }
        );
        observer.observe(caseSection);
      }

      applyBotScene(computeScrollProgress());
      window.requestAnimationFrame(tickBot);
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
