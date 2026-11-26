(() => {
  'use strict';

  const STORAGE_KEY = 'info_grade4_sem1_progress_v1';
  const DATA = window.GRADE4_TEXTBOOK;
  const ALL_LESSONS = DATA.sections.flatMap(sec =>
    sec.lessons.map(l => ({ ...l, section: sec }))
  );

  const RANKS = [
    { minXp: 450, label: '🏆 Грандмайстер інформатики' },
    { minXp: 300, label: '🚀 Архітектор алгоритмів' },
    { minXp: 180, label: '📁 Майстер файлів' },
    { minXp: 80, label: '🧭 Кіберскаут' },
    { minXp: 0, label: '🌱 Юний дослідник' }
  ];

  const state = {
    view: 'map', // 'map' | 'lesson' | 'glossary'
    activeLessonId: ALL_LESSONS[0].id,
    searchQuery: '',
    glossaryQuery: '',
    progress: loadProgress()
  };

  // DOM refs
  const mainCanvas = document.getElementById('main-canvas');
  const sidebar = document.getElementById('sidebar');
  const sidebarTree = document.getElementById('sidebar-tree');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const readingBar = document.getElementById('reading-progress-bar');
  const xpEl = document.getElementById('xp-value');
  const rankEl = document.getElementById('student-rank');
  const doneEl = document.getElementById('done-count');
  const stripFill = document.getElementById('progress-strip-fill');
  const soundToggle = document.getElementById('sound-toggle');
  const boardToggle = document.getElementById('board-toggle');
  const resetBtn = document.getElementById('reset-btn');
  const toastContainer = document.getElementById('xp-toast-container');
  const modeTabs = document.querySelectorAll('.mode-tab[data-view]');
  const brandHomeBtn = document.getElementById('brand-home-btn');

  // Break modal
  const breakBtn = document.getElementById('break-btn');
  const breakModal = document.getElementById('break-modal');
  const breakModalClose = document.getElementById('break-modal-close');
  const breakCardsEl = document.getElementById('break-cards');
  const breakTimerDisplay = document.getElementById('break-timer-display');
  const breakTimerStart = document.getElementById('break-timer-start');
  let breakTimerId = null;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          xp: parsed.xp || 0,
          completedLessons: parsed.completedLessons || {},
          answeredQuiz: parsed.answeredQuiz || {},
          completedInteractives: parsed.completedInteractives || {},
          soundEnabled: parsed.soundEnabled !== false,
          boardMode: Boolean(parsed.boardMode)
        };
      }
    } catch { /* ignore */ }
    return {
      xp: 0,
      completedLessons: {},
      answeredQuiz: {},
      completedInteractives: {},
      soundEnabled: true,
      boardMode: false
    };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch { /* ignore */ }
  }

  // Web Audio pleasant micro-sounds
  let audioCtx = null;
  function playTone(freq, dur = 0.09, type = 'sine', delay = 0) {
    if (!state.progress.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch { /* ignore */ }
  }

  function playSuccess() {
    playTone(659.25, 0.09, 'triangle', 0);
    playTone(880, 0.14, 'triangle', 0.07);
  }
  function playError() {
    playTone(260, 0.12, 'sawtooth', 0);
  }

  function addXp(amount, reason) {
    state.progress.xp += amount;
    saveProgress();
    updateHud();
    playSuccess();
    const toast = document.createElement('div');
    toast.className = 'xp-toast';
    toast.textContent = `+${amount} XP · ${reason}`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function updateHud() {
    const doneCount = Object.keys(state.progress.completedLessons).length;
    const total = ALL_LESSONS.length;
    xpEl.textContent = state.progress.xp;
    doneEl.textContent = `${doneCount} / ${total}`;
    stripFill.style.width = `${Math.round((doneCount / total) * 100)}%`;
    const rank = RANKS.find(r => state.progress.xp >= r.minXp) || RANKS[RANKS.length - 1];
    rankEl.textContent = rank.label;
    soundToggle.textContent = state.progress.soundEnabled ? '🔊' : '🔇';
    soundToggle.setAttribute('aria-pressed', String(state.progress.soundEnabled));
    document.body.classList.toggle('board-mode', state.progress.boardMode);
    boardToggle.setAttribute('aria-pressed', String(state.progress.boardMode));
  }

  function renderSidebar() {
    sidebarTree.innerHTML = DATA.sections.map(sec => `
      <div class="nav-section">
        <div class="nav-section-head" style="background:${sec.theme.tint};color:${sec.theme.dark}">
          <span>Розділ ${sec.number}.</span>
          <span>${sec.title}</span>
        </div>
        ${sec.lessons.map(l => {
          const isDone = Boolean(state.progress.completedLessons[l.id]);
          const isActive = state.view === 'lesson' && state.activeLessonId === l.id;
          return `
            <button type="button" class="nav-lesson-btn ${isDone ? 'is-done' : ''} ${isActive ? 'is-active' : ''}" data-open-lesson="${l.id}">
              <span class="nav-lesson-num">${isDone ? '✓' : l.number}</span>
              <span class="nav-lesson-meta">
                <span class="nav-lesson-title">${l.icon} ${l.bookTitle}</span>
                <span class="nav-lesson-sub">с. ${l.pages}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
    `).join('');

    sidebarTree.querySelectorAll('[data-open-lesson]').forEach(btn => {
      btn.addEventListener('click', () => {
        openLesson(btn.dataset.openLesson);
        closeMobileSidebar();
      });
    });
  }

  function setActiveTabs() {
    modeTabs.forEach(tab => {
      const active = tab.dataset.view === state.view;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  }

  function updateUrlHash(hashStr) {
    try {
      if (window.location.hash !== hashStr) {
        history.replaceState(null, '', hashStr);
      }
    } catch {
      window.location.hash = hashStr;
    }
  }

  function getLessonShareUrl(lesson) {
    const base = window.location.href.split('#')[0].split('?')[0];
    return `${base}#lesson=${lesson.number}`;
  }

  function showToast(text) {
    const toast = document.createElement('div');
    toast.className = 'xp-toast';
    toast.textContent = text;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function openMap(skipHash) {
    state.view = 'map';
    document.body.dataset.section = '1';
    if (!skipHash) updateUrlHash('#map');
    setActiveTabs();
    renderSidebar();
    renderMap();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openGlossary(skipHash) {
    state.view = 'glossary';
    document.body.dataset.section = '3';
    if (!skipHash) updateUrlHash('#glossary');
    setActiveTabs();
    renderSidebar();
    renderGlossary();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openLesson(lessonId, skipHash) {
    const lesson = ALL_LESSONS.find(l => l.id === lessonId || String(l.number) === String(lessonId)) || ALL_LESSONS[0];
    state.view = 'lesson';
    state.activeLessonId = lesson.id;
    document.body.dataset.section = String(lesson.section.number);
    if (!skipHash) updateUrlHash(`#lesson=${lesson.number}`);
    setActiveTabs();
    renderSidebar();
    renderLesson(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function routeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const qLesson = params.get('lesson') || params.get('u');
    const hash = (window.location.hash || '').replace(/^#/, '');

    if (qLesson) {
      openLesson(qLesson, true);
      return;
    }
    if (hash.startsWith('lesson=')) {
      openLesson(hash.slice('lesson='.length), true);
      return;
    }
    if (/^u-\d+$/i.test(hash)) {
      openLesson(hash.toLowerCase(), true);
      return;
    }
    if (hash === 'glossary') {
      openGlossary(true);
      return;
    }
    openMap(true);
  }

  function renderMap() {
    const q = state.searchQuery.trim().toLowerCase();
    const nextUnlearned = ALL_LESSONS.find(l => !state.progress.completedLessons[l.id]) || ALL_LESSONS[0];

    mainCanvas.innerHTML = `
      <section class="map-hero">
        <div>
          <span class="map-hero-kicker">Видавництво «Ранок» (2026) · І семестр</span>
          <h1>Інформатика • 4 клас</h1>
          <p>Усі 15 уроків І семестру за твоїм календарним планом: теорія, словничок, інтерактивні тренажери, STEM-лабораторія, логічні задачі та тести з XP!</p>
        </div>
        <div class="map-hero-actions">
          <button type="button" class="btn btn-white" id="continue-btn">🚀 Урок ${nextUnlearned.number}: ${nextUnlearned.bookTitle}</button>
        </div>
      </section>

      <div class="map-toolbar">
        <input type="search" id="map-search" class="search-input" placeholder="🔍 Пошук теми або уроку (наприклад: Скретч, файли, логіка)..." value="${state.searchQuery}" />
      </div>

      <div id="map-sections">
        ${DATA.sections.map(sec => {
          const filtered = sec.lessons.filter(l => {
            if (!q) return true;
            return (
              l.bookTitle.toLowerCase().includes(q) ||
              l.calendarTitle.toLowerCase().includes(q) ||
              String(l.number) === q
            );
          });
          if (!filtered.length) return '';
          return `
            <section class="section-block">
              <div class="section-banner" style="background:${sec.theme.primary}">
                <span class="section-num-chip">РОЗДІЛ ${sec.number}</span>
                <div>
                  <h2>${sec.title}</h2>
                  <p>${sec.description}</p>
                </div>
              </div>
              <div class="lessons-grid">
                ${filtered.map(l => {
                  const done = Boolean(state.progress.completedLessons[l.id]);
                  return `
                    <button type="button" class="lesson-card ${done ? 'is-done' : ''}" data-card-lesson="${l.id}">
                      <div class="lesson-card-top">
                        <span class="lesson-pill" style="background:${sec.theme.tint};color:${sec.theme.dark}">
                          ${l.icon} Урок ${l.number}
                        </span>
                        <span class="lesson-date">с. ${l.pages}</span>
                      </div>
                      <h3>${l.bookTitle}</h3>
                      <p class="lesson-card-cal">${l.calendarTitle}</p>
                      <div class="lesson-card-foot" style="color:${done ? '#1e8449' : sec.theme.dark}">
                        <span>${done ? '✅ Урок пройдено' : '🎮 Теорія + тренажер + тест'}</span>
                        <span>Відкрити →</span>
                      </div>
                    </button>
                  `;
                }).join('')}
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;

    const contBtn = document.getElementById('continue-btn');
    if (contBtn) contBtn.addEventListener('click', () => openLesson(nextUnlearned.id));

    const searchInp = document.getElementById('map-search');
    if (searchInp) {
      searchInp.addEventListener('input', e => {
        state.searchQuery = e.target.value;
        renderMap();
        const fresh = document.getElementById('map-search');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
    }

    mainCanvas.querySelectorAll('[data-card-lesson]').forEach(card => {
      card.addEventListener('click', () => openLesson(card.dataset.cardLesson));
    });
  }

  function renderLesson(lesson) {
    const idx = ALL_LESSONS.findIndex(l => l.id === lesson.id);
    const prev = idx > 0 ? ALL_LESSONS[idx - 1] : null;
    const next = idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null;
    const isDone = Boolean(state.progress.completedLessons[lesson.id]);

    mainCanvas.innerHTML = `
      <article class="lesson-article">
        <div class="lesson-header-card">
          <div class="lesson-sec-strip">
            <span>Розділ ${lesson.section.number}. ${lesson.section.title}</span>
            <div class="lesson-sec-right">
              <span>Урок ${lesson.number} · Підручник с. ${lesson.pages}</span>
              <button type="button" class="share-lesson-btn" id="share-lesson-btn" title="Скопіювати пряме посилання на цей урок для учнів">🔗 Посилання на урок</button>
            </div>
          </div>
          <div class="lesson-title-banner">
            <h1>${lesson.icon} ${lesson.bookTitle}</h1>
            <p class="lesson-cal-subtitle">За календарним планом: ${lesson.calendarTitle}</p>
          </div>
          <div class="lesson-intro-grid">
            <div class="objectives-box">
              <h3>🎯 Сьогодні ви:</h3>
              <ul>
                ${lesson.objectives.map(o => `<li>${o}</li>`).join('')}
              </ul>
            </div>
            <div class="dict-card">
              <div class="dict-card-head">СЛОВНИЧОК</div>
              <div class="dict-card-body">
                ${lesson.dictionary.map(d => `<div class="dict-item"><strong>${d.term}</strong> — ${d.def}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="hook-banner">⚡ ${lesson.hook}</div>
          ${lesson.externalLab ? `
            <div class="external-lab-cta">
              <div>
                <strong>🎮 Додатковий супер-практикум!</strong><br />
                <span>До цього уроку вже є окремий інтерактивний тренажер із 4 місіями та деревом папок.</span>
              </div>
              <a href="${lesson.externalLab.href}" target="_blank" rel="noopener">🚀 ${lesson.externalLab.label}</a>
            </div>
          ` : ''}
        </div>

        ${lesson.subtopics.map(st => `
          <section class="content-card">
            <h2 class="ribbon-heading">${st.title}</h2>
            ${st.paragraphs.map(p => `<p class="subtopic-text">${p}</p>`).join('')}
            ${st.lists ? `
              <div class="rule-lists-grid">
                ${st.lists.map(lst => `
                  <div class="rule-list-box tone-${lst.tone || 'green'}">
                    <h4>${lst.heading}</h4>
                    <ol>${lst.items.map(i => `<li>${i}</li>`).join('')}</ol>
                  </div>
                `).join('')}
              </div>
            ` : ''}
            ${st.think ? `
              <div class="callout callout-think">
                <span class="callout-icon">🤔</span>
                <div><strong>Міркуємо, даємо відповідь:</strong> ${st.think}</div>
              </div>
            ` : ''}
            ${st.groupWork ? `
              <div class="callout callout-group">
                <span class="callout-icon">🤝</span>
                <div><strong>Працюємо разом:</strong> ${st.groupWork}</div>
              </div>
            ` : ''}
          </section>
        `).join('')}

        ${lesson.interactive ? `
          <section class="interactive-box">
            <div class="interactive-head">
              <h3>🎮 ${lesson.interactive.title}</h3>
              <p>${lesson.interactive.subtitle}</p>
            </div>
            <div class="interactive-stage" id="interactive-stage"></div>
          </section>
        ` : ''}

        ${lesson.practice ? `
          <section class="practice-card">
            <div class="practice-head">💻 Виконуємо практичне завдання</div>
            <div class="practice-body">
              <p class="practice-goal">Завдання: ${lesson.practice.goal}</p>
              <ol class="step-list">
                ${lesson.practice.steps.map(s => `<li>${s}</li>`).join('')}
              </ol>
            </div>
          </section>
        ` : ''}

        ${lesson.stemLab ? `
          <section class="stem-card">
            <div class="stem-head">
              <span class="stem-badge">STEM</span>
              <span>Дослідницька лабораторія</span>
            </div>
            <div class="stem-body">
              <p style="margin-top:0;font-weight:900;color:#3f247a">▶ ${lesson.stemLab.question}</p>
              <ul>
                ${lesson.stemLab.experiments.map(e => `<li style="margin-bottom:6px">${e}</li>`).join('')}
              </ul>
              <p style="margin-bottom:0;font-weight:700">💡 <em>${lesson.stemLab.conclusion}</em></p>
            </div>
          </section>
        ` : ''}

        ${lesson.handbook ? `
          <section class="handbook-card">
            <div class="handbook-head">ДОВІДНИЧОК</div>
            <div class="handbook-body">${lesson.handbook}</div>
          </section>
        ` : ''}

        ${lesson.funFact ? `
          <section class="funfact-card">
            <span class="funfact-gem">💎</span>
            <div><strong>Скарбничка цікавого:</strong> ${lesson.funFact}</div>
          </section>
        ` : ''}

        ${lesson.logicPuzzle ? `
          <section class="puzzle-card">
            <h3>🧩 Логічна задача</h3>
            <p style="margin:0">${lesson.logicPuzzle.question}</p>
            <div class="puzzle-controls">
              <button type="button" class="btn btn-secondary" id="puzzle-hint-btn">💡 Підказка</button>
              <button type="button" class="btn btn-primary" id="puzzle-ans-btn">👁️ Показати розв’язання</button>
            </div>
            <div class="puzzle-reveal" id="puzzle-hint" hidden>💡 ${lesson.logicPuzzle.hint}</div>
            <div class="puzzle-reveal" id="puzzle-ans" hidden>✅ ${lesson.logicPuzzle.answer}</div>
          </section>
        ` : ''}

        <section class="content-card">
          <h2 class="ribbon-heading">❓ Запитання для самоперевірки</h2>
          <ol style="margin:0;padding-left:22px">
            ${lesson.selfCheck.map(q => `<li style="margin-bottom:6px;font-weight:700">${q}</li>`).join('')}
          </ol>
        </section>

        <section class="quiz-card" id="lesson-quiz">
          <div class="quiz-head">
            <h2 style="margin:0">🏆 Перевір себе (мінітест)</h2>
            <span style="font-weight:800;color:var(--sec-dark)">+10 XP за правильну відповідь</span>
          </div>
          ${lesson.quiz.map((q, qIdx) => {
            const qKey = `${lesson.id}-q${qIdx}`;
            const savedChoice = state.progress.answeredQuiz[qKey];
            const answered = savedChoice !== undefined;
            return `
              <div class="quiz-q" data-qidx="${qIdx}">
                <p class="quiz-q-title">${qIdx + 1}. ${q.q}</p>
                <div class="quiz-options">
                  ${q.options.map((opt, oIdx) => {
                    let cls = '';
                    if (answered) {
                      if (oIdx === q.correctIndex) cls = 'is-correct';
                      else if (oIdx === savedChoice) cls = 'is-wrong';
                    }
                    return `<button type="button" class="quiz-opt ${cls}" data-oidx="${oIdx}" ${answered ? 'disabled' : ''}>${opt}</button>`;
                  }).join('')}
                </div>
                <div class="quiz-explain" ${answered ? '' : 'hidden'}>${answered ? q.explanation : ''}</div>
              </div>
            `;
          }).join('')}
        </section>

        ${lesson.homework ? `
          <section class="homework-card" id="lesson-homework">
            <div class="homework-head">
              <span>🏠 Рекомендоване домашнє завдання</span>
              <button type="button" class="share-lesson-btn" id="copy-hw-btn" title="Скопіювати текст домашнього завдання з посиланням">📋 Скопіювати ДЗ</button>
            </div>
            <div class="homework-body">
              <p class="homework-reading">📖 ${lesson.homework.reading}</p>
              <ul class="homework-list">
                ${lesson.homework.tasks.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>
          </section>
        ` : ''}

        <div class="lesson-footer-nav">
          <div>
            ${prev ? `<button type="button" class="btn btn-secondary" id="prev-lesson-btn">← Урок ${prev.number}</button>` : '<button type="button" class="btn btn-secondary" id="back-map-btn">🗺️ На карту</button>'}
          </div>
          <button type="button" class="btn ${isDone ? 'btn-secondary' : 'btn-primary'}" id="mark-done-btn">
            ${isDone ? '✅ Урок вивчено!' : '⭐ Позначити урок вивченим (+25 XP)'}
          </button>
          <div>
            ${next ? `<button type="button" class="btn btn-primary" id="next-lesson-btn">Урок ${next.number} →</button>` : '<button type="button" class="btn btn-primary" id="finish-map-btn">🏁 До карти І семестру</button>'}
          </div>
        </div>
      </article>
    `;

    // Mount interactive widget
    if (lesson.interactive && window.GRADE4_INTERACTIVES) {
      const stage = document.getElementById('interactive-stage');
      window.GRADE4_INTERACTIVES.mount(lesson.interactive.type, stage, () => {
        if (!state.progress.completedInteractives[lesson.id]) {
          state.progress.completedInteractives[lesson.id] = true;
          addXp(20, 'Тренажер виконано!');
        }
      });
    }

    // Puzzle buttons
    const hintBtn = document.getElementById('puzzle-hint-btn');
    const ansBtn = document.getElementById('puzzle-ans-btn');
    if (hintBtn) hintBtn.addEventListener('click', () => { document.getElementById('puzzle-hint').hidden = false; });
    if (ansBtn) ansBtn.addEventListener('click', () => { document.getElementById('puzzle-ans').hidden = false; });

    // Quiz interaction
    mainCanvas.querySelectorAll('#lesson-quiz .quiz-q').forEach(qEl => {
      const qIdx = Number(qEl.dataset.qidx);
      const qData = lesson.quiz[qIdx];
      const qKey = `${lesson.id}-q${qIdx}`;
      const expEl = qEl.querySelector('.quiz-explain');
      qEl.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          if (state.progress.answeredQuiz[qKey] !== undefined) return;
          const oIdx = Number(btn.dataset.oidx);
          state.progress.answeredQuiz[qKey] = oIdx;
          saveProgress();

          qEl.querySelectorAll('.quiz-opt').forEach((b, idx2) => {
            b.disabled = true;
            if (idx2 === qData.correctIndex) b.classList.add('is-correct');
          });
          if (oIdx === qData.correctIndex) {
            addXp(10, 'Правильна відповідь!');
          } else {
            btn.classList.add('is-wrong');
            playError();
          }
          expEl.textContent = qData.explanation;
          expEl.hidden = false;
        });
      });
    });

    // Share lesson link & Copy Homework buttons
    const shareBtn = document.getElementById('share-lesson-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        const url = getLessonShareUrl(lesson);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            () => showToast(`🔗 Посилання на Урок ${lesson.number} скопійовано!`),
            () => window.prompt('Скопіюй посилання на урок:', url)
          );
        } else {
          window.prompt('Скопіюй посилання на урок:', url);
        }
      });
    }

    const copyHwBtn = document.getElementById('copy-hw-btn');
    if (copyHwBtn && lesson.homework) {
      copyHwBtn.addEventListener('click', () => {
        const url = getLessonShareUrl(lesson);
        const hwText = `Інформатика, 4 клас — Урок ${lesson.number}. ${lesson.bookTitle}\nПосилання на урок: ${url}\nДомашнє завдання:\n• ${lesson.homework.reading}\n${lesson.homework.tasks.map(t => `• ${t}`).join('\n')}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(hwText).then(
            () => showToast('📋 Домашнє завдання з посиланням скопійовано!'),
            () => window.prompt('Скопіюй домашнє завдання:', hwText)
          );
        } else {
          window.prompt('Скопіюй домашнє завдання:', hwText);
        }
      });
    }

    // Bottom navigation
    const prevBtn = document.getElementById('prev-lesson-btn');
    const nextBtn = document.getElementById('next-lesson-btn');
    const backMapBtn = document.getElementById('back-map-btn');
    const finishMapBtn = document.getElementById('finish-map-btn');
    const markDoneBtn = document.getElementById('mark-done-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => openLesson(prev.id));
    if (nextBtn) nextBtn.addEventListener('click', () => openLesson(next.id));
    if (backMapBtn) backMapBtn.addEventListener('click', openMap);
    if (finishMapBtn) finishMapBtn.addEventListener('click', openMap);
    if (markDoneBtn) {
      markDoneBtn.addEventListener('click', () => {
        if (!state.progress.completedLessons[lesson.id]) {
          state.progress.completedLessons[lesson.id] = true;
          addXp(25, `Урок ${lesson.number} пройдено!`);
          markDoneBtn.textContent = '✅ Урок вивчено!';
          markDoneBtn.className = 'btn btn-secondary';
          renderSidebar();
        }
      });
    }
  }

  function renderGlossary() {
    const q = state.glossaryQuery.trim().toLowerCase();
    const list = window.GRADE4_GLOSSARY.filter(item =>
      !q || item.term.toLowerCase().includes(q) || item.def.toLowerCase().includes(q)
    );
    mainCanvas.innerHTML = `
      <section class="lesson-article">
        <div class="map-toolbar">
          <h1 style="margin:0">📘 Словничок юного інформатика (4 клас)</h1>
          <input type="search" id="gloss-search" class="search-input" placeholder="🔍 Знайти термін..." value="${state.glossaryQuery}" />
        </div>
        <div class="glossary-grid">
          ${list.map(g => `
            <div class="glossary-card">
              <strong>${g.term}</strong>
              <span>${g.def}</span>
            </div>
          `).join('')}
        </div>
      </section>
    `;
    const inp = document.getElementById('gloss-search');
    if (inp) {
      inp.addEventListener('input', e => {
        state.glossaryQuery = e.target.value;
        renderGlossary();
        const fresh = document.getElementById('gloss-search');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
    }
  }

  // Mobile sidebar helpers
  function openMobileSidebar() {
    sidebar.classList.add('is-open');
    sidebarBackdrop.hidden = false;
    sidebarToggle.setAttribute('aria-expanded', 'true');
  }
  function closeMobileSidebar() {
    sidebar.classList.remove('is-open');
    sidebarBackdrop.hidden = true;
    sidebarToggle.setAttribute('aria-expanded', 'false');
  }

  // Eye break modal
  function openBreakModal() {
    breakCardsEl.innerHTML = window.GRADE4_BREAKS.map(b => `
      <div class="break-item">
        <h4>${b.icon} ${b.title}</h4>
        <ul>${b.steps.map(s => `<li>${s}</li>`).join('')}</ul>
      </div>
    `).join('');
    breakModal.hidden = false;
  }
  function closeBreakModal() {
    breakModal.hidden = true;
    if (breakTimerId) {
      clearInterval(breakTimerId);
      breakTimerId = null;
    }
    breakTimerDisplay.textContent = '00:30';
    breakTimerStart.textContent = '▶ Запустити таймер (30 с)';
  }

  // Event wiring
  sidebarToggle.addEventListener('click', openMobileSidebar);
  sidebarClose.addEventListener('click', closeMobileSidebar);
  sidebarBackdrop.addEventListener('click', closeMobileSidebar);
  brandHomeBtn.addEventListener('click', openMap);

  modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.dataset.view === 'map') openMap();
      else if (tab.dataset.view === 'lesson') openLesson(state.activeLessonId);
      else if (tab.dataset.view === 'glossary') openGlossary();
    });
  });

  soundToggle.addEventListener('click', () => {
    state.progress.soundEnabled = !state.progress.soundEnabled;
    saveProgress();
    updateHud();
  });

  boardToggle.addEventListener('click', () => {
    state.progress.boardMode = !state.progress.boardMode;
    saveProgress();
    updateHud();
  });

  resetBtn.addEventListener('click', () => {
    if (confirm('Скинути весь прогрес та бали XP за 4 клас?')) {
      localStorage.removeItem(STORAGE_KEY);
      state.progress = loadProgress();
      updateHud();
      if (state.view === 'map') renderMap();
      else if (state.view === 'lesson') openLesson(state.activeLessonId);
      renderSidebar();
    }
  });

  breakBtn.addEventListener('click', openBreakModal);
  breakModalClose.addEventListener('click', closeBreakModal);
  breakModal.addEventListener('click', e => { if (e.target === breakModal) closeBreakModal(); });

  breakTimerStart.addEventListener('click', () => {
    if (breakTimerId) {
      clearInterval(breakTimerId);
      breakTimerId = null;
      breakTimerStart.textContent = '▶ Продовжити';
      return;
    }
    let sec = 30;
    breakTimerDisplay.textContent = '00:30';
    breakTimerStart.textContent = '⏸ Пауза';
    breakTimerId = setInterval(() => {
      sec--;
      breakTimerDisplay.textContent = `00:${String(sec).padStart(2, '0')}`;
      if (sec <= 0) {
        clearInterval(breakTimerId);
        breakTimerId = null;
        breakTimerDisplay.textContent = '✅ Готово!';
        breakTimerStart.textContent = '▶ Ще раз (30 с)';
        playSuccess();
      }
    }, 1000);
  });

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 100)) : 0;
    readingBar.style.width = `${pct}%`;
  });

  window.addEventListener('hashchange', routeFromUrl);

  // Init
  updateHud();
  routeFromUrl();
})();
