// =========================================================================
// STATE MANAGEMENT & APPLICATION LOGIC (CMU-CS 376 – Network Security & Cryptography)
// v3: Checkbox Multi-select, Palette Collapse & Filters, Bookmarks,
//     Live Stats, Keyboard Shortcuts (A-F / 1-6 / Enter / ← / → / B)
// =========================================================================

const STORAGE_KEY = 'cmucs376_netsec_study_v2';
let appState = {
  sessions: [],
  wrongQuestionIds: [],
  bookmarkedIds: [],
  topicStats: {
    crypto: { correct: 0, total: 0, name: 'Phần I: Mật mã học cổ điển, đối xứng & bất đối xứng (46 câu)' },
    vpn: { correct: 0, total: 0, name: 'Phần II: RSA, Chữ ký số & IPsec / VPN (21 câu)' },
    cisco: { correct: 0, total: 0, name: 'Phần III: Quản trị an ninh mạng Cisco (31 câu)' }
  },
  shortEssayMastered: [],
  shortEssayDrafts: {},
  essayMastered: [],
  essayPracticeDrafts: {},
  darkMode: false
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('cmucs376_netsec_study_v1');
    if (saved) {
      const parsed = JSON.parse(saved);
      appState = {
        ...appState,
        ...parsed,
        bookmarkedIds: parsed.bookmarkedIds || [],
        shortEssayMastered: parsed.shortEssayMastered || [],
        shortEssayDrafts: parsed.shortEssayDrafts || {},
        essayMastered: parsed.essayMastered || [],
        essayPracticeDrafts: parsed.essayPracticeDrafts || {}
      };
    }
  } catch (e) { console.error(e); }
  applyDarkMode();
  updateDashboardAndStats();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch (e) { console.error(e); }
  updateDashboardAndStats();
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toggleDarkMode() {
  appState.darkMode = !appState.darkMode;
  applyDarkMode();
  saveState();
}

function applyDarkMode() {
  document.documentElement.classList.toggle('dark', !!appState.darkMode);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById('tab-' + tabId);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.className = btn.dataset.tab === tabId
      ? 'nav-btn px-4 py-2 rounded-full text-xs font-bold transition bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 shadow-sm'
      : 'nav-btn px-4 py-2 rounded-full text-xs font-bold transition text-ink-600 dark:text-stone-300 hover:text-ink-900 dark:hover:text-white';
  });

  document.querySelectorAll('.rail-btn').forEach(btn => {
    btn.className = btn.dataset.tab === tabId
      ? 'rail-btn w-10 h-10 rounded-full flex items-center justify-center text-sm transition bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 shadow-sm'
      : 'rail-btn w-10 h-10 rounded-full flex items-center justify-center text-sm transition text-ink-400 dark:text-stone-400 hover:text-ink-900 dark:hover:text-white hover:bg-cream-100 dark:hover:bg-stone-800';
  });

  document.querySelectorAll('.mob-nav-btn').forEach(btn => {
    btn.className = btn.dataset.tab === tabId
      ? 'mob-nav-btn liquid-tab-active flex flex-col items-center justify-center py-2 px-0.5 rounded-full text-[9px] font-bold transition-all duration-200'
      : 'mob-nav-btn liquid-tab-inactive flex flex-col items-center justify-center py-2 px-0.5 rounded-full text-[9px] font-medium transition-all duration-200';
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function launchTopicQuiz(topicCode) {
  switchTab('quiz');
  resetQuizToSetup();
  document.getElementById('quiz-topic').value = topicCode;
  const count = QUIZ_BANK.filter(q => q.topic === topicCode).length || 50;
  selectQuizCount(count);
  startQuizSession();
}

function launchFinalMock() {
  switchTab('quiz');
  resetQuizToSetup();
  document.getElementById('quiz-topic').value = 'all';
  selectQuizCount(50);
  selectQuizMode('exam');
  startQuizSession();
}

function quickPracticeWrong() {
  switchTab('quiz');
  resetQuizToSetup();
  document.getElementById('quiz-topic').value = 'wrong';
  if (appState.wrongQuestionIds.length > 0) startQuizSession();
}

// ==================== QUIZ LOGIC ====================
let selectedQuizCount = 50;
let selectedQuizMode = 'instant';
let paletteFilter = 'all'; // 'all' | 'unanswered' | 'wrong' | 'bookmarked'
let isPaletteCollapsed = false;

let currentQuiz = {
  questions: [],
  userAnswers: [],
  revealedMulti: [],
  currentIndex: 0,
  startTime: null,
  timerInterval: null,
  elapsedSeconds: 0,
  topic: 'all'
};

function selectQuizCount(count) {
  selectedQuizCount = count;
  document.querySelectorAll('.q-count-btn').forEach(btn => {
    btn.className = parseInt(btn.dataset.count) === count
      ? 'q-count-btn active py-2.5 rounded-full border text-xs sm:text-sm font-bold transition border-ink-900 bg-ink-900 text-cream-50 dark:border-cream-100 dark:bg-cream-100 dark:text-ink-900'
      : 'q-count-btn py-2.5 rounded-full border text-xs sm:text-sm font-bold transition border-cream-300 dark:border-stone-700 bg-cream-50 dark:bg-stone-800 text-ink-900 dark:text-stone-200 hover:border-ink-900';
  });
}

function selectQuizMode(mode) {
  selectedQuizMode = mode;
  document.querySelectorAll('.q-mode-btn').forEach(btn => {
    btn.className = btn.dataset.mode === mode
      ? 'q-mode-btn active p-4 rounded-2xl border text-left transition border-ink-900 bg-cream-100 dark:border-cream-100 dark:bg-stone-800'
      : 'q-mode-btn p-4 rounded-2xl border text-left transition border-cream-300 dark:border-stone-700 bg-cream-50/60 dark:bg-stone-800/40';
  });
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function arraysEqualAsSets(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}

function getOptionLabel(index) {
  if (index >= 0 && index < 26) return String.fromCharCode(65 + index);
  return String(index + 1);
}

function normalizeCorrectIndices(q, optionCount) {
  const raw = Array.isArray(q.answers)
    ? q.answers
    : (Array.isArray(q.answer) ? q.answer : [q.answer]);
  return [...new Set(
    raw
      .map(v => Number(v))
      .filter(n => Number.isInteger(n) && n >= 0 && n < optionCount)
  )];
}

function isQuestionCorrect(q, userAns) {
  if (q.multi) {
    return Array.isArray(userAns) && arraysEqualAsSets(userAns, q.correctIndices);
  }
  return userAns === q.correctIndex;
}

function isQuestionAnswered(q, userAns) {
  if (q.multi) return Array.isArray(userAns) && userAns.length > 0;
  return userAns !== null && userAns !== undefined;
}

function isQuestionRevealed(i) {
  const q = currentQuiz.questions[i];
  if (!q) return false;
  return q.multi
    ? (selectedQuizMode === 'instant' && currentQuiz.revealedMulti[i])
    : (selectedQuizMode === 'instant' && isQuestionAnswered(q, currentQuiz.userAnswers[i]));
}

function startQuizSession() {
  if (typeof QUIZ_BANK === 'undefined' || !Array.isArray(QUIZ_BANK) || QUIZ_BANK.length === 0) {
    alert('Không tải được ngân hàng câu hỏi (QUIZ_BANK). Vui lòng kiểm tra file data.js và tải lại trang.');
    return;
  }

  const topicEl = document.getElementById('quiz-topic');
  const topic = topicEl ? topicEl.value : 'all';
  let pool = [];
  if (topic === 'all') pool = [...QUIZ_BANK];
  else if (topic === 'wrong') {
    pool = QUIZ_BANK.filter(q => appState.wrongQuestionIds.includes(q.id));
    if (pool.length === 0) { alert('Tuyệt vời! Bạn hiện không có câu làm sai nào trong danh sách cần ôn.'); return; }
  } else {
    pool = QUIZ_BANK.filter(q => q.topic === topic);
  }

  if (pool.length === 0) {
    alert('Không tìm thấy câu hỏi nào trong chuyên đề này.');
    return;
  }

  if (currentQuiz.timerInterval) clearInterval(currentQuiz.timerInterval);

  const shuffledPool = shuffleArray(pool).slice(0, selectedQuizCount).map(q => {
    const opts = Array.isArray(q.options) ? q.options : [];
    const validCorrect = normalizeCorrectIndices(q, opts.length);
    const isMulti = Boolean(q.multi) || validCorrect.length > 1;
    const correctSet = new Set(validCorrect);
    const indexedOptions = opts.map((text, idx) => ({
      text: String(text),
      textVi: (Array.isArray(q.optionsVi) && q.optionsVi[idx]) ? String(q.optionsVi[idx]) : '',
      isCorrect: correctSet.has(idx)
    }));
    const shuffledOpts = shuffleArray(indexedOptions);

    if (isMulti) {
      const correctIndices = shuffledOpts.map((o, i) => o.isCorrect ? i : -1).filter(i => i >= 0);
      return { ...q, multi: true, shuffledOptions: shuffledOpts, correctIndices };
    }
    return {
      ...q,
      multi: false,
      shuffledOptions: shuffledOpts,
      correctIndex: shuffledOpts.findIndex(o => o.isCorrect)
    };
  });

  paletteFilter = 'all';
  currentQuiz = {
    questions: shuffledPool,
    userAnswers: shuffledPool.map(q => q.multi ? [] : null),
    revealedMulti: shuffledPool.map(() => false),
    currentIndex: 0,
    startTime: Date.now(),
    timerInterval: null,
    elapsedSeconds: 0,
    topic
  };
  document.getElementById('quiz-setup').classList.add('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-active').classList.remove('hidden');
  startTimer();
  renderQuizQuestion();
}

function startTimer() {
  if (currentQuiz.timerInterval) clearInterval(currentQuiz.timerInterval);
  currentQuiz.timerInterval = setInterval(() => {
    currentQuiz.elapsedSeconds = Math.floor((Date.now() - currentQuiz.startTime) / 1000);
    const timerEl = document.getElementById('quiz-timer');
    if (timerEl) timerEl.textContent = formatTime(currentQuiz.elapsedSeconds);
  }, 1000);
}

function formatTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function toggleBookmarkCurrent() {
  const q = currentQuiz.questions[currentQuiz.currentIndex];
  if (!q) return;
  if (appState.bookmarkedIds.includes(q.id)) {
    appState.bookmarkedIds = appState.bookmarkedIds.filter(id => id !== q.id);
  } else {
    appState.bookmarkedIds.push(q.id);
  }
  saveState();
  renderBookmarkButton();
  renderQuizPalette();
}

function renderBookmarkButton() {
  const btn = document.getElementById('btn-bookmark-q');
  const q = currentQuiz.questions[currentQuiz.currentIndex];
  if (!btn || !q) return;
  const isBm = appState.bookmarkedIds.includes(q.id);
  if (isBm) {
    btn.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold transition border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:border-amber-500 dark:text-amber-200 shrink-0';
    btn.innerHTML = '<i class="fa-solid fa-bookmark"></i><span class="hidden sm:inline">Đã đánh dấu</span>';
  } else {
    btn.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold transition border-cream-300 dark:border-stone-700 text-ink-600 dark:text-stone-300 hover:border-amber-500 hover:text-amber-600 shrink-0';
    btn.innerHTML = '<i class="fa-regular fa-bookmark"></i><span class="hidden sm:inline">Đánh dấu</span>';
  }
}

function updateLiveStats() {
  const statsEl = document.getElementById('quiz-live-stats');
  if (!statsEl) return;
  const total = currentQuiz.questions.length;
  if (selectedQuizMode === 'instant') {
    let ok = 0, bad = 0;
    currentQuiz.questions.forEach((q, i) => {
      if (isQuestionRevealed(i)) {
        if (isQuestionCorrect(q, currentQuiz.userAnswers[i])) ok++;
        else bad++;
      }
    });
    const left = total - ok - bad;
    statsEl.innerHTML = `<span class="text-emerald-700 dark:text-emerald-400"><i class="fa-solid fa-check mr-0.5"></i>${ok}</span><span class="text-red-600 dark:text-red-400"><i class="fa-solid fa-xmark mr-0.5"></i>${bad}</span><span class="text-ink-400 dark:text-stone-400">Còn ${left}</span>`;
  } else {
    const done = currentQuiz.questions.filter((q, i) => isQuestionAnswered(q, currentQuiz.userAnswers[i])).length;
    statsEl.innerHTML = `<span class="text-amber-700 dark:text-amber-300">Đã làm ${done}/${total}</span>`;
  }
}

function renderQuizQuestion() {
  const idx = currentQuiz.currentIndex;
  const total = currentQuiz.questions.length;
  const q = currentQuiz.questions[idx];
  if (!q) return;

  const userChoice = currentQuiz.userAnswers[idx];
  const isRevealed = isQuestionRevealed(idx);

  document.getElementById('quiz-progress-text').textContent = `Câu ${idx + 1} / ${total}`;
  document.getElementById('quiz-progress-bar').style.width = `${((idx + 1) / total) * 100}%`;
  updateLiveStats();
  renderBookmarkButton();

  const multiBadge = q.multi
    ? `<span class="multi-badge bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700"><i class="fa-solid fa-square-check text-[10px]"></i><span>${q.selectHint || `Chọn ${q.correctIndices.length} đáp án`}</span></span>`
    : '';
  document.getElementById('quiz-q-tag').innerHTML = `<i class="fa-solid fa-tag text-amber-600 text-[10px]"></i><span>${escapeHtml(q.topicName || 'Trắc nghiệm')}</span>${multiBadge ? ' ' + multiBadge : ''}`;
  const viOptionsHtml = q.shuffledOptions
    .map((o, i) => `<div><strong>${getOptionLabel(i)}.</strong> ${escapeHtml(o.textVi || o.text)}</div>`)
    .join('');
  const viBoxHtml = q.qVi ? `
    <details class="mt-3 mb-4 rounded-xl border border-cream-300/80 dark:border-stone-700 bg-cream-50/70 dark:bg-stone-800/40 px-3.5 py-2 group">
      <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold text-ink-600 dark:text-stone-300 select-none">
        <span><i class="fa-solid fa-language text-amber-600 mr-1.5"></i>Bản dịch tiếng Việt</span>
        <i class="fa-solid fa-chevron-down text-[10px] transition-transform duration-200 group-open:rotate-180"></i>
      </summary>
      <div class="mt-2 pt-2 border-t border-cream-200 dark:border-stone-700/80 text-xs sm:text-sm text-ink-700 dark:text-stone-300 space-y-2 leading-relaxed">
        <div class="font-semibold text-ink-900 dark:text-cream-50">${escapeHtml(q.qVi)}</div>
        <div class="space-y-1 pl-1 text-xs text-ink-600 dark:text-stone-300">${viOptionsHtml}</div>
      </div>
    </details>` : '';
  document.getElementById('quiz-q-text').innerHTML =
    escapeHtml(`${idx + 1}. ${q.q}`).replace(/\n/g, '<br>') + viBoxHtml;

  const optionsContainer = document.getElementById('quiz-options');
  optionsContainer.innerHTML = '';

  q.shuffledOptions.forEach((opt, optIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isSelected = q.multi ? Array.isArray(userChoice) && userChoice.includes(optIdx) : userChoice === optIdx;
    const isCorrectOpt = q.multi ? q.correctIndices.includes(optIdx) : optIdx === q.correctIndex;

    let stateClass = 'border-cream-300 dark:border-stone-700/90 hover:border-ink-900 dark:hover:border-amber-400/70 bg-cream-50/70 dark:bg-stone-800/50 text-ink-900 dark:text-stone-100';
    let badgeClass = 'bg-white dark:bg-stone-800 border-cream-300 dark:border-stone-600 text-ink-900 dark:text-stone-200';
    let statusIcon = '';

    if (isRevealed) {
      if (isCorrectOpt && isSelected) {
        stateClass = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-200 font-semibold';
        badgeClass = 'bg-emerald-600 border-emerald-600 text-white';
        statusIcon = '<i class="fa-solid fa-circle-check text-emerald-600 dark:text-emerald-400 ml-auto mt-1 text-base"></i>';
      } else if (isCorrectOpt && !isSelected) {
        stateClass = 'border-emerald-500 border-dashed bg-emerald-50/50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-300 font-semibold';
        badgeClass = 'bg-emerald-600 border-emerald-600 text-white';
        statusIcon = '<span class="ml-auto mt-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50">Đáp án đúng</span>';
      } else if (!isCorrectOpt && isSelected) {
        stateClass = 'border-red-600 bg-red-50 dark:bg-red-950/60 text-red-950 dark:text-red-200';
        badgeClass = 'bg-red-600 border-red-600 text-white';
        statusIcon = '<i class="fa-solid fa-circle-xmark text-red-600 dark:text-red-400 ml-auto mt-1 text-base"></i>';
      } else {
        stateClass = 'border-cream-200 dark:border-stone-800 opacity-50 text-ink-600 dark:text-stone-400';
      }
    } else if (isSelected) {
      stateClass = q.multi
        ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/35 font-semibold text-ink-900 dark:text-white'
        : 'border-ink-900 dark:border-cream-100 bg-cream-100 dark:bg-stone-800 font-semibold text-ink-900 dark:text-white';
      badgeClass = q.multi
        ? 'bg-amber-500 border-amber-500 text-ink-900'
        : 'bg-ink-900 dark:bg-cream-100 border-ink-900 text-cream-50 dark:text-ink-900';
    }

    // Checkbox icon on the right for multi-select questions
    if (!isRevealed && q.multi) {
      statusIcon = isSelected
        ? '<i class="fa-solid fa-square-check text-amber-500 ml-auto mt-0.5 text-lg shrink-0"></i>'
        : '<i class="fa-regular fa-square text-stone-400 dark:text-stone-500 ml-auto mt-0.5 text-lg shrink-0"></i>';
    }

    const shapeClass = q.multi ? 'rounded-md' : 'rounded-full';
    btn.className = `w-full text-left p-4 rounded-2xl border transition flex items-start gap-3.5 text-sm leading-relaxed ${stateClass}`;
    btn.innerHTML = `<span class="w-7 h-7 ${shapeClass} border flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${badgeClass}">${getOptionLabel(optIdx)}</span><span class="flex-1">${escapeHtml(opt.text)}</span>${statusIcon}`;
    btn.onclick = () => handleSelectOption(optIdx);
    optionsContainer.appendChild(btn);
  });

  // Check button for multi-select in instant mode
  if (q.multi && selectedQuizMode === 'instant' && !isRevealed) {
    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    const pickedCount = Array.isArray(userChoice) ? userChoice.length : 0;
    const reqCount = q.correctIndices.length;
    const stateCls = pickedCount === 0 ? '' : (pickedCount === reqCount ? 'is-ready' : 'is-partial');
    checkBtn.className = `btn-check-multi mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold ${stateCls}`;
    checkBtn.disabled = pickedCount === 0;
    checkBtn.innerHTML = `<i class="fa-solid fa-check-double"></i><span>Kiểm tra đáp án (đã chọn ${pickedCount}/${reqCount})</span>`;
    checkBtn.onclick = () => {
      currentQuiz.revealedMulti[idx] = true;
      renderQuizQuestion();
    };
    optionsContainer.appendChild(checkBtn);
  }

  // Explanation box with semantic color
  const expBox = document.getElementById('quiz-explanation');
  const expTitle = document.getElementById('quiz-explanation-title');
  if (isRevealed) {
    const right = isQuestionCorrect(q, userChoice);
    expBox.classList.remove('hidden', 'is-correct', 'is-wrong');
    expBox.classList.add(right ? 'is-correct' : 'is-wrong');
    expTitle.className = right
      ? 'font-bold text-emerald-800 dark:text-emerald-300 mb-1 flex items-center gap-2'
      : 'font-bold text-red-700 dark:text-red-300 mb-1 flex items-center gap-2';
    expTitle.innerHTML = right
      ? '<i class="fa-solid fa-circle-check"></i><span>Chính xác! Giải thích chi tiết:</span>'
      : '<i class="fa-solid fa-circle-xmark"></i><span>Chưa chính xác. Giải thích chi tiết:</span>';
    document.getElementById('quiz-explanation-text').textContent = q.explain || 'Không có giải thích bổ sung.';
  } else {
    expBox.classList.add('hidden');
  }

  document.getElementById('btn-prev-q').disabled = idx === 0;
  document.getElementById('btn-next-q').classList.toggle('hidden', idx === total - 1);
  document.getElementById('btn-submit-quiz').classList.toggle('hidden', idx !== total - 1);
  renderQuizPalette();
}

function handleSelectOption(optIdx) {
  const idx = currentQuiz.currentIndex;
  const q = currentQuiz.questions[idx];
  if (!q) return;

  if (q.multi) {
    if (selectedQuizMode === 'instant' && currentQuiz.revealedMulti[idx]) return;
    if (!Array.isArray(currentQuiz.userAnswers[idx])) currentQuiz.userAnswers[idx] = [];
    const arr = currentQuiz.userAnswers[idx];
    const pos = arr.indexOf(optIdx);
    if (pos >= 0) arr.splice(pos, 1);
    else arr.push(optIdx);
    renderQuizQuestion();
  } else {
    if (selectedQuizMode === 'instant' && currentQuiz.userAnswers[idx] !== null) return;
    currentQuiz.userAnswers[idx] = optIdx;
    renderQuizQuestion();
  }
}

function prevQuestion() { if (currentQuiz.currentIndex > 0) { currentQuiz.currentIndex--; renderQuizQuestion(); } }
function nextQuestion() { if (currentQuiz.currentIndex < currentQuiz.questions.length - 1) { currentQuiz.currentIndex++; renderQuizQuestion(); } }

function togglePaletteCollapse() {
  isPaletteCollapsed = !isPaletteCollapsed;
  const body = document.getElementById('palette-body');
  const btn = document.getElementById('btn-toggle-palette');
  if (body) body.classList.toggle('hidden', isPaletteCollapsed);
  if (btn) {
    btn.innerHTML = isPaletteCollapsed
      ? '<i class="fa-solid fa-chevron-down text-[10px]"></i><span>Mở rộng</span>'
      : '<i class="fa-solid fa-chevron-up text-[10px]"></i><span>Thu gọn</span>';
  }
}

function setPaletteFilter(f) {
  paletteFilter = f;
  renderQuizPalette();
}

function renderQuizPalette() {
  const filtersEl = document.getElementById('palette-filters');
  const palette = document.getElementById('quiz-palette');
  if (!palette) return;

  const counts = {
    all: currentQuiz.questions.length,
    unanswered: 0,
    wrong: 0,
    bookmarked: 0
  };
  currentQuiz.questions.forEach((q, i) => {
    const ans = currentQuiz.userAnswers[i];
    if (!isQuestionAnswered(q, ans)) counts.unanswered++;
    if (isQuestionRevealed(i) && !isQuestionCorrect(q, ans)) counts.wrong++;
    if (appState.bookmarkedIds.includes(q.id)) counts.bookmarked++;
  });

  if (filtersEl) {
    const defs = [
      { key: 'all', label: `Tất cả (${counts.all})` },
      { key: 'unanswered', label: `Chưa làm (${counts.unanswered})` },
      { key: 'wrong', label: `Làm sai (${counts.wrong})` },
      { key: 'bookmarked', label: `Đánh dấu (${counts.bookmarked})` }
    ];
    filtersEl.innerHTML = defs.map(d => {
      const active = paletteFilter === d.key;
      const cls = active
        ? 'bg-ink-900 dark:bg-amber-400 text-cream-50 dark:text-ink-900'
        : 'bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 hover:bg-cream-200 dark:hover:bg-stone-700';
      return `<button type="button" onclick="setPaletteFilter('${d.key}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold transition tabular-nums ${cls}">${d.label}</button>`;
    }).join('');
  }

  palette.innerHTML = '';
  let renderedCount = 0;

  currentQuiz.questions.forEach((q, i) => {
    const ans = currentQuiz.userAnswers[i];
    const answered = isQuestionAnswered(q, ans);
    const revealed = isQuestionRevealed(i);
    const isBm = appState.bookmarkedIds.includes(q.id);

    if (paletteFilter === 'unanswered' && answered) return;
    if (paletteFilter === 'wrong' && !(revealed && !isQuestionCorrect(q, ans))) return;
    if (paletteFilter === 'bookmarked' && !isBm) return;

    renderedCount++;
    let cls = 'bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 border border-cream-300 dark:border-stone-700';
    if (answered) {
      cls = revealed
        ? (isQuestionCorrect(q, ans) ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-red-600 text-white border-red-600')
        : 'bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 border-ink-900';
    }
    if (i === currentQuiz.currentIndex) cls += ' ring-2 ring-offset-1 ring-amber-500 dark:ring-offset-stone-900';
    if (isBm) cls += ' is-bookmarked';

    const b = document.createElement('button');
    b.type = 'button';
    b.className = `palette-btn w-8 h-8 rounded-full text-xs font-bold tabular-nums transition ${cls}`;
    b.textContent = i + 1;
    b.title = q.multi ? 'Câu chọn nhiều đáp án' : 'Câu chọn 1 đáp án';
    b.onclick = () => { currentQuiz.currentIndex = i; renderQuizQuestion(); };
    palette.appendChild(b);
  });

  if (renderedCount === 0) {
    palette.innerHTML = '<div class="text-xs text-ink-400 dark:text-stone-400 py-2">Không có câu nào trong bộ lọc này.</div>';
  }
}

function exitQuiz() {
  if (confirm('Bạn có chắc muốn thoát phiên làm bài hiện tại?')) {
    if (currentQuiz.timerInterval) clearInterval(currentQuiz.timerInterval);
    resetQuizToSetup();
  }
}

function resetQuizToSetup() {
  if (currentQuiz.timerInterval) clearInterval(currentQuiz.timerInterval);
  document.getElementById('quiz-active').classList.add('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-setup').classList.remove('hidden');
}

function finishQuizSession() {
  if (currentQuiz.timerInterval) clearInterval(currentQuiz.timerInterval);
  let correctCount = 0;
  const reviewList = document.getElementById('quiz-review-list');
  reviewList.innerHTML = '';

  currentQuiz.questions.forEach((q, i) => {
    const userAns = currentQuiz.userAnswers[i];
    const isRight = isQuestionCorrect(q, userAns);
    if (isRight) {
      correctCount++;
      appState.wrongQuestionIds = appState.wrongQuestionIds.filter(id => id !== q.id);
    } else if (!appState.wrongQuestionIds.includes(q.id)) {
      appState.wrongQuestionIds.push(q.id);
    }
    if (appState.topicStats[q.topic]) {
      appState.topicStats[q.topic].total += 1;
      if (isRight) appState.topicStats[q.topic].correct += 1;
    }

    let userText = 'Chưa chọn đáp án';
    let correctText = '';
    if (q.multi) {
      userText = (Array.isArray(userAns) && userAns.length > 0)
        ? userAns.map(idx => q.shuffledOptions[idx]?.text ?? '').filter(Boolean).join(' | ')
        : 'Chưa chọn đáp án';
      correctText = q.correctIndices.map(idx => q.shuffledOptions[idx]?.text ?? '').filter(Boolean).join(' | ');
    } else {
      userText = (userAns !== null && userAns !== undefined && q.shuffledOptions[userAns])
        ? q.shuffledOptions[userAns].text
        : 'Chưa chọn đáp án';
      correctText = q.shuffledOptions[q.correctIndex]?.text ?? 'Không có đáp án hợp lệ';
    }

    const item = document.createElement('div');
    item.className = `p-5 rounded-2xl border bg-white dark:bg-stone-900 ${isRight ? 'border-emerald-200 dark:border-emerald-900/70' : 'border-red-200 dark:border-red-900/70'}`;
    item.innerHTML = `
      <div class="flex items-start justify-between gap-3 mb-2">
        <span class="font-bold text-sm text-ink-900 dark:text-cream-50 leading-snug">Câu ${i + 1}${q.multi ? ' [Chọn nhiều]' : ''}: ${escapeHtml(q.q)}</span>
        <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${isRight ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}"><i class="fa-solid ${isRight ? 'fa-check' : 'fa-xmark'}"></i><span>${isRight ? 'Đúng' : 'Sai'}</span></span>
      </div>
      <div class="text-xs space-y-1.5 text-ink-600 dark:text-stone-300">
        <div>• Bạn chọn: <strong class="${isRight ? 'text-emerald-800 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">${escapeHtml(userText)}</strong></div>
        ${!isRight ? `<div>• Đáp án đúng: <strong class="text-emerald-800 dark:text-emerald-400">${escapeHtml(correctText)}</strong></div>` : ''}
        <div class="pt-1 text-ink-400 dark:text-stone-400">${escapeHtml(q.explain || '')}</div>
      </div>`;
    reviewList.appendChild(item);
  });

  const total = currentQuiz.questions.length;
  const timeStr = formatTime(currentQuiz.elapsedSeconds);
  const topicSelect = document.getElementById('quiz-topic');
  appState.sessions.unshift({
    date: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }),
    mode: selectedQuizMode === 'instant' ? 'Trắc nghiệm (Luyện)' : 'Trắc nghiệm (Thi)',
    topic: topicSelect.options[topicSelect.selectedIndex].text.split('(')[0].trim(),
    correct: correctCount, total, duration: timeStr
  });
  saveState();

  document.getElementById('quiz-active').classList.add('hidden');
  document.getElementById('quiz-result').classList.remove('hidden');
  document.getElementById('result-badge').textContent = ((correctCount / total) * 10).toFixed(1);
  document.getElementById('result-subtitle').textContent = `Bạn trả lời đúng ${correctCount}/${total} câu trong ${timeStr}`;
  document.getElementById('res-correct').textContent = correctCount;
  document.getElementById('res-wrong').textContent = total - correctCount;
  document.getElementById('res-time').textContent = timeStr;
}

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  const activeBox = document.getElementById('quiz-active');
  if (!activeBox || activeBox.classList.contains('hidden')) return;

  const q = currentQuiz.questions[currentQuiz.currentIndex];
  if (!q) return;

  const key = e.key.toLowerCase();

  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    prevQuestion();
    return;
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    nextQuestion();
    return;
  }
  if (key === 'b') {
    e.preventDefault();
    toggleBookmarkCurrent();
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    const idx = currentQuiz.currentIndex;
    if (q.multi && selectedQuizMode === 'instant' && !currentQuiz.revealedMulti[idx]) {
      const picked = Array.isArray(currentQuiz.userAnswers[idx]) ? currentQuiz.userAnswers[idx].length : 0;
      if (picked > 0) {
        currentQuiz.revealedMulti[idx] = true;
        renderQuizQuestion();
      }
    } else if (idx < currentQuiz.questions.length - 1) {
      nextQuestion();
    }
    return;
  }

  // Options A-F or 1-6
  let optIdx = -1;
  if (key >= '1' && key <= '6') optIdx = parseInt(key, 10) - 1;
  else if (key >= 'a' && key <= 'f') optIdx = key.charCodeAt(0) - 97;

  if (optIdx >= 0 && optIdx < q.shuffledOptions.length) {
    e.preventDefault();
    handleSelectOption(optIdx);
  }
});

// ==================== CUSTOM INLINE SVG DIAGRAMS (CMU-CS 376) ====================
function getEssaySvg(key) {
  if (key === 'rsa') {
    return `
      <svg viewBox="0 0 560 96" class="w-full h-auto rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 p-2" role="img" aria-label="Sơ đồ RSA">
        <defs><marker id="arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/></marker></defs>
        <text x="16" y="18" font-size="10" font-weight="700" fill="#78716c" font-family="Plus Jakarta Sans, sans-serif">LUỒNG MÃ HÓA &amp; GIẢI MÃ RSA (p=3, q=17, n=51, e=3, d=11)</text>
        <rect x="16" y="30" width="96" height="46" rx="10" fill="#1C1B19"/>
        <text x="64" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#FBBF24" font-family="JetBrains Mono, monospace">M = 14</text>
        <text x="64" y="65" text-anchor="middle" font-size="8.5" fill="#E7E5E4" font-family="Plus Jakarta Sans, sans-serif">Plaintext</text>
        <line x1="114" y1="53" x2="140" y2="53" stroke="#b45309" stroke-width="2" marker-end="url(#arr-r)"/>
        <rect x="144" y="30" width="122" height="46" rx="10" fill="#b45309"/>
        <text x="205" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF" font-family="JetBrains Mono, monospace">14³ mod 51</text>
        <text x="205" y="65" text-anchor="middle" font-size="8.5" fill="#FEF3C7" font-family="Plus Jakarta Sans, sans-serif">PU = {3, 51}</text>
        <line x1="268" y1="53" x2="294" y2="53" stroke="#b45309" stroke-width="2" marker-end="url(#arr-r)"/>
        <rect x="298" y="30" width="84" height="46" rx="10" fill="#334155"/>
        <text x="340" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF" font-family="JetBrains Mono, monospace">C = 41</text>
        <text x="340" y="65" text-anchor="middle" font-size="8.5" fill="#CBD5E1" font-family="Plus Jakarta Sans, sans-serif">Ciphertext</text>
        <line x1="384" y1="53" x2="410" y2="53" stroke="#b45309" stroke-width="2" marker-end="url(#arr-r)"/>
        <rect x="414" y="30" width="130" height="46" rx="10" fill="#047857"/>
        <text x="479" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF" font-family="JetBrains Mono, monospace">41¹¹ mod 51 = 14</text>
        <text x="479" y="65" text-anchor="middle" font-size="8.5" fill="#D1FAE5" font-family="Plus Jakarta Sans, sans-serif">PR = {11, 51}</text>
      </svg>`;
  }
  if (key === 'playfair') {
    return `
      <svg viewBox="0 0 560 120" class="w-full h-auto rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 p-2" role="img" aria-label="Ma trận Playfair DUYTAN">
        <text x="16" y="18" font-size="10" font-weight="700" fill="#78716c" font-family="Plus Jakarta Sans, sans-serif">MA TRẬN PLAYFAIR 5×5 (KEY: DUYTAN, GỘP I/J)</text>
        <g font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" text-anchor="middle">
          <rect x="20" y="28" width="44" height="15" rx="3" fill="#1C1B19"/><text x="42" y="39" fill="#FBBF24">D</text>
          <rect x="66" y="28" width="44" height="15" rx="3" fill="#1C1B19"/><text x="88" y="39" fill="#FBBF24">U</text>
          <rect x="112" y="28" width="44" height="15" rx="3" fill="#1C1B19"/><text x="134" y="39" fill="#FBBF24">Y</text>
          <rect x="158" y="28" width="44" height="15" rx="3" fill="#1C1B19"/><text x="180" y="39" fill="#FBBF24">T</text>
          <rect x="204" y="28" width="44" height="15" rx="3" fill="#1C1B19"/><text x="226" y="39" fill="#FBBF24">A</text>
          <rect x="20" y="45" width="44" height="15" rx="3" fill="#b45309"/><text x="42" y="56" fill="#FFF">N</text>
          <rect x="66" y="45" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="88" y="56" fill="#1C1B19">B</text>
          <rect x="112" y="45" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="134" y="56" fill="#1C1B19">C</text>
          <rect x="158" y="45" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="180" y="56" fill="#1C1B19">E</text>
          <rect x="204" y="45" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="226" y="56" fill="#1C1B19">F</text>
          <rect x="20" y="62" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="42" y="73" fill="#1C1B19">G</text>
          <rect x="66" y="62" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="88" y="73" fill="#1C1B19">H</text>
          <rect x="112" y="62" width="44" height="15" rx="3" fill="#047857"/><text x="134" y="73" fill="#FFF">I/J</text>
          <rect x="158" y="62" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="180" y="73" fill="#1C1B19">K</text>
          <rect x="204" y="62" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="226" y="73" fill="#1C1B19">L</text>
          <rect x="20" y="79" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="42" y="90" fill="#1C1B19">M</text>
          <rect x="66" y="79" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="88" y="90" fill="#1C1B19">O</text>
          <rect x="112" y="79" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="134" y="90" fill="#1C1B19">P</text>
          <rect x="158" y="79" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="180" y="90" fill="#1C1B19">Q</text>
          <rect x="204" y="79" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="226" y="90" fill="#1C1B19">R</text>
          <rect x="20" y="96" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="42" y="107" fill="#1C1B19">S</text>
          <rect x="66" y="96" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="88" y="107" fill="#1C1B19">V</text>
          <rect x="112" y="96" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="134" y="107" fill="#1C1B19">W</text>
          <rect x="158" y="96" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="180" y="107" fill="#1C1B19">X</text>
          <rect x="204" y="96" width="44" height="15" rx="3" fill="#e7e5e4"/><text x="226" y="107" fill="#1C1B19">Z</text>
        </g>
        <g font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" fill="#44403c">
          <rect x="270" y="28" width="270" height="24" rx="6" fill="#fef3c7"/>
          <text x="282" y="44" font-weight="700" fill="#92400e">1. Cùng hàng → dịch PHẢI 1 ô (vòng)</text>
          <rect x="270" y="57" width="270" height="24" rx="6" fill="#d1fae5"/>
          <text x="282" y="73" font-weight="700" fill="#065f46">2. Cùng cột → dịch XUỐNG 1 ô (vòng)</text>
          <rect x="270" y="86" width="270" height="24" rx="6" fill="#e2e8f0"/>
          <text x="282" y="102" font-weight="700" fill="#1e293b">3. Hình chữ nhật → đổi góc cùng hàng</text>
        </g>
      </svg>`;
  }
  if (key === 'caesar') {
    return `
      <svg viewBox="0 0 560 88" class="w-full h-auto rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 p-2" role="img" aria-label="Caesar shift k=7">
        <text x="16" y="18" font-size="10" font-weight="700" fill="#78716c" font-family="Plus Jakarta Sans, sans-serif">DỊCH CHUYỂN CAESAR (k = 7): C = (p + 7) mod 26</text>
        <rect x="18" y="30" width="120" height="44" rx="10" fill="#1C1B19"/>
        <text x="78" y="50" text-anchor="middle" font-size="12" font-weight="800" fill="#FBBF24" font-family="JetBrains Mono, monospace">D (3)</text>
        <text x="78" y="64" text-anchor="middle" font-size="8.5" fill="#E7E5E4" font-family="Plus Jakarta Sans, sans-serif">Plaintext p</text>
        <rect x="158" y="30" width="110" height="44" rx="10" fill="#b45309"/>
        <text x="213" y="50" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF" font-family="JetBrains Mono, monospace">+ 7 mod 26</text>
        <text x="213" y="64" text-anchor="middle" font-size="8.5" fill="#FEF3C7" font-family="Plus Jakarta Sans, sans-serif">Key k = 7</text>
        <rect x="288" y="30" width="120" height="44" rx="10" fill="#047857"/>
        <text x="348" y="50" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF" font-family="JetBrains Mono, monospace">K (10)</text>
        <text x="348" y="64" text-anchor="middle" font-size="8.5" fill="#D1FAE5" font-family="Plus Jakarta Sans, sans-serif">Ciphertext C</text>
        <rect x="424" y="30" width="120" height="44" rx="10" fill="#334155"/>
        <text x="484" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF" font-family="JetBrains Mono, monospace">Z→A (vòng)</text>
        <text x="484" y="64" text-anchor="middle" font-size="8.5" fill="#CBD5E1" font-family="Plus Jakarta Sans, sans-serif">p+7 ≥ 26 trừ 26</text>
      </svg>`;
  }
  if (key === 'model') {
    return `
      <svg viewBox="0 0 560 118" class="w-full h-auto rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 p-2" role="img" aria-label="Mô hình hệ mật đối xứng">
        <defs><marker id="arr-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/></marker></defs>
        <rect x="20" y="34" width="76" height="38" rx="8" fill="#1C1B19"/><text x="58" y="57" text-anchor="middle" font-size="10" font-weight="700" fill="#FBBF24" font-family="Plus Jakarta Sans, sans-serif">Sender (P)</text>
        <line x1="98" y1="53" x2="122" y2="53" stroke="#b45309" stroke-width="2" marker-end="url(#arr-m)"/>
        <rect x="126" y="34" width="96" height="38" rx="8" fill="#b45309"/><text x="174" y="51" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF" font-family="Plus Jakarta Sans, sans-serif">Encrypt E</text><text x="174" y="64" text-anchor="middle" font-size="8.5" fill="#FEF3C7" font-family="JetBrains Mono, monospace">C = Ek(P)</text>
        <line x1="224" y1="53" x2="334" y2="53" stroke="#b45309" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#arr-m)"/>
        <text x="279" y="45" text-anchor="middle" font-size="8.5" font-weight="700" fill="#dc2626" font-family="Plus Jakarta Sans, sans-serif">Kênh không an toàn (C)</text>
        <rect x="338" y="34" width="96" height="38" rx="8" fill="#047857"/><text x="386" y="51" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF" font-family="Plus Jakarta Sans, sans-serif">Decrypt D</text><text x="386" y="64" text-anchor="middle" font-size="8.5" fill="#D1FAE5" font-family="JetBrains Mono, monospace">P = Dk(C)</text>
        <line x1="436" y1="53" x2="460" y2="53" stroke="#b45309" stroke-width="2" marker-end="url(#arr-m)"/>
        <rect x="464" y="34" width="76" height="38" rx="8" fill="#1C1B19"/><text x="502" y="57" text-anchor="middle" font-size="10" font-weight="700" fill="#FBBF24" font-family="Plus Jakarta Sans, sans-serif">Recipient (P)</text>
        <rect x="220" y="84" width="120" height="22" rx="11" fill="#334155"/><text x="280" y="99" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF" font-family="Plus Jakarta Sans, sans-serif">Key Source (K) – Kênh an toàn</text>
        <path d="M 220 95 L 174 95 L 174 75" fill="none" stroke="#334155" stroke-width="1.5" marker-end="url(#arr-m)"/>
        <path d="M 340 95 L 386 95 L 386 75" fill="none" stroke="#334155" stroke-width="1.5" marker-end="url(#arr-m)"/>
      </svg>`;
  }
  return '';
}

// ==================== TAB 3: SHORT ANSWERS ====================
let selectedShortFilter = 'all';
let revealedShortIds = new Set();

function toggleShortAnswer(id) {
  revealedShortIds.has(id) ? revealedShortIds.delete(id) : revealedShortIds.add(id);
  renderShortEssays();
}
function toggleAllShortAnswers(showAll) {
  revealedShortIds = showAll ? new Set(SHORT_ESSAY_DATA.map(i => i.id)) : new Set();
  renderShortEssays();
}
function saveShortDraft(id, value) {
  appState.shortEssayDrafts[id] = value;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch (e) {}
}
function toggleShortMastered(id) {
  appState.shortEssayMastered = appState.shortEssayMastered.includes(id)
    ? appState.shortEssayMastered.filter(x => x !== id)
    : [...appState.shortEssayMastered, id];
  saveState();
  renderShortEssays();
}
function clearShortEssayDrafts() {
  if (confirm('Xóa toàn bộ nội dung bạn đã gõ trong các ô textbox Trả lời ngắn?')) {
    appState.shortEssayDrafts = {};
    saveState();
    renderShortEssays();
  }
}

function renderShortEssays() {
  const pillsContainer = document.getElementById('short-essay-pills');
  const topics = [
    { key: 'all', label: `Tất cả (${SHORT_ESSAY_DATA.length})` },
    { key: 'crypto', label: 'Mật mã & Hash' },
    { key: 'acl', label: 'ACL & Wildcard' },
    { key: 'key', label: 'Key & Chữ ký số' }
  ];
  pillsContainer.innerHTML = topics.map(t => `<button type="button" onclick="selectedShortFilter='${t.key}'; renderShortEssays();" class="px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${selectedShortFilter === t.key ? 'bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 shadow-sm' : 'bg-white dark:bg-stone-900 border border-cream-300 dark:border-stone-800 text-ink-900 dark:text-stone-200 hover:bg-cream-200/60'}">${t.label}</button>`).join('');

  const qInput = (document.getElementById('short-essay-search')?.value || '').trim().toLowerCase();
  const filtered = SHORT_ESSAY_DATA.filter(item => {
    const matchTopic = selectedShortFilter === 'all' || item.topic === selectedShortFilter;
    const matchSearch = !qInput || item.question.toLowerCase().includes(qInput) || item.answer.toLowerCase().includes(qInput) || item.numLabel.toLowerCase().includes(qInput) || (item.related || '').toLowerCase().includes(qInput);
    return matchTopic && matchSearch;
  });

  const list = document.getElementById('short-essay-list');
  if (filtered.length === 0) {
    list.innerHTML = `<div class="bg-white dark:bg-stone-900 rounded-2xl border border-cream-300 dark:border-stone-800 p-8 text-center text-sm text-ink-400">Không tìm thấy câu hỏi phù hợp.</div>`;
    return;
  }

  list.innerHTML = filtered.map(item => {
    const isOpen = revealedShortIds.has(item.id);
    const isMastered = appState.shortEssayMastered.includes(item.id);
    const draft = appState.shortEssayDrafts[item.id] || '';
    const variantsHtml = (item.variants || []).map((v, viIdx) => {
      const vVi = (item.variantsVi && item.variantsVi[viIdx]) ? `<div class="text-amber-900/85 dark:text-amber-200/85 mt-0.5"><span class="font-semibold">→ VI:</span> ${escapeHtml(item.variantsVi[viIdx])}</div>` : '';
      return `<li><div class="font-medium text-ink-800 dark:text-stone-100">${escapeHtml(v)}</div>${vVi}</li>`;
    }).join('');
    return `
      <article class="bg-white dark:bg-stone-900 rounded-[22px] border ${isMastered ? 'border-emerald-300/90 dark:border-emerald-800/80' : 'border-cream-300/90 dark:border-stone-800'} p-5 sm:p-6 shadow-sm space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 text-[11px] font-bold">${item.numLabel}</span>
            <span class="px-3 py-1 rounded-full bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 text-[11px] font-semibold">${item.topicName}</span>
          </div>
          <button type="button" onclick="toggleShortMastered(${item.id})" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${isMastered ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 hover:bg-cream-200'}"><i class="fa-${isMastered ? 'solid fa-circle-check text-emerald-700' : 'regular fa-circle'}"></i><span>${isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span></button>
        </div>
        <h3 class="font-bold text-sm sm:text-base text-ink-900 dark:text-cream-50 leading-relaxed">${escapeHtml(item.question)}</h3>
        ${item.questionVi ? `
          <details class="rounded-xl border border-cream-300/80 dark:border-stone-700 bg-cream-50/70 dark:bg-stone-800/40 px-3.5 py-2 group">
            <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold text-ink-600 dark:text-stone-300 select-none">
              <span><i class="fa-solid fa-language text-amber-600 mr-1.5"></i>Bản dịch tiếng Việt</span>
              <i class="fa-solid fa-chevron-down text-[10px] transition-transform duration-200 group-open:rotate-180"></i>
            </summary>
            <div class="mt-2 pt-2 border-t border-cream-200 dark:border-stone-700/80 text-xs sm:text-sm text-ink-700 dark:text-stone-300 leading-relaxed space-y-1.5">
              <div class="font-semibold text-ink-900 dark:text-cream-50">${escapeHtml(item.questionVi)}</div>
              ${isOpen && item.answerVi ? `<div class="text-xs text-emerald-800 dark:text-emerald-300"><strong>Đáp án (VI):</strong> ${escapeHtml(item.answerVi)}</div>` : ''}
            </div>
          </details>` : ''}
        <textarea oninput="saveShortDraft(${item.id}, this.value)" placeholder="Nhập câu trả lời của bạn vào đây... (Gợi ý: ${escapeHtml(item.hint)})" class="draft-textarea rounded-2xl border border-cream-300 dark:border-stone-700 bg-cream-50/70 dark:bg-stone-800/60 text-ink-900 dark:text-cream-50 px-4 py-3 text-sm leading-relaxed">${escapeHtml(draft)}</textarea>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="toggleShortAnswer(${item.id})" class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${isOpen ? 'bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200 border border-amber-300 dark:border-amber-700' : 'bg-ink-900 hover:bg-ink-800 dark:bg-cream-100 dark:text-ink-900 text-cream-50'}"><i class="fa-regular ${isOpen ? 'fa-eye-slash' : 'fa-eye'}"></i><span>${isOpen ? 'Ẩn đáp án & mở rộng' : 'Xem đáp án & biến thể thi'}</span></button>
        </div>
        ${isOpen ? `
          <div class="space-y-2.5">
            <div class="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/70 text-sm space-y-2">
              <div>
                <span class="font-bold text-emerald-900 dark:text-emerald-300"><i class="fa-solid fa-check-double mr-1"></i>Đáp án chuẩn (EN):</span>
                <span class="font-semibold text-ink-900 dark:text-cream-50">${escapeHtml(item.answer)}</span>
              </div>
              ${item.answerVi ? `
              <div class="pt-2 border-t border-emerald-200/70 dark:border-emerald-800/70 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                <span class="font-bold"><i class="fa-solid fa-language mr-1"></i>Dịch tiếng Việt:</span>
                <span>${escapeHtml(item.answerVi)}</span>
              </div>` : ''}
            </div>
            ${item.related ? `
            <div class="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60 text-xs sm:text-sm space-y-2">
              <div class="font-bold text-amber-900 dark:text-amber-300"><i class="fa-solid fa-brain mr-1"></i>Kiến thức liên quan &amp; Biến thể có thể ra thi (Song ngữ Anh – Việt):</div>
              <p class="text-ink-700 dark:text-stone-300 leading-relaxed">${escapeHtml(item.related)}</p>
              ${variantsHtml ? `<ul class="list-disc pl-5 text-ink-600 dark:text-stone-300 space-y-1.5 text-xs">${variantsHtml}</ul>` : ''}
            </div>` : ''}
          </div>` : ''}
      </article>`;
  }).join('');
}

function renderSolutionVisual(id) {
  if (id === 'playfair') {
    const grid = [
      ['D', 'U', 'Y', 'T', 'A'],
      ['N', 'B', 'C', 'E', 'F'],
      ['G', 'H', 'I/J', 'K', 'L'],
      ['M', 'O', 'P', 'Q', 'R'],
      ['S', 'V', 'W', 'X', 'Z']
    ];
    const keySet = new Set(['D', 'U', 'Y', 'T', 'A', 'N']);
    const matrixRows = grid.map((row, r) => `
      <tr>
        <th class="text-[10px] font-mono text-ink-400 dark:text-stone-400 px-2 py-1">H${r}</th>
        ${row.map(cell => {
          const isKey = keySet.has(cell);
          const isIJ = cell === 'I/J';
          const cls = isKey
            ? 'bg-ink-900 text-amber-300 dark:bg-amber-400 dark:text-ink-900 font-extrabold'
            : (isIJ ? 'bg-emerald-700 text-white font-bold' : 'bg-white dark:bg-stone-900 text-ink-900 dark:text-stone-100 font-semibold');
          return `<td class="border border-emerald-300/70 dark:border-stone-700 text-center font-mono text-xs px-2.5 py-1.5 ${cls}">${cell}</td>`;
        }).join('')}
      </tr>`).join('');

    const pairs = [
      ['DU', 'H0,C0 & H0,C1', 'Cùng hàng → dịch phải', 'UY'],
      ['YT', 'H0,C2 & H0,C3', 'Cùng hàng → dịch phải', 'TA'],
      ['AN', 'H0,C4 & H1,C0', 'Hình chữ nhật', 'DF'],
      ['UN', 'H0,C1 & H1,C0', 'Hình chữ nhật', 'DB'],
      ['IV', 'H2,C2 & H4,C1', 'Hình chữ nhật', 'HW'],
      ['ER', 'H1,C3 & H3,C4', 'Hình chữ nhật', 'FQ'],
      ['SI', 'H4,C0 & H2,C2', 'Hình chữ nhật', 'WG'],
      ['TY', 'H0,C3 & H0,C2', 'Cùng hàng → dịch phải', 'AT']
    ];
    const pairRows = pairs.map(([p, coord, rule, out]) => `
      <tr class="border-b border-emerald-200/60 dark:border-stone-700/70">
        <td class="px-2.5 py-1 font-mono font-bold text-ink-900 dark:text-amber-300">${p}</td>
        <td class="px-2.5 py-1 font-mono text-[11px] text-ink-600 dark:text-stone-300">${coord}</td>
        <td class="px-2.5 py-1 text-[11px] text-ink-600 dark:text-stone-300">${rule}</td>
        <td class="px-2.5 py-1 font-mono font-bold text-emerald-800 dark:text-emerald-300">${out}</td>
      </tr>`).join('');

    return `
      <div class="mt-3 pt-3 border-t border-emerald-200/80 dark:border-emerald-900/70 grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4 items-start">
        <div>
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1.5">Ma trận khóa 5×5 (DUYTAN)</div>
          <table class="border-collapse rounded-lg overflow-hidden shadow-sm">
            <thead>
              <tr>
                <th></th>
                <th class="text-[10px] font-mono text-ink-400 dark:text-stone-400 pb-1">C0</th>
                <th class="text-[10px] font-mono text-ink-400 dark:text-stone-400 pb-1">C1</th>
                <th class="text-[10px] font-mono text-ink-400 dark:text-stone-400 pb-1">C2</th>
                <th class="text-[10px] font-mono text-ink-400 dark:text-stone-400 pb-1">C3</th>
                <th class="text-[10px] font-mono text-ink-400 dark:text-stone-400 pb-1">C4</th>
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
        <div class="overflow-x-auto">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1.5">Bảng ánh xạ từng cặp ký tự</div>
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-emerald-300 dark:border-emerald-800 text-[10px] uppercase text-emerald-900 dark:text-emerald-300">
                <th class="px-2.5 py-1">Cặp rõ</th>
                <th class="px-2.5 py-1">Tọa độ</th>
                <th class="px-2.5 py-1">Quy tắc</th>
                <th class="px-2.5 py-1">Cặp mã</th>
              </tr>
            </thead>
            <tbody>${pairRows}</tbody>
          </table>
        </div>
      </div>`;
  }

  if (id === 'caesar') {
    const plain = 'DUYTANUNIVERSITY';
    const cells = plain.split('').map(ch => {
      const p = ch.charCodeAt(0) - 65;
      const c = (p + 7) % 26;
      return { ch, p, c, out: String.fromCharCode(65 + c) };
    });
    return `
      <div class="mt-3 pt-3 border-t border-emerald-200/80 dark:border-emerald-900/70 overflow-x-auto">
        <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1.5">Bảng dịch chuyển từng ký tự (k = 7, mod 26)</div>
        <table class="border-collapse text-center font-mono text-[11px] min-w-[540px] w-full">
          <tbody>
            <tr class="bg-ink-900 text-amber-300">
              <th class="px-2 py-1 text-left font-sans text-[10px] border border-stone-700">Bản rõ</th>
              ${cells.map(x => `<td class="px-1.5 py-1 border border-stone-700 font-bold">${x.ch}</td>`).join('')}
            </tr>
            <tr class="bg-white dark:bg-stone-900 text-ink-600 dark:text-stone-300">
              <th class="px-2 py-1 text-left font-sans text-[10px] border border-emerald-200 dark:border-stone-700">Chỉ số p</th>
              ${cells.map(x => `<td class="px-1.5 py-1 border border-emerald-200 dark:border-stone-700">${x.p}</td>`).join('')}
            </tr>
            <tr class="bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200">
              <th class="px-2 py-1 text-left font-sans text-[10px] border border-emerald-200 dark:border-stone-700">(p+7)%26</th>
              ${cells.map(x => `<td class="px-1.5 py-1 border border-emerald-200 dark:border-stone-700">${x.c}</td>`).join('')}
            </tr>
            <tr class="bg-emerald-700 text-white font-bold">
              <th class="px-2 py-1 text-left font-sans text-[10px] border border-emerald-800">Bản mã C</th>
              ${cells.map(x => `<td class="px-1.5 py-1 border border-emerald-800">${x.out}</td>`).join('')}
            </tr>
          </tbody>
        </table>
      </div>`;
  }

  if (id === 'rsa') {
    return `
      <div class="mt-3 pt-3 border-t border-emerald-200/80 dark:border-emerald-900/70 overflow-x-auto">
        <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1.5">Bảng tính nhanh RSA (p=3, q=17, M=14)</div>
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-emerald-300 dark:border-emerald-800 text-[10px] uppercase text-emerald-900 dark:text-emerald-300">
              <th class="px-2.5 py-1.5">Bước</th>
              <th class="px-2.5 py-1.5">Công thức</th>
              <th class="px-2.5 py-1.5">Kết quả</th>
            </tr>
          </thead>
          <tbody class="font-mono text-[11px]">
            <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1.5 font-sans font-semibold">1. Tính n</td><td class="px-2.5 py-1.5">p × q = 3 × 17</td><td class="px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-300">n = 51</td></tr>
            <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1.5 font-sans font-semibold">2. Tính φ(n)</td><td class="px-2.5 py-1.5">(p−1)(q−1) = 2 × 16</td><td class="px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-300">φ(n) = 32</td></tr>
            <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1.5 font-sans font-semibold">3. Chọn e, tìm d</td><td class="px-2.5 py-1.5">gcd(3,32)=1; 3×11 = 33 ≡ 1 (mod 32)</td><td class="px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-300">e = 3, d = 11</td></tr>
            <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1.5 font-sans font-semibold">4. Mã hóa C</td><td class="px-2.5 py-1.5">14³ mod 51 = (196 mod 51)×14 mod 51 = 43×14 mod 51</td><td class="px-2.5 py-1.5 font-bold text-amber-800 dark:text-amber-300">C = 41</td></tr>
            <tr><td class="px-2.5 py-1.5 font-sans font-semibold">5. Giải mã M</td><td class="px-2.5 py-1.5">41¹¹ mod 51 ≡ (−10)¹¹ ≡ 16×(−2)×(−10) = 320 mod 51</td><td class="px-2.5 py-1.5 font-bold text-emerald-800 dark:text-emerald-300">M = 14 ✓</td></tr>
          </tbody>
        </table>
      </div>`;
  }

  if (id === 'model') {
    return `
      <div class="mt-3 pt-3 border-t border-emerald-200/80 dark:border-emerald-900/70 space-y-2.5">
        <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">Tóm tắt 5 thành phần (P, C, K, E, D)</div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-emerald-300 dark:border-emerald-800 text-[10px] uppercase text-emerald-900 dark:text-emerald-300">
                <th class="px-2.5 py-1">Ký hiệu</th>
                <th class="px-2.5 py-1">Tên tiếng Anh</th>
                <th class="px-2.5 py-1">Ý nghĩa</th>
              </tr>
            </thead>
            <tbody class="text-[11px]">
              <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1 font-mono font-bold">P</td><td class="px-2.5 py-1">Plaintext Space</td><td class="px-2.5 py-1">Tập hữu hạn các thông điệp bản rõ đầu vào.</td></tr>
              <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1 font-mono font-bold">C</td><td class="px-2.5 py-1">Ciphertext Space</td><td class="px-2.5 py-1">Tập hữu hạn các bản mã đầu ra sau mã hóa.</td></tr>
              <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1 font-mono font-bold">K</td><td class="px-2.5 py-1">Key Space</td><td class="px-2.5 py-1">Tập hữu hạn các khóa điều khiển E và D.</td></tr>
              <tr class="border-b border-emerald-200/60 dark:border-stone-700/70"><td class="px-2.5 py-1 font-mono font-bold">E</td><td class="px-2.5 py-1">Encryption Family</td><td class="px-2.5 py-1">Họ hàm mã hóa Ek: P → C.</td></tr>
              <tr><td class="px-2.5 py-1 font-mono font-bold">D</td><td class="px-2.5 py-1">Decryption Family</td><td class="px-2.5 py-1">Họ hàm giải mã Dk': C → P sao cho Dk'(Ek(x)) = x.</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
  }
  return '';
}

// ==================== TAB 4: ESSAY GUIDES ====================
let selectedEssayFilter = 'all';
let revealedEssayPracticeIds = new Set();

function toggleEssayMastered(id) {
  appState.essayMastered = appState.essayMastered.includes(id)
    ? appState.essayMastered.filter(x => x !== id)
    : [...appState.essayMastered, id];
  saveState();
  renderEssayGuides();
}
function toggleEssayPractice(id) {
  revealedEssayPracticeIds.has(id) ? revealedEssayPracticeIds.delete(id) : revealedEssayPracticeIds.add(id);
  renderEssayGuides();
}
function saveEssayPracticeDraft(id, value) {
  appState.essayPracticeDrafts[id] = value;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch (e) {}
}

function renderEssayGuides() {
  const pillsContainer = document.getElementById('essay-pills');
  let pillsHtml = `<button type="button" onclick="selectedEssayFilter='all'; renderEssayGuides();" class="px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${selectedEssayFilter === 'all' ? 'bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 shadow-sm' : 'bg-white dark:bg-stone-900 border border-cream-300 dark:border-stone-800 text-ink-900 dark:text-stone-200 hover:bg-cream-200/60'}">Tất cả (${ESSAY_GUIDES_DATA.length} dạng)</button>`;
  ESSAY_GUIDES_DATA.forEach(item => {
    const ok = appState.essayMastered.includes(item.id);
    pillsHtml += `<button type="button" onclick="selectedEssayFilter='${item.id}'; renderEssayGuides();" class="px-4 py-2 rounded-full text-xs font-bold shrink-0 transition inline-flex items-center gap-1.5 ${selectedEssayFilter === item.id ? 'bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 shadow-sm' : 'bg-white dark:bg-stone-900 border border-cream-300 dark:border-stone-800 text-ink-900 dark:text-stone-200 hover:bg-cream-200/60'}">${ok ? '<i class="fa-solid fa-circle-check text-emerald-500"></i>' : ''}<span>${item.shortTitle}</span></button>`;
  });
  pillsContainer.innerHTML = pillsHtml;

  const filtered = selectedEssayFilter === 'all' ? ESSAY_GUIDES_DATA : ESSAY_GUIDES_DATA.filter(e => e.id === selectedEssayFilter);
  document.getElementById('essay-guides-list').innerHTML = filtered.map(item => {
    const isMastered = appState.essayMastered.includes(item.id);
    const isPracOpen = revealedEssayPracticeIds.has(item.id);
    const draft = appState.essayPracticeDrafts[item.id] || '';
    return `
      <article class="bg-white dark:bg-stone-900 rounded-[26px] border border-cream-300/90 dark:border-stone-800 p-6 sm:p-8 shadow-sm space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-cream-200 dark:border-stone-800">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-300">${item.num}</span>
            <h3 class="font-editorial font-bold text-2xl sm:text-3xl text-ink-900 dark:text-cream-50 mt-0.5">${item.title}</h3>
          </div>
          <button type="button" onclick="toggleEssayMastered('${item.id}')" class="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${isMastered ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800' : 'bg-cream-100 dark:bg-stone-800 text-ink-900 dark:text-stone-200 hover:bg-cream-200'}"><i class="fa-${isMastered ? 'solid fa-circle-check text-emerald-700' : 'regular fa-circle'}"></i><span>${isMastered ? 'Đã nắm dạng này' : 'Đánh dấu đã nắm'}</span></button>
        </div>

        <div class="space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wider text-ink-400">Công thức cốt lõi</div>
          <div class="flex flex-wrap gap-2">${item.formulas.map(f => `<span class="formula-pill bg-[#FBF3D5] dark:bg-amber-900/40 border border-amber-300/80 dark:border-amber-700/60 text-amber-950 dark:text-amber-200"><i class="fa-solid fa-square-root-variable text-[10px] opacity-75"></i> ${f}</span>`).join('')}</div>
        </div>

        <div class="space-y-1.5">${getEssaySvg(item.diagramKey)}<div class="text-[11px] italic text-ink-400 dark:text-stone-400">${item.diagramCaption}</div></div>

        <div class="space-y-2.5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-ink-400">Note cần nhớ &amp; Các bước làm gọn</div>
          <ul class="space-y-2">${item.steps.map((s, i) => `<li class="flex items-start gap-2.5 text-sm text-ink-600 dark:text-stone-300 leading-relaxed"><span class="w-5 h-5 rounded-full bg-ink-900 dark:bg-amber-400 text-cream-50 dark:text-ink-900 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span><span>${escapeHtml(s)}</span></li>`).join('')}</ul>
        </div>

        <div class="px-4 py-2.5 rounded-xl bg-amber-50/70 dark:bg-stone-800/70 border border-amber-200/70 dark:border-stone-700 text-xs text-ink-600 dark:text-stone-300"><strong class="text-amber-900 dark:text-amber-300"><i class="fa-solid fa-lightbulb mr-1"></i>Mẹo kiểm tra:</strong> ${escapeHtml(item.tip)}</div>

        ${(item.theoryQA && item.theoryQA.length) ? `
        <details class="rounded-2xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/55 dark:bg-amber-950/20 p-4 group" open>
          <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
            <span><i class="fa-solid fa-book-open mr-1.5"></i>Câu hỏi Lý thuyết &amp; Bài tập theo đề cương (Song ngữ Anh – Việt)</span>
            <i class="fa-solid fa-chevron-down text-[10px] group-open:rotate-180 transition"></i>
          </summary>
          <div class="mt-3 pt-3 border-t border-amber-200/80 dark:border-amber-800/60 space-y-3">
            ${item.theoryQA.map(tq => `
              <div class="p-3.5 rounded-xl bg-white/90 dark:bg-stone-900/90 border border-amber-200/70 dark:border-stone-700 space-y-2 text-xs sm:text-sm">
                <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-ink-900 dark:bg-amber-400 text-cream-50 dark:text-ink-900 text-[10px] font-bold">${escapeHtml(tq.label)}</div>
                <div class="font-bold text-ink-900 dark:text-cream-50 leading-relaxed">${escapeHtml(tq.qEn)}</div>
                <div class="text-xs italic text-ink-500 dark:text-stone-400 leading-relaxed">→ ${escapeHtml(tq.qVi)}</div>
                <div class="pt-2 border-t border-cream-200 dark:border-stone-800 space-y-1.5">
                  <div class="text-ink-800 dark:text-stone-200 leading-relaxed"><strong class="text-emerald-800 dark:text-emerald-400">EN:</strong> ${escapeHtml(tq.aEn)}</div>
                  <div class="text-emerald-900 dark:text-emerald-300 leading-relaxed"><strong>VI:</strong> ${escapeHtml(tq.aVi)}</div>
                </div>
              </div>`).join('')}
          </div>
        </details>` : ''}

        <details class="prediction-box rounded-2xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/25 p-4 group" open>
          <summary class="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-sky-300">
            <span><i class="fa-solid fa-wand-magic-sparkles mr-1.5"></i>Kiến thức liên quan &amp; Dự đoán biến thể đề thi (Song ngữ Anh – Việt)</span>
            <i class="fa-solid fa-chevron-down text-[10px] group-open:rotate-180 transition"></i>
          </summary>
          <div class="mt-3 pt-3 border-t border-sky-200/70 dark:border-sky-900/50 space-y-3 text-xs sm:text-sm">
            <div>
              <div class="font-bold text-ink-900 dark:text-cream-50 mb-1">Kiến thức mở rộng cần nắm:</div>
              <ul class="list-disc pl-5 text-ink-700 dark:text-stone-300 space-y-1">${(item.relatedKnowledge || []).map(k => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
            </div>
            <div>
              <div class="font-bold text-sky-900 dark:text-sky-300 mb-1.5">Dự đoán biến thể đề thi (EN – VI):</div>
              <ul class="list-disc pl-5 text-ink-700 dark:text-stone-300 space-y-2 text-xs sm:text-sm">
                ${(item.examPredictionsBilingual && item.examPredictionsBilingual.length)
                  ? item.examPredictionsBilingual.map(p => `<li><div class="font-semibold text-ink-900 dark:text-cream-50">${escapeHtml(p.en)}</div><div class="text-sky-900/85 dark:text-sky-200/90 mt-0.5">→ ${escapeHtml(p.vi)}</div></li>`).join('')
                  : (item.examPredictions || []).map(p => `<li>${escapeHtml(p)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </details>

        <div class="p-4 sm:p-5 rounded-2xl bg-cream-50 dark:bg-stone-800/50 border border-cream-300/80 dark:border-stone-700 space-y-3">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300"><i class="fa-solid fa-pen-ruler"></i><span>Đề gốc &amp; Lời giải chi tiết (${item.num})</span></div>
          <p class="text-xs sm:text-sm text-ink-900 dark:text-cream-50 font-medium leading-relaxed whitespace-pre-line">${escapeHtml(item.practice.prompt)}</p>
          <textarea oninput="saveEssayPracticeDraft('${item.id}', this.value)" placeholder="Nháp các bước tính và kết quả cuối cùng của bạn tại đây..." class="draft-textarea rounded-xl border border-cream-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-ink-900 dark:text-cream-50 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed">${escapeHtml(draft)}</textarea>
          <button type="button" onclick="toggleEssayPractice('${item.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${isPracOpen ? 'bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200 border border-amber-300' : 'bg-ink-900 hover:bg-ink-800 dark:bg-cream-100 dark:text-ink-900 text-cream-50'}"><i class="fa-regular ${isPracOpen ? 'fa-eye-slash' : 'fa-eye'}"></i><span>${isPracOpen ? 'Ẩn lời giải chi tiết' : 'Xem lời giải chi tiết & đối chiếu'}</span></button>
          ${isPracOpen ? `<div class="p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs sm:text-sm space-y-1.5"><div class="font-bold text-emerald-900 dark:text-emerald-300"><i class="fa-solid fa-check mr-1"></i>Đáp số: ${escapeHtml(item.practice.answer)}</div><ul class="list-disc pl-5 text-ink-600 dark:text-stone-300 space-y-1">${item.practice.steps.map(st => `<li>${escapeHtml(st)}</li>`).join('')}</ul>${renderSolutionVisual(item.id)}</div>` : ''}
        </div>
      </article>`;
  }).join('');

  const solContainer = document.getElementById('all-essay-solutions-list');
  if (solContainer) {
    solContainer.innerHTML = ALL_ESSAY_SOLUTIONS.map(sol => `<div class="p-3.5 rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 text-xs space-y-1"><div class="font-bold text-ink-900 dark:text-amber-200">${escapeHtml(sol.title)}</div><div class="text-ink-600 dark:text-stone-300 leading-relaxed font-mono text-[11px]">${escapeHtml(sol.result)}</div></div>`).join('');
  }
}

// ==================== DASHBOARD & STATS ====================
function updateDashboardAndStats() {
  document.getElementById('dash-sessions') && (document.getElementById('dash-sessions').textContent = appState.sessions.length);
  document.getElementById('dash-wrong') && (document.getElementById('dash-wrong').textContent = appState.wrongQuestionIds.length);
  const wrongOpt = document.querySelector('#quiz-topic option[value="wrong"]');
  if (wrongOpt) {
    wrongOpt.textContent = `Ôn lại các câu từng làm sai (${appState.wrongQuestionIds.length} câu)`;
  }

  const seCount = `${appState.shortEssayMastered.length}/${SHORT_ESSAY_DATA.length}`;
  document.getElementById('dash-short-essay') && (document.getElementById('dash-short-essay').textContent = seCount);
  document.getElementById('short-essay-progress-pill') && (document.getElementById('short-essay-progress-pill').textContent = `Đã thuộc ${seCount}`);

  const eCount = `${appState.essayMastered.length}/${ESSAY_GUIDES_DATA.length}`;
  document.getElementById('dash-essay') && (document.getElementById('dash-essay').textContent = eCount);
  document.getElementById('essay-progress-pill') && (document.getElementById('essay-progress-pill').textContent = `Đã nắm ${eCount} dạng`);

  const barsContainer = document.getElementById('topic-mastery-bars');
  if (barsContainer) {
    barsContainer.innerHTML = Object.keys(appState.topicStats).map(k => {
      const st = appState.topicStats[k];
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      return `<div><div class="flex justify-between text-xs font-bold mb-1.5"><span class="text-ink-900 dark:text-stone-200">${st.name}</span><span class="text-ink-400 dark:text-stone-400 tabular-nums">${st.correct}/${st.total} câu (${pct}%)</span></div><div class="w-full h-2.5 bg-cream-200 dark:bg-stone-800 rounded-full overflow-hidden"><div class="h-full bg-ink-900 dark:bg-amber-400 rounded-full transition-all duration-500" style="width: ${pct}%"></div></div></div>`;
    }).join('');
  }

  const histContainer = document.getElementById('session-history-container');
  if (histContainer) {
    if (appState.sessions.length === 0) {
      histContainer.innerHTML = `<p class="text-sm text-ink-400 py-6 text-center">Chưa có phiên làm bài nào. Hãy bắt đầu luyện Trắc nghiệm!</p>`;
    } else {
      const rows = appState.sessions.slice(0, 20).map(s => `<tr class="border-b border-cream-200 dark:border-stone-800 text-xs sm:text-sm"><td class="py-3.5 pr-3 text-ink-400 dark:text-stone-400 whitespace-nowrap tabular-nums">${s.date}</td><td class="py-3.5 pr-3 font-bold text-ink-900 dark:text-cream-50 whitespace-nowrap">${s.mode}</td><td class="py-3.5 pr-3 text-ink-600 dark:text-stone-300">${s.topic}</td><td class="py-3.5 pr-3 font-bold text-emerald-800 dark:text-amber-300 whitespace-nowrap tabular-nums">${s.correct}/${s.total} (${Math.round((s.correct / s.total) * 100)}%)</td><td class="py-3.5 text-ink-400 dark:text-stone-400 font-mono whitespace-nowrap tabular-nums">${s.duration}</td></tr>`).join('');
      histContainer.innerHTML = `<table class="w-full text-left border-collapse"><thead><tr class="border-b border-cream-300 dark:border-stone-800 text-[11px] text-ink-400 uppercase tracking-wider"><th class="py-2.5 pr-3">Thời gian</th><th class="py-2.5 pr-3">Hình thức</th><th class="py-2.5 pr-3">Chủ đề</th><th class="py-2.5 pr-3">Kết quả</th><th class="py-2.5">Thời lượng</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
  }
}

function clearAllStats() {
  if (confirm('Xóa toàn bộ lịch sử làm bài và thống kê trên trình duyệt này?')) {
    appState.sessions = [];
    appState.wrongQuestionIds = [];
    appState.bookmarkedIds = [];
    appState.shortEssayMastered = [];
    appState.shortEssayDrafts = {};
    appState.essayMastered = [];
    appState.essayPracticeDrafts = {};
    Object.keys(appState.topicStats).forEach(k => { appState.topicStats[k].correct = 0; appState.topicStats[k].total = 0; });
    saveState();
    renderShortEssays();
    renderEssayGuides();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  loadState();
  switchTab('dashboard');
  renderShortEssays();
  renderEssayGuides();
});
