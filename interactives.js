// Інтерактивні тренажери для всіх 15 уроків І семестру (4 клас)
window.GRADE4_INTERACTIVES = (() => {
  'use strict';

  function renderSortGame(container, items, btnA, btnB, onComplete) {
    let solved = 0;
    const total = items.length;
    const state = items.map(() => null);

    container.innerHTML = items.map((it, idx) => `
      <div class="sort-row" data-idx="${idx}">
        <span><strong>${idx + 1}.</strong> ${it.text}</span>
        <div class="sort-btns">
          <button type="button" class="mini-chip-btn" data-choice="a">${btnA}</button>
          <button type="button" class="mini-chip-btn" data-choice="b">${btnB}</button>
        </div>
      </div>
    `).join('') + `<div class="sort-status" style="margin-top:10px;font-weight:800;color:var(--sec-dark)">Виконано: 0 / ${total}</div>`;

    const statusEl = container.querySelector('.sort-status');
    container.querySelectorAll('.sort-row').forEach(row => {
      const idx = Number(row.dataset.idx);
      const item = items[idx];
      row.querySelectorAll('.mini-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (state[idx] === true) return;
          const ok = btn.dataset.choice === item.correct;
          row.classList.remove('ok', 'err');
          row.querySelectorAll('.mini-chip-btn').forEach(b => b.classList.remove('selected-ok', 'selected-err'));
          if (ok) {
            state[idx] = true;
            row.classList.add('ok');
            btn.classList.add('selected-ok');
            solved = state.filter(Boolean).length;
            statusEl.textContent = solved === total
              ? `🎉 Чудово! Усі ${total} із ${total} завдань виконано правильно!`
              : `Виконано: ${solved} / ${total}`;
            if (solved === total && onComplete) onComplete();
          } else {
            row.classList.add('err');
            btn.classList.add('selected-err');
            statusEl.textContent = `Спробуй ще раз! Підказка: ${item.hint}`;
          }
        });
      });
    });
  }

  function renderChoiceQuiz(container, tasks, onComplete) {
    let solved = 0;
    const done = tasks.map(() => false);
    container.innerHTML = tasks.map((t, idx) => `
      <div class="quiz-q" data-tidx="${idx}">
        <p class="quiz-q-title">${t.prompt}</p>
        <div class="quiz-options">
          ${t.options.map((opt, oidx) => `<button type="button" class="quiz-opt" data-oidx="${oidx}">${opt}</button>`).join('')}
        </div>
        <div class="quiz-explain" hidden></div>
      </div>
    `).join('');

    container.querySelectorAll('.quiz-q').forEach(qEl => {
      const idx = Number(qEl.dataset.tidx);
      const task = tasks[idx];
      const expEl = qEl.querySelector('.quiz-explain');
      qEl.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const oidx = Number(btn.dataset.oidx);
          const ok = oidx === task.correct;
          btn.classList.add(ok ? 'is-correct' : 'is-wrong');
          expEl.hidden = false;
          expEl.textContent = (ok ? '✅ Правильно! ' : '❌ Не зовсім. ') + task.explain;
          if (ok && !done[idx]) {
            done[idx] = true;
            qEl.querySelectorAll('.quiz-opt').forEach(b => { b.disabled = true; });
            solved = done.filter(Boolean).length;
            if (solved === tasks.length && onComplete) onComplete();
          }
        });
      });
    });
  }

  function mount(type, container, onReward) {
    if (!container) return;
    let rewarded = false;
    const rewardOnce = () => {
      if (!rewarded) {
        rewarded = true;
        if (onReward) onReward();
      }
    };

    switch (type) {
      case 'safety-sort':
        renderSortGame(container, [
          { text: 'Сидіти прямо на відстані 50–70 см від монітора', correct: 'a', hint: 'Це правильна посадка для збереження зору й постави.' },
          { text: 'Поставити склянку соку біля клавіатури', correct: 'b', hint: 'Їжа та напої можуть зіпсувати техніку!' },
          { text: 'Працювати чистими й сухими руками', correct: 'a', hint: 'Сухі руки — правило електробезпеки.' },
          { text: 'Полагодити дріт за системним блоком самотужки', correct: 'b', hint: 'Дроти під напругою — треба кликати вчителя!' },
          { text: 'Робити перерву й гімнастику для очей кожні 15 хв', correct: 'a', hint: 'Це захищає від комп’ютерного зорового синдрому.' }
        ], '✅ Можна', '🚫 Небезпечно', rewardOnce);
        break;

      case 'privacy-sort':
        renderSortGame(container, [
          { text: 'Прогноз погоди в Києві на завтра', correct: 'a', hint: 'Це відкрита масова інформація.' },
          { text: 'Твоя домашня адреса та номер квартири', correct: 'b', hint: 'Особисті дані не можна повідомляти незнайомцям!' },
          { text: 'Пароль від твого акаунта в грі', correct: 'b', hint: 'Паролі — суворо особиста інформація.' },
          { text: 'Текст української народної казки', correct: 'a', hint: 'Народні казки відкриті для всіх.' },
          { text: 'Номер телефону батьків і дата твого народження', correct: 'b', hint: 'Це особиста інформація родини.' }
        ], '🌍 Публічна', '🔒 Особиста', rewardOnce);
        break;

      case 'browser-parts': {
        const targets = [
          { id: 'tab', label: 'Вкладка', desc: 'Дозволяє відкривати кілька сайтів в одному вікні.' },
          { id: 'nav', label: 'Кнопки переходу (← → ↻)', desc: 'Перехід на попередню, наступну або оновлення сторінки.' },
          { id: 'addr', label: 'Адресний рядок', desc: 'Сюди вводять адресу сайту, наприклад kazky.org.ua.' },
          { id: 'bm', label: 'Панель закладок', desc: 'Швидкий доступ до улюблених сайтів одним кліком.' },
          { id: 'ctrl', label: 'Кнопки керування вікном', desc: 'Згорнути, розгорнути або закрити вікно браузера.' }
        ];
        let step = 0;
        container.innerHTML = `
          <div style="margin-bottom:12px;font-weight:900;color:var(--sec-dark)" id="bp-prompt">
            🎯 Знайди і натисни: <u>${targets[0].label}</u> (1 / ${targets.length})
          </div>
          <div class="browser-mock">
            <div class="browser-top">
              <button type="button" class="browser-part" data-part="tab">📑 Українська казка  ✕  +</button>
              <button type="button" class="browser-part" data-part="ctrl">—   □   ✕</button>
            </div>
            <div class="browser-bar">
              <button type="button" class="browser-part" data-part="nav">←  →  ↻</button>
              <button type="button" class="browser-part" data-part="addr" style="flex:1;text-align:left">🔒 https://kazky.org.ua</button>
            </div>
            <div class="browser-bar" style="background:#f1f5f9">
              <button type="button" class="browser-part" data-part="bm">⭐ Весела Абетка  |  ⭐ Українська казка  |  ⭐ Конкурс Бобер</button>
            </div>
            <div style="padding:18px;text-align:center;color:var(--text-muted);font-weight:700">
              Робоче поле вебсторінки (тут відображається сайт)
            </div>
          </div>
          <div id="bp-msg" style="margin-top:10px;font-weight:800"></div>
        `;
        const promptEl = container.querySelector('#bp-prompt');
        const msgEl = container.querySelector('#bp-msg');
        container.querySelectorAll('.browser-part').forEach(btn => {
          btn.addEventListener('click', () => {
            if (step >= targets.length) return;
            const cur = targets[step];
            if (btn.dataset.part === cur.id) {
              btn.classList.add('found');
              msgEl.style.color = '#1e7e34';
              msgEl.textContent = `✅ Так! ${cur.label} — ${cur.desc}`;
              step++;
              if (step < targets.length) {
                promptEl.innerHTML = `🎯 Знайди і натисни: <u>${targets[step].label}</u> (${step + 1} / ${targets.length})`;
              } else {
                promptEl.textContent = '🎉 Вітаю! Ти знайшов усі 5 елементів вікна браузера!';
                rewardOnce();
              }
            } else {
              msgEl.style.color = '#c0392b';
              msgEl.textContent = '❌ Це інший елемент вікна. Спробуй ще раз!';
            }
          });
        });
        break;
      }

      case 'keyword-builder':
        renderChoiceQuiz(container, [
          {
            prompt: '1. Потрібно знайти фото саме комп’ютерної миші (а не гризуна). Який запит найкращий?',
            options: ['миша', 'комп’ютерна миша фото', 'МИША ВЕЛИКА', 'сир'],
            correct: 1,
            explain: 'Декілька точних ключових слів («комп’ютерна миша фото») одразу відсіюють зайві результати.'
          },
          {
            prompt: '2. Ти хочеш дізнатися, де розташований географічний центр Європи. Що ввести в пошук?',
            options: ['Європа', 'де центр', 'географічний центр Європи Україна', 'карта світу'],
            correct: 2,
            explain: 'Власні назви пишемо з великої літери й точно описуємо шуканий факт.'
          },
          {
            prompt: '3. Потрібна ілюстрація до вірша Т. Шевченка «Садок вишневий коло хати».',
            options: ['вірш', 'садок вишневий коло хати ілюстрація', 'хата', 'вишня'],
            correct: 1,
            explain: 'Назва твору + слово «ілюстрація» швидко знаходять потрібні малюнки.'
          }
        ], rewardOnce);
        break;

      case 'netiquette-chat':
        renderChoiceQuiz(container, [
          {
            prompt: '💬 Незнайомець у чаті гри пише: «Привіт! Ти класно граєш! Скажи свою адресу й телефон, я пришлю подарунок». Твоя дія:',
            options: [
              'Напишу адресу, бо хочу подарунок!',
              'Не повідомлю особисті дані, вийду з чату й розкажу батькам.',
              'Дам тільки номер телефону.'
            ],
            correct: 1,
            explain: 'Ніколи не розголошуй особисті дані незнайомцям, навіть якщо обіцяють подарунки!'
          },
          {
            prompt: '💬 У шкільному чаті хтось помилився у слові, і всі почали сміятися. Як правильно вчинити?',
            options: [
              'Теж написати образливий коментар',
              'Підтримати однокласника доброзичливо й не підтримувати глузування',
              'Написати 50 злих смайликів'
            ],
            correct: 1,
            explain: 'Правило цифрового етикету: поводься доброзичливо й не роби нічого, що змусить когось почуватися незручно.'
          }
        ], rewardOnce);
        break;

      case 'fact-or-opinion':
        renderSortGame(container, [
          { text: '24 серпня — День Незалежності України.', correct: 'a', hint: 'Це офіційно підтверджена дата (факт).' },
          { text: 'День краще починати із цукерок!', correct: 'b', hint: 'Це особиста думка (судження).' },
          { text: 'У квадрата всі сторони рівні.', correct: 'a', hint: 'Доведене математичне твердження (факт).' },
          { text: 'Молоко — найсмачніший напій у всьому світі!', correct: 'b', hint: 'Слово «найсмачніший» — емоційна оцінка (судження).' },
          { text: 'Молоко містить кальцій і фосфор.', correct: 'a', hint: 'Науково доведений склад продукту (факт).' }
        ], '✅ Факт', '💭 Судження', rewardOnce);
        break;

      case 'password-check': {
        container.innerHTML = `
          <p style="margin-top:0;font-weight:700">Введи тренувальний пароль (не справжній!), щоб перевірити його надійність за правилами с. 31:</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
            <input type="text" id="pw-input" class="search-input" placeholder="Наприклад: mk738qw45" style="max-width:320px" />
            <button type="button" class="btn btn-primary" id="pw-test-btn">Перевірити</button>
          </div>
          <div id="pw-result" style="font-weight:800;padding:12px;border-radius:12px;background:#f8fafc;border:1.5px solid var(--border-soft)">
            Введи пароль із літер та цифр довжиною від 8 символів.
          </div>
        `;
        const inp = container.querySelector('#pw-input');
        const res = container.querySelector('#pw-result');
        const check = () => {
          const v = inp.value.trim();
          const hasLetters = /[a-zA-Zа-яА-ЯіїєґІЇЄҐ]/.test(v);
          const hasDigits = /\d/.test(v);
          const longEnough = v.length >= 8;
          const weakList = ['12345678', 'qwerty12', 'password1'];
          if (!v) {
            res.textContent = 'Спочатку введи пароль!';
            return;
          }
          if (weakList.includes(v.toLowerCase())) {
            res.style.background = '#fdecec';
            res.textContent = '❌ Занадто простий і популярний пароль! Його легко вгадати.';
          } else if (hasLetters && hasDigits && longEnough) {
            res.style.background = '#e6f9ed';
            res.textContent = '🛡️ Чудовий надійний пароль! Містить і літери, і цифри, і достатню довжину (8+ символів).';
            rewardOnce();
          } else {
            res.style.background = '#fff9eb';
            res.textContent = `⚠️ Можна краще! Перевір: ${longEnough ? '✅' : '❌'} від 8 символів, ${hasLetters ? '✅' : '❌'} є літери, ${hasDigits ? '✅' : '❌'} є цифри.`;
          }
        };
        container.querySelector('#pw-test-btn').addEventListener('click', check);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
        break;
      }

      case 'device-sort':
        renderSortGame(container, [
          { text: '⌨️ Клавіатура', correct: 'a', hint: 'За допомогою клавіатури ми вводимо текст у ПК.' },
          { text: '🖨️ Принтер', correct: 'b', hint: 'Принтер виводить зображення і текст на папір.' },
          { text: '🎤 Мікрофон', correct: 'a', hint: 'Мікрофон вводить звук у комп’ютер.' },
          { text: '🎧 Навушники', correct: 'b', hint: 'Навушники виводять звук для користувача.' },
          { text: '📄 Сканер', correct: 'a', hint: 'Сканер вводить паперові малюнки й документи в комп’ютер.' },
          { text: '🖥️ Монітор', correct: 'b', hint: 'Монітор виводить зображення на екран.' }
        ], '📥 Введення', '📤 Виведення', rewardOnce);
        break;

      case 'binary-coder': {
        const grid = Array(18).fill(0);
        // Pre-fill a cute pattern (row 1: 101010)
        grid[1] = 1; grid[4] = 1; grid[7] = 1; grid[10] = 1; grid[13] = 1; grid[14] = 1; grid[15] = 1; grid[16] = 1;
        const codeMap = { 'А': '00', 'Б': '01', 'І': '10', 'О': '11' };
        container.innerHTML = `
          <div class="binary-wrap">
            <div>
              <strong>1. Закодуй піксельний малюнок (0 — жовтий, 1 — оранжевий):</strong>
              <div class="pixel-grid" id="bin-grid"></div>
              <div class="mono-box" id="bin-out"></div>
            </div>
            <div>
              <strong>2. Кодування слів зі с. 42 (А=00, Б=01, І=10, О=11):</strong>
              <p style="font-size:0.88rem;margin:6px 0">Натисни слово або введи своє з літер <code>А, Б, І, О</code>:</p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                <button type="button" class="mini-chip-btn" data-word="БІБ">БІБ</button>
                <button type="button" class="mini-chip-btn" data-word="БАОБАБ">БАОБАБ</button>
                <button type="button" class="mini-chip-btn" data-word="БОБ">БОБ</button>
              </div>
              <input type="text" id="bin-word-inp" class="search-input" value="БАОБАБ" style="max-width:220px;margin-bottom:8px" />
              <div class="mono-box" id="bin-word-out"></div>
            </div>
          </div>
        `;
        const gridEl = container.querySelector('#bin-grid');
        const outEl = container.querySelector('#bin-out');
        const renderGrid = () => {
          gridEl.innerHTML = grid.map((v, i) => `<button type="button" class="pixel-cell ${v ? 'is-on' : ''}" data-i="${i}">${v}</button>`).join('');
          const rows = [grid.slice(0, 6).join(''), grid.slice(6, 12).join(''), grid.slice(12, 18).join('')];
          outEl.textContent = rows.join(' | ');
          gridEl.querySelectorAll('.pixel-cell').forEach(btn => {
            btn.addEventListener('click', () => {
              const i = Number(btn.dataset.i);
              grid[i] = grid[i] ? 0 : 1;
              renderGrid();
              rewardOnce();
            });
          });
        };
        renderGrid();

        const wordInp = container.querySelector('#bin-word-inp');
        const wordOut = container.querySelector('#bin-word-out');
        const encodeWord = () => {
          const w = wordInp.value.toUpperCase().trim();
          const parts = [...w].map(ch => codeMap[ch] || '??');
          wordOut.textContent = `${w || '—'}  →  ${parts.join(' ')}`;
        };
        encodeWord();
        wordInp.addEventListener('input', () => { encodeWord(); rewardOnce(); });
        container.querySelectorAll('[data-word]').forEach(b => {
          b.addEventListener('click', () => {
            wordInp.value = b.dataset.word;
            encodeWord();
            rewardOnce();
          });
        });
        break;
      }

      case 'filename-check': {
        const forbidden = /[\\/:*?"<>|]/;
        const reserved = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i;
        container.innerHTML = `
          <p style="margin-top:0;font-weight:700">Натисни готовий приклад зі с. 43 або введи своє ім’я файлу:</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            <button type="button" class="mini-chip-btn" data-fn="Мій край.pptx">Мій край.pptx</button>
            <button type="button" class="mini-chip-btn" data-fn="Приклади?задачі.docx">Приклади?задачі.docx</button>
            <button type="button" class="mini-chip-btn" data-fn="**Світлини**.jpg">**Світлини**.jpg</button>
            <button type="button" class="mini-chip-btn" data-fn="Комп’ютер_1.png">Комп’ютер_1.png</button>
            <button type="button" class="mini-chip-btn" data-fn="<Dogs-cats>">&lt;Dogs-cats&gt;</button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
            <input type="text" id="fn-inp" class="search-input" placeholder="Введи ім’я файлу..." style="max-width:320px" />
            <button type="button" class="btn btn-primary" id="fn-btn">Перевірити</button>
          </div>
          <div id="fn-res" style="font-weight:800;padding:12px;border-radius:12px;background:#f8fafc;border:1.5px solid var(--border-soft)">
            Заборонені символи: <code>\\ / : * ? " &lt; &gt; |</code>
          </div>
        `;
        const inp = container.querySelector('#fn-inp');
        const res = container.querySelector('#fn-res');
        const check = () => {
          const val = inp.value.trim();
          if (!val) return;
          if (forbidden.test(val)) {
            res.style.background = '#fdecec';
            res.textContent = `❌ Помилка! Ім’я «${val}» містить заборонений символ (\\ / : * ? " < > |).`;
          } else if (reserved.test(val)) {
            res.style.background = '#fdecec';
            res.textContent = `❌ Помилка! «${val}» — це зарезервоване («зачароване») системне ім’я Windows!`;
          } else {
            const dot = val.lastIndexOf('.');
            const ext = dot > 0 ? val.slice(dot + 1) : '';
            res.style.background = '#e6f9ed';
            res.textContent = ext
              ? `✅ Чудове ім’я! Власне ім’я: «${val.slice(0, dot)}», розширення: «.${ext}».`
              : `✅ Чудове ім’я для папки або файлу без розширення: «${val}».`;
          }
          rewardOnce();
        };
        container.querySelector('#fn-btn').addEventListener('click', check);
        container.querySelectorAll('[data-fn]').forEach(b => {
          b.addEventListener('click', () => { inp.value = b.dataset.fn; check(); });
        });
        break;
      }

      case 'file-ops-sim': {
        let folder1 = ['Свято.pptx', 'Казка.docx'];
        let folder2 = [];
        let clipboard = null;
        let mode = null; // 'copy' | 'cut'
        const render = (msg = 'Натисни «Копіювати» або «Вирізати» біля файлу в Папці 1, а потім «Вставити» у Папці 2!') => {
          container.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:10px">
              <div style="border:1.5px solid var(--border-soft);border-radius:12px;padding:12px;background:#fafcff">
                <strong>📁 Папка 1</strong>
                <div style="margin-top:8px">
                  ${folder1.length ? folder1.map(f => `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;font-weight:700">
                      <span>📄 ${f}</span>
                      <span>
                        <button type="button" class="mini-chip-btn" data-act="copy" data-f="${f}">📋 Копіювати</button>
                        <button type="button" class="mini-chip-btn" data-act="cut" data-f="${f}">✂️ Вирізати</button>
                      </span>
                    </div>
                  `).join('') : '<em style="color:var(--text-muted)">Папка порожня</em>'}
                </div>
              </div>
              <div style="border:1.5px dashed var(--sec-primary);border-radius:12px;padding:12px;background:var(--sec-tint);text-align:center">
                <strong>🧠 Буфер обміну</strong>
                <div style="margin-top:10px;font-weight:800">
                  ${clipboard ? `${mode === 'cut' ? '✂️ Вирізано' : '📋 Скопійовано'}: ${clipboard}` : 'Порожній'}
                </div>
              </div>
              <div style="border:1.5px solid var(--border-soft);border-radius:12px;padding:12px;background:#fafcff">
                <strong>📁 Папка 2</strong>
                <div style="margin:8px 0">
                  ${folder2.length ? folder2.map(f => `<div style="font-weight:700">📄 ${f}</div>`).join('') : '<em style="color:var(--text-muted)">Порожньо</em>'}
                </div>
                <button type="button" class="btn btn-primary" id="paste-btn" ${clipboard ? '' : 'disabled'}>📥 Вставити сюди</button>
              </div>
            </div>
            <div style="font-weight:800;color:var(--sec-dark)">${msg}</div>
          `;
          container.querySelectorAll('[data-act]').forEach(b => {
            b.addEventListener('click', () => {
              clipboard = b.dataset.f;
              mode = b.dataset.act;
              render(mode === 'copy'
                ? `Файл «${clipboard}» скопійовано в буфер обміну. Тепер натисни «Вставити» у Папці 2!`
                : `Файл «${clipboard}» вирізано в буфер обміну. Тепер натисни «Вставити» у Папці 2!`);
            });
          });
          const pasteBtn = container.querySelector('#paste-btn');
          if (pasteBtn) {
            pasteBtn.addEventListener('click', () => {
              if (!clipboard) return;
              if (!folder2.includes(clipboard)) folder2.push(clipboard);
              const doneFile = clipboard;
              const wasCut = mode === 'cut';
              if (wasCut) {
                folder1 = folder1.filter(x => x !== doneFile);
                clipboard = null;
              }
              rewardOnce();
              render(wasCut
                ? `✅ Файл «${doneFile}» ПЕРЕМІЩЕНО! Він зник із Папки 1 і з’явився у Папці 2.`
                : `✅ Файл «${doneFile}» СКОПІЙОВАНО! Тепер він є в обох папках!`);
            });
          }
        };
        render();
        break;
      }

      case 'window-playground':
        renderChoiceQuiz(container, [
          {
            prompt: '1. Ти хочеш тимчасово прибрати вікно Paint з екрана, але НЕ закривати програму. Яку кнопку натиснеш?',
            options: ['— (Згорнути)', '□ (Розгорнути)', '✕ (Закрити)'],
            correct: 0,
            explain: 'Кнопка «—» згортає вікно у значок на панелі завдань.'
          },
          {
            prompt: '2. Яка програма належить до групи «Для створення нових програм»?',
            options: ['Windows', 'Scratch', 'PowerPoint'],
            correct: 1,
            explain: 'Scratch — це середовище програмування для створення власних програм та ігор.'
          },
          {
            prompt: '3. Щоб змінити розмір вікна, на що потрібно навести вказівник миші?',
            options: ['На межу або кут вікна (з’явиться стрілка ↔)', 'На кнопку Пуск', 'На Кошик'],
            correct: 0,
            explain: 'Потягнувши за межу або кут вікна, можна плавно змінити його ширину й висоту.'
          }
        ], rewardOnce);
        break;

      case 'model-sort':
        renderSortGame(container, [
          { text: '🌍 Шкільний глобус', correct: 'a', hint: 'Глобус можна потримати в руках — це матеріальна модель (макет).' },
          { text: '📐 Креслення майбутнього будинку', correct: 'b', hint: 'Креслення — це графічний опис, інформаційна модель.' },
          { text: '🧮 Формула задачі: x + 3', correct: 'b', hint: 'Математична модель — це вид інформаційної моделі.' },
          { text: '🧱 Будиночок із конструктора LEGO', correct: 'a', hint: 'Макет із деталей — матеріальна модель.' },
          { text: '📊 Таблиця «Вік і маса кошеняти»', correct: 'b', hint: 'Таблиця — це інформаційна модель.' }
        ], '🧱 Матеріальна', '📄 Інформаційна', rewardOnce);
        break;

      case 'algo-order': {
        const correctOrder = [
          { id: 1, cls: 'scratch-event', text: '🚩 коли натиснуто зелений прапорець' },
          { id: 2, cls: 'scratch-motion', text: '➡️ перемістити на 100 кроків' },
          { id: 3, cls: 'scratch-looks', text: '💬 говорити «Привіт!» 2 сек' },
          { id: 4, cls: 'scratch-motion', text: '↪️ поворот праворуч на 90 градусів' }
        ];
        let current = [correctOrder[2], correctOrder[0], correctOrder[3], correctOrder[1]];
        const renderBlocks = (feedback = '') => {
          container.innerHTML = `
            <div style="margin-bottom:10px">
              ${current.map((b, i) => `
                <div class="scratch-block ${b.cls}">
                  <span>${i + 1}. ${b.text}</span>
                  <span>
                    <button type="button" class="mini-chip-btn" data-move="-1" data-i="${i}" ${i === 0 ? 'disabled' : ''}>▲</button>
                    <button type="button" class="mini-chip-btn" data-move="1" data-i="${i}" ${i === current.length - 1 ? 'disabled' : ''}>▼</button>
                  </span>
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn btn-primary" id="algo-check">▶ Перевірити алгоритм</button>
            <div id="algo-fb" style="margin-top:10px;font-weight:800">${feedback}</div>
          `;
          container.querySelectorAll('[data-move]').forEach(btn => {
            btn.addEventListener('click', () => {
              const i = Number(btn.dataset.i);
              const dir = Number(btn.dataset.move);
              const j = i + dir;
              [current[i], current[j]] = [current[j], current[i]];
              renderBlocks();
            });
          });
          container.querySelector('#algo-check').addEventListener('click', () => {
            const isOk = current.every((b, idx) => b.id === idx + 1);
            if (isOk) {
              rewardOnce();
              renderBlocks('🎉 Браво! Кіт стартував, пройшов 100 кроків, сказав «Привіт!» і повернув на 90°!');
            } else {
              renderBlocks('❌ Поки що порядок не той! Підказка: скрипт завжди починається з жовтого блоку «коли натиснуто».');
            }
          });
        };
        renderBlocks();
        break;
      }

      case 'logic-trainer':
        renderChoiceQuiz(container, [
          {
            prompt: '1. «Столиця нашої країни — Київ.» — це:',
            options: ['Істинне висловлювання', 'Хибне висловлювання', 'Не є висловлюванням'],
            correct: 0,
            explain: 'Це правдиве розповідне речення — істинне висловлювання.'
          },
          {
            prompt: '2. «До 8 додати 5 буде 12.» — це:',
            options: ['Істинне висловлювання', 'Хибне висловлювання', 'Не є висловлюванням'],
            correct: 1,
            explain: '8 + 5 = 13, а не 12, отже це хибне висловлювання.'
          },
          {
            prompt: '3. «Відвідайте Львів!» — це:',
            options: ['Істинне висловлювання', 'Хибне висловлювання', 'Не є висловлюванням'],
            correct: 2,
            explain: 'Спонукальні речення та питання не є висловлюваннями.'
          },
          {
            prompt: '4. Яким буде заперечення до істинного висловлювання «Число 4 — парне»?',
            options: ['«Число 4 — не парне» (хибне)', '«Число 4 — парне» (істинне)', '«Яке число парне?»'],
            correct: 0,
            explain: 'Заперечення до істинного висловлювання завжди є хибним.'
          }
        ], rewardOnce);
        break;
    }
  }

  return { mount };
})();
