import {
  LANGUAGE_OPTIONS,
  FIRST_AID_CONTENT,
  TRIAGE_STEP_ORDER,
  evaluateTriageGuidance
} from '../data/first-aid-content.js';
import { VoiceAssistant } from '../services/voice-assistant.js';
import { storage } from '../core/storage.js';
import { icon } from '../components/icons.js';
import { showToast } from '../components/toast.js';

const LANG_STORAGE_KEY = 'first_aid_lang';
const AUTO_READ_STORAGE_KEY = 'first_aid_auto_read';
const LATEST_TRIAGE_STORAGE_KEY = 'latest_triage_summary';

const REFERENCE_GUIDE_IDS = [
  'unconsciousBreathing',
  'notBreathing',
  'severeBleeding',
  'neckSpine'
];

function getLangMeta(code) {
  return LANGUAGE_OPTIONS.find((l) => l.code === code) || LANGUAGE_OPTIONS[0];
}

function getContent(code) {
  return FIRST_AID_CONTENT[code] || FIRST_AID_CONTENT.en;
}

function formatTemplate(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined ? String(vars[key]) : ''));
}

function renderGuideCard(guide, guideId, content, { showReadButton = true } = {}) {
  const cardClass = guide.severity === 'urgent'
    ? 'fa-guide-card fa-guide-card--urgent'
    : guide.severity === 'caution'
      ? 'fa-guide-card fa-guide-card--caution'
      : 'fa-guide-card';

  const badgeClass = guide.severity === 'urgent'
    ? 'badge--red'
    : guide.severity === 'caution'
      ? 'badge--amber'
      : 'badge--teal';

  const stepsHtml = guide.steps
    .map((step, index) => `
      <li>
        <span class="fa-step-num" aria-hidden="true">${index + 1}</span>
        <span>${step}</span>
      </li>
    `)
    .join('');

  return `
    <article class="${cardClass}" data-guide-id="${guideId}">
      <div class="fa-guide-card__head">
        <h3 class="fa-guide-card__title">${guide.title}</h3>
        <span class="badge ${badgeClass}">${guide.badge}</span>
      </div>

      <ol class="fa-step-list">${stepsHtml}</ol>

      <div class="fa-guide-card__warning" role="note">
        ${guide.warning}
      </div>

      ${showReadButton ? `
        <div class="fa-guide-card__actions">
          <button type="button" class="btn btn--outline btn--sm" data-read-guide="${guideId}">
            ${icon('volume2', 'icon--sm')}
            ${content.readAloud}
          </button>
          <a href="tel:112" class="badge badge--red" aria-label="Call 112">${icon('phone', 'icon--sm')} 112</a>
        </div>
      ` : ''}
    </article>
  `;
}

export function renderFirstAidView() {
  const page = document.createElement('div');
  page.setAttribute('data-fa-root', 'true');
  return page;
}

export function mountFirstAidView(page) {
  const voice = new VoiceAssistant();

  const savedLang = storage.get(LANG_STORAGE_KEY, 'en');
  let lang = FIRST_AID_CONTENT[savedLang] ? savedLang : 'en';
  let autoRead = Boolean(storage.get(AUTO_READ_STORAGE_KEY, true));
  let mode = 'intro'; // intro | question | results
  let stepIndex = 0;
  let answers = { responding: null, breathing: null, bleeding: null };
  let isSpeaking = false;
  let voiceFallbackNotice = '';

  function getActiveLocale() {
    return getLangMeta(lang).locale;
  }

  function updateVoiceUiState() {
    const indicator = page.querySelector('[data-fa-speaking]');
    const stopBtn = page.querySelector('[data-fa-stop-voice]');
    if (indicator) indicator.hidden = !isSpeaking;
    if (stopBtn) stopBtn.disabled = !isSpeaking;
  }

  function speakText(text, { userTriggered = false } = {}) {
    const content = getContent(lang);
    const meta = getLangMeta(lang);

    if (!voice.supported) {
      if (userTriggered) {
        showToast({
          title: 'Speech unavailable',
          message: content.voiceUnsupported,
          variant: 'warning'
        });
      }
      return;
    }

    voice.speak(text, meta.locale, {
      onStart: (match) => {
        isSpeaking = true;
        voiceFallbackNotice = (!match.exactMatch && !match.baseMatch)
          ? formatTemplate(content.voiceFallback, { lang: meta.label })
          : '';
        updateVoiceUiState();
        const noticeEl = page.querySelector('[data-fa-voice-fallback]');
        if (noticeEl) {
          noticeEl.hidden = !voiceFallbackNotice;
          noticeEl.textContent = voiceFallbackNotice;
        }
      },
      onEnd: () => {
        isSpeaking = false;
        updateVoiceUiState();
      },
      onError: () => {
        isSpeaking = false;
        updateVoiceUiState();
        if (userTriggered) {
          showToast({
            title: 'Voice notice',
            message: content.voiceError,
            variant: 'warning'
          });
        }
      }
    });
  }

  function speakCurrentQuestion(userTriggered = false) {
    const content = getContent(lang);
    const key = TRIAGE_STEP_ORDER[stepIndex];
    const q = content.questions[key];
    if (!q) return;
    speakText(`${q.prompt} ${q.hint} ${content.yes} / ${content.no}.`, { userTriggered });
  }

  function speakGuide(guideId) {
    const content = getContent(lang);
    const guide = content.guides[guideId];
    if (!guide) return;
    const text = `${guide.title}. ${guide.steps.join(' ')} ${guide.warning}`;
    speakText(text, { userTriggered: true });
  }

  function persistTriageSummary() {
    const result = evaluateTriageGuidance(answers);
    storage.set(LATEST_TRIAGE_STORAGE_KEY, {
      mode: 'PROTOTYPE_TRIAGE_SUMMARY',
      nonDiagnosticNotice: 'Basic bystander answers only — not a medical diagnosis.',
      language: lang,
      answers: { ...answers },
      priorityLevel: result.level,
      recommendedGuideIds: result.guideIds,
      completedAt: new Date().toISOString()
    });
  }

  function resetTriage() {
    voice.stop();
    isSpeaking = false;
    answers = { responding: null, breathing: null, bleeding: null };
    stepIndex = 0;
    mode = 'intro';
    render();
  }

  function renderTriageSection(content) {
    if (mode === 'intro') {
      return `
        <div class="fa-start-panel">
          <div class="fa-start-panel__icon" aria-hidden="true">${icon('heartPulse', 'icon--xl')}</div>
          <h2 class="fa-start-panel__title">${content.startTitle}</h2>
          <p class="fa-start-panel__desc">${content.startDesc}</p>

          <button type="button" class="btn btn--emergency btn--lg fa-primary-cta" id="fa-start-btn">
            ${icon('heartPulse', 'icon--md')}
            ${content.startButton}
          </button>

          <span style="font-size: var(--text-xs); color: var(--text-muted);">${content.startHint}</span>
        </div>
      `;
    }

    if (mode === 'question') {
      const stepKey = TRIAGE_STEP_ORDER[stepIndex];
      const q = content.questions[stepKey];

      const segments = TRIAGE_STEP_ORDER.map((_, idx) => {
        const cls = idx < stepIndex
          ? 'fa-progress__seg fa-progress__seg--done'
          : idx === stepIndex
            ? 'fa-progress__seg fa-progress__seg--current'
            : 'fa-progress__seg';
        return `<span class="${cls}"></span>`;
      }).join('');

      return `
        <div class="fa-progress">
          <div class="fa-progress__head">
            <span>${formatTemplate(content.stepLabel, { current: stepIndex + 1, total: TRIAGE_STEP_ORDER.length })}</span>
            <span class="fa-speaking-indicator" data-fa-speaking ${isSpeaking ? '' : 'hidden'}>
              ${icon('volume2', 'icon--sm')}
              ${content.speakingLabel}
            </span>
          </div>
          <div class="fa-progress__track" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${stepIndex + 1}">
            ${segments}
          </div>
        </div>

        <div class="fa-question-box">
          <h2 class="fa-question-box__text" id="fa-active-question">${q.prompt}</h2>
          <p class="fa-question-box__hint">${q.hint}</p>

          <div class="fa-question-box__audio">
            <button type="button" class="btn btn--outline btn--sm" id="fa-read-question-btn" ${voice.supported ? '' : 'disabled'}>
              ${icon('volume2', 'icon--sm')}
              ${content.readAloud}
            </button>
            <button type="button" class="btn btn--outline btn--sm" data-fa-stop-voice ${isSpeaking ? '' : 'disabled'}>
              ${icon('volumeX', 'icon--sm')}
              ${content.stopVoice}
            </button>
          </div>
        </div>

        <div class="fa-answer-grid">
          <button type="button" class="fa-answer-btn fa-answer-btn--yes" data-fa-answer="yes">
            ${icon('checkCircle', 'icon--lg')}
            <span>${content.yes}</span>
          </button>
          <button type="button" class="fa-answer-btn fa-answer-btn--no" data-fa-answer="no">
            ${icon('alertTriangle', 'icon--lg')}
            <span>${content.no}</span>
          </button>
        </div>

        <div class="fa-triage-footer">
          <button type="button" class="btn btn--outline btn--sm" id="fa-prev-btn" ${stepIndex === 0 ? 'disabled' : ''}>
            ${icon('arrowLeft', 'icon--sm')}
            ${content.back}
          </button>

          <button type="button" class="btn btn--navy btn--sm" id="fa-restart-btn">
            ${icon('refresh', 'icon--sm')}
            ${content.startAgain}
          </button>
        </div>
      `;
    }

    // mode === 'results'
    const result = evaluateTriageGuidance(answers);
    const resultBadgeClass = result.level === 'urgent'
      ? 'badge--red'
      : result.level === 'caution'
        ? 'badge--amber'
        : 'badge--teal';

    const answerChips = TRIAGE_STEP_ORDER.map((key) => {
      const val = answers[key];
      const q = content.questions[key];
      const isUrgentAnswer = (key === 'responding' && val === false)
        || (key === 'breathing' && val === false)
        || (key === 'bleeding' && val === true);

      return `
        <div class="fa-summary-chip ${isUrgentAnswer ? 'fa-summary-chip--urgent' : 'fa-summary-chip--ok'}">
          <span class="fa-summary-chip__q">${q.shortLabel}</span>
          <span class="fa-summary-chip__a">${val ? content.yes : content.no}</span>
        </div>
      `;
    }).join('');

    const cardsHtml = result.guideIds
      .map((id) => renderGuideCard(content.guides[id], id, content, { showReadButton: voice.supported }))
      .join('');

    return `
      <div style="display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3);">
          <span class="badge ${resultBadgeClass}">${content.resultBadges[result.level]}</span>
          <button type="button" class="btn btn--navy btn--sm" id="fa-restart-btn">
            ${icon('refresh', 'icon--sm')}
            ${content.startAgain}
          </button>
        </div>

        <h2 style="font-size: clamp(1.3rem, 2.8vw, 1.75rem); color: var(--navy-900);">${content.resultsTitle}</h2>
        <p style="font-size: var(--text-sm); color: var(--text-muted); line-height: 1.6;">${content.resultsSubtitle}</p>
      </div>

      <div class="alert alert--error" role="alert">
        <span class="alert__icon">${icon('phone', 'icon--md')}</span>
        <div class="alert__content">${content.noContactReminder}</div>
      </div>

      <div>
        <div class="cd-subsection-title" style="margin-bottom: var(--space-2);">${content.yourAnswersLabel}</div>
        <div class="fa-summary-chips">${answerChips}</div>
      </div>

      <div class="fa-guides-grid">${cardsHtml}</div>

      <div class="fa-triage-footer">
        <button type="button" class="btn btn--navy" id="fa-restart-bottom-btn">
          ${icon('refresh', 'icon--sm')}
          ${content.startAgain}
        </button>

        <a href="#/hospital-finder" class="btn btn--outline">
          ${icon('hospital', 'icon--sm')}
          ${content.hospitalFinderLink}
        </a>
      </div>
    `;
  }

  function render() {
    const content = getContent(lang);
    const meta = getLangMeta(lang);

    const langButtons = LANGUAGE_OPTIONS.map((option) => `
      <button
        type="button"
        class="fa-lang-pill"
        data-fa-lang="${option.code}"
        aria-pressed="${option.code === lang}"
      >
        ${option.nativeName}${option.code !== 'en' ? ` <span style="opacity: 0.72; font-weight: 500;">(${option.label})</span>` : ''}
      </button>
    `).join('');

    const referenceCards = REFERENCE_GUIDE_IDS
      .map((id) => renderGuideCard(content.guides[id], id, content, { showReadButton: voice.supported }))
      .join('');

    const safetyHtml = content.safetyRules
      .map((rule) => `
        <div class="fa-safety-item">
          ${icon('shieldAlert', 'icon--md')}
          <span>${rule}</span>
        </div>
      `)
      .join('');

    const voiceStatusBadge = voice.supported
      ? `<span class="badge badge--teal">${icon('volume2', 'icon--sm')} Speech Ready (${meta.label})</span>`
      : `<span class="badge badge--amber">${icon('volumeX', 'icon--sm')} Text Mode</span>`;

    page.innerHTML = `
      <section class="page-hero">
        <div class="container page-hero__inner">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">${content.heroTitle}</span>
          </nav>

          <div class="page-hero__row">
            <div class="page-hero__heading">
              <div class="page-hero__icon" aria-hidden="true">${icon('heartPulse', 'icon--lg')}</div>
              <div>
                <span class="badge badge--teal-dark">${content.heroEyebrow}</span>
                <h1 class="page-hero__title">${content.heroTitle}</h1>
                <p class="page-hero__desc">${content.heroDesc}</p>
              </div>
            </div>

            <a href="#/" class="btn btn--ghost-light btn--sm">
              ${icon('arrowLeft', 'icon--sm')}
              ${content.backHome}
            </a>
          </div>
        </div>
      </section>

      <div class="container module-content" lang="${lang}">
        <!-- Always-Visible 112 / 108 Emergency Call Banner -->
        <section class="fa-call-banner" role="region" aria-label="Emergency call numbers">
          <div class="fa-call-banner__text">
            <span class="fa-call-banner__icon" aria-hidden="true">${icon('phone', 'icon--lg')}</span>
            <div>
              <div class="fa-call-banner__title">${content.callTitle}</div>
              <p class="fa-call-banner__sub">${content.callSub}</p>
            </div>
          </div>

          <div class="fa-call-banner__actions">
            <a href="tel:112" class="fa-dial-btn" aria-label="${content.call112} (${content.call112Sub})">
              ${icon('phone', 'icon--sm')}
              <span><span class="fa-dial-btn__num">112</span> · ${content.call112Sub}</span>
            </a>
            <a href="tel:108" class="fa-dial-btn fa-dial-btn--secondary" aria-label="${content.call108} (${content.call108Sub})">
              ${icon('ambulance', 'icon--sm')}
              <span><span class="fa-dial-btn__num">108</span> · ${content.call108Sub}</span>
            </a>
          </div>
        </section>

        <!-- Medical Disclaimer -->
        <div class="alert alert--warning" role="note">
          <span class="alert__icon">${icon('alertTriangle', 'icon--md')}</span>
          <div class="alert__content">
            <div class="alert__title">${content.disclaimerTitle}</div>
            ${content.disclaimerBody}
          </div>
        </div>

        <!-- Language Selector & Web Speech Controls -->
        <section class="fa-toolbar" aria-label="Language and voice settings">
          <div class="fa-lang-group">
            <span class="fa-lang-label">${icon('globe', 'icon--sm')} ${content.languageLabel}</span>
            <div class="fa-lang-pills" role="group" aria-label="${content.languageLabel}">
              ${langButtons}
            </div>
          </div>

          <div class="fa-voice-group">
            ${voiceStatusBadge}
            ${voice.supported ? `
              <label class="fa-auto-toggle">
                <input type="checkbox" id="fa-auto-read-checkbox" ${autoRead ? 'checked' : ''}>
                <span>${content.autoReadLabel}</span>
              </label>
              <button type="button" class="btn btn--outline btn--sm" data-fa-stop-voice ${isSpeaking ? '' : 'disabled'}>
                ${icon('volumeX', 'icon--sm')}
                ${content.stopVoice}
              </button>
            ` : ''}
          </div>
        </section>

        ${!voice.supported ? `
          <div class="fa-voice-note" role="status">${content.voiceUnsupported}</div>
        ` : `
          <div class="fa-voice-note" data-fa-voice-fallback role="status" ${voiceFallbackNotice ? '' : 'hidden'}>${voiceFallbackNotice}</div>
        `}

        <!-- Main Interactive 3-Step Triage Card -->
        <section class="fa-triage-card" aria-label="Three-step emergency voice triage">
          ${renderTriageSection(content)}
        </section>

        <!-- Critical Do-Not Safety Rules -->
        <section aria-label="${content.safetyHeading}">
          <div class="fa-section-heading">
            <h2>${content.safetyHeading}</h2>
          </div>
          <div class="fa-safety-grid">${safetyHtml}</div>
        </section>

        <!-- Always-Accessible Quick Reference Guides -->
        <section aria-label="${content.allGuidesTitle}">
          <div class="fa-section-heading">
            <div>
              <h2>${content.allGuidesTitle}</h2>
              <p>${content.allGuidesSubtitle}</p>
            </div>
          </div>
          <div class="fa-guides-grid">${referenceCards}</div>
        </section>
      </div>
    `;

    bindEvents();
    updateVoiceUiState();
  }

  function bindEvents() {
    // Language switcher
    page.querySelectorAll('[data-fa-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.faLang;
        if (!FIRST_AID_CONTENT[nextLang] || nextLang === lang) return;
        voice.stop();
        isSpeaking = false;
        voiceFallbackNotice = '';
        lang = nextLang;
        storage.set(LANG_STORAGE_KEY, lang);
        render();
        const langMeta = getLangMeta(lang);
        showToast({
          title: 'Language updated',
          message: `Switched First Aid guide to ${langMeta.nativeName} (${langMeta.label}).`,
          variant: 'info'
        });
      });
    });

    // Auto-read toggle
    const autoCheckbox = page.querySelector('#fa-auto-read-checkbox');
    if (autoCheckbox) {
      autoCheckbox.addEventListener('change', (e) => {
        autoRead = Boolean(e.target.checked);
        storage.set(AUTO_READ_STORAGE_KEY, autoRead);
      });
    }

    // Stop speech buttons
    page.querySelectorAll('[data-fa-stop-voice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        voice.stop();
        isSpeaking = false;
        updateVoiceUiState();
      });
    });

    // Start Emergency First Aid button
    const startBtn = page.querySelector('#fa-start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        answers = { responding: null, breathing: null, bleeding: null };
        stepIndex = 0;
        mode = 'question';
        render();
        if (autoRead && voice.supported) {
          speakCurrentQuestion(false);
        }
        const heading = page.querySelector('#fa-active-question');
        if (heading) heading.focus?.();
      });
    }

    // Read current question aloud
    const readQBtn = page.querySelector('#fa-read-question-btn');
    if (readQBtn) {
      readQBtn.addEventListener('click', () => {
        speakCurrentQuestion(true);
      });
    }

    // Yes / No answer buttons
    page.querySelectorAll('[data-fa-answer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = TRIAGE_STEP_ORDER[stepIndex];
        answers[key] = btn.dataset.faAnswer === 'yes';
        voice.stop();
        isSpeaking = false;

        if (stepIndex < TRIAGE_STEP_ORDER.length - 1) {
          stepIndex += 1;
          render();
          if (autoRead && voice.supported) {
            speakCurrentQuestion(false);
          }
        } else {
          mode = 'results';
          persistTriageSummary();
          render();
          if (autoRead && voice.supported) {
            const content = getContent(lang);
            const result = evaluateTriageGuidance(answers);
            const firstGuide = content.guides[result.guideIds[0]];
            if (firstGuide) {
              speakText(`${content.resultBadges[result.level]}. ${firstGuide.title}. ${firstGuide.steps[0]}`, { userTriggered: false });
            }
          }
        }
      });
    });

    // Previous Question button
    const prevBtn = page.querySelector('#fa-prev-btn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (stepIndex > 0) {
          voice.stop();
          isSpeaking = false;
          stepIndex -= 1;
          render();
        }
      });
    }

    // Start Again buttons
    ['#fa-restart-btn', '#fa-restart-bottom-btn'].forEach((selector) => {
      const btn = page.querySelector(selector);
      if (btn) {
        btn.addEventListener('click', () => {
          resetTriage();
          showToast({
            title: 'Triage reset',
            message: 'All answers cleared. Ready to start again.',
            variant: 'info'
          });
        });
      }
    });

    // Read individual guide cards aloud
    page.querySelectorAll('[data-read-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        speakGuide(btn.dataset.readGuide);
      });
    });
  }

  render();

  // Check if locale voice is absent so user sees a helpful note when supported
  if (voice.supported) {
    const match = voice.findVoiceForLocale(getActiveLocale());
    if (!match.exactMatch && !match.baseMatch) {
      voiceFallbackNotice = formatTemplate(getContent(lang).voiceFallback, { lang: getLangMeta(lang).label });
      const noticeEl = page.querySelector('[data-fa-voice-fallback]');
      if (noticeEl) {
        noticeEl.hidden = false;
        noticeEl.textContent = voiceFallbackNotice;
      }
    }
  }

  // Cleanup active speech synthesis on route leave
  return () => {
    voice.destroy();
  };
}
