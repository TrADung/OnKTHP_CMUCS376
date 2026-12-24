// =========================================================================
// STATE MANAGEMENT & APPLICATION LOGIC (CMU-CS 376 – Network Security & Cryptography)
// =========================================================================

const STORAGE_KEY = 'cmucs376_netsec_study_v1';
let appState = {
  sessions: [],
  wrongQuestionIds: [],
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
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      appState = {
        ...appState,
        ...parsed,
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
  selectQuizCount(topicCode === 'vpn' ? 21 : (topicCode === 'cisco' ? 31 : 46));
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
let currentQuiz = { questions: [], userAnswers: [], currentIndex: 0, startTime: null, timerInterval: null, elapsedSeconds: 0, topic: 'all' };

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

function startQuizSession() {
  const topic = document.getElementById('quiz-topic').value;
  let pool = [];
  if (topic === 'all') pool = [...QUIZ_BANK];
  else if (topic === 'wrong') {
    pool = QUIZ_BANK.filter(q => appState.wrongQuestionIds.includes(q.id));
    if (pool.length === 0) { alert('Tuyệt vời! Bạn hiện không có câu làm sai nào trong danh sách cần ôn.'); return; }
  } else {
    pool = QUIZ_BANK.filter(q => q.topic === topic);
  }

  const shuffledPool = shuffleArray(pool).slice(0, selectedQuizCount).map(q => {
    const indexedOptions = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
    const shuffledOpts = shuffleArray(indexedOptions);
    return { ...q, shuffledOptions: shuffledOpts, correctIndex: shuffledOpts.findIndex(o => o.isCorrect) };
  });

  currentQuiz = { questions: shuffledPool, userAnswers: new Array(shuffledPool.length).fill(null), currentIndex: 0, startTime: Date.now(), elapsedSeconds: 0, topic };
  document.getElementById('quiz-setup').classList.add('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-active').classList.remove('hidden');
  startTimer();
  renderQuizQuestion();
}

function startTimer() {
  clearInterval(currentQuiz.timerInterval);
  currentQuiz.timerInterval = setInterval(() => {
    currentQuiz.elapsedSeconds = Math.floor((Date.now() - currentQuiz.startTime) / 1000);
    document.getElementById('quiz-timer').textContent = formatTime(currentQuiz.elapsedSeconds);
  }, 1000);
}

function formatTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function renderQuizQuestion() {
  const idx = currentQuiz.currentIndex;
  const total = currentQuiz.questions.length;
  const q = currentQuiz.questions[idx];
  const userChoice = currentQuiz.userAnswers[idx];

  document.getElementById('quiz-progress-text').textContent = `Câu ${idx + 1} / ${total}`;
  document.getElementById('quiz-progress-bar').style.width = `${((idx + 1) / total) * 100}%`;
  document.getElementById('quiz-q-tag').innerHTML = `<i class="fa-solid fa-tag text-amber-700 text-[10px]"></i><span>${q.topicName}</span>`;
  document.getElementById('quiz-q-text').textContent = `${idx + 1}. ${q.q}`;

  const optionsContainer = document.getElementById('quiz-options');
  optionsContainer.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  q.shuffledOptions.forEach((opt, optIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    let stateClass = 'border-cream-300 dark:border-stone-800 hover:border-ink-900 dark:hover:border-stone-600 bg-cream-50/70 dark:bg-stone-800/50 text-ink-900 dark:text-stone-100';
    let badgeClass = 'bg-white dark:bg-stone-800 border-cream-300 dark:border-stone-600 text-ink-900 dark:text-stone-200';
    let statusIcon = '';

    if (userChoice !== null) {
      if (selectedQuizMode === 'instant') {
        if (optIdx === q.correctIndex) {
          stateClass = 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-200 font-semibold';
          badgeClass = 'bg-emerald-700 border-emerald-700 text-white';
          statusIcon = '<i class="fa-solid fa-circle-check text-emerald-700 dark:text-emerald-400 ml-auto mt-1"></i>';
        } else if (optIdx === userChoice) {
          stateClass = 'border-red-600 bg-red-50 dark:bg-red-950/60 text-red-950 dark:text-red-200';
          badgeClass = 'bg-red-600 border-red-600 text-white';
          statusIcon = '<i class="fa-solid fa-circle-xmark text-red-600 dark:text-red-400 ml-auto mt-1"></i>';
        } else {
          stateClass = 'border-cream-200 dark:border-stone-800 opacity-55 text-ink-600 dark:text-stone-400';
        }
      } else if (optIdx === userChoice) {
        stateClass = 'border-ink-900 dark:border-cream-100 bg-cream-100 dark:bg-stone-800 font-semibold text-ink-900 dark:text-white';
        badgeClass = 'bg-ink-900 dark:bg-cream-100 border-ink-900 text-cream-50 dark:text-ink-900';
      }
    }

    btn.className = `w-full text-left p-4 rounded-2xl border transition flex items-start gap-3.5 text-sm leading-relaxed ${stateClass}`;
    btn.innerHTML = `<span class="w-7 h-7 rounded-full border flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${badgeClass}">${letters[optIdx] || optIdx + 1}</span><span class="flex-1">${opt.text}</span>${statusIcon}`;
    btn.onclick = () => handleSelectOption(optIdx);
    optionsContainer.appendChild(btn);
  });

  const expBox = document.getElementById('quiz-explanation');
  if (selectedQuizMode === 'instant' && userChoice !== null) {
    expBox.classList.remove('hidden');
    document.getElementById('quiz-explanation-text').textContent = q.explain;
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
  if (selectedQuizMode === 'instant' && currentQuiz.userAnswers[idx] !== null) return;
  currentQuiz.userAnswers[idx] = optIdx;
  renderQuizQuestion();
}

function prevQuestion() { if (currentQuiz.currentIndex > 0) { currentQuiz.currentIndex--; renderQuizQuestion(); } }
function nextQuestion() { if (currentQuiz.currentIndex < currentQuiz.questions.length - 1) { currentQuiz.currentIndex++; renderQuizQuestion(); } }

function renderQuizPalette() {
  const palette = document.getElementById('quiz-palette');
  palette.innerHTML = '';
  currentQuiz.questions.forEach((q, i) => {
    const ans = currentQuiz.userAnswers[i];
    let cls = 'bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 border border-cream-300 dark:border-stone-700';
    if (ans !== null) {
      cls = selectedQuizMode === 'instant'
        ? (ans === q.correctIndex ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-red-600 text-white border-red-600')
        : 'bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 border-ink-900';
    }
    if (i === currentQuiz.currentIndex) cls += ' ring-2 ring-offset-1 ring-amber-600 dark:ring-offset-stone-900';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `w-8 h-8 rounded-full text-xs font-bold tabular-nums transition ${cls}`;
    b.textContent = i + 1;
    b.onclick = () => { currentQuiz.currentIndex = i; renderQuizQuestion(); };
    palette.appendChild(b);
  });
}

function exitQuiz() {
  if (confirm('Bạn có chắc muốn thoát phiên làm bài hiện tại?')) {
    clearInterval(currentQuiz.timerInterval);
    resetQuizToSetup();
  }
}

function resetQuizToSetup() {
  document.getElementById('quiz-active').classList.add('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-setup').classList.remove('hidden');
}

function finishQuizSession() {
  clearInterval(currentQuiz.timerInterval);
  let correctCount = 0;
  const reviewList = document.getElementById('quiz-review-list');
  reviewList.innerHTML = '';

  currentQuiz.questions.forEach((q, i) => {
    const userAns = currentQuiz.userAnswers[i];
    const isRight = userAns === q.correctIndex;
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

    const userText = userAns !== null ? q.shuffledOptions[userAns].text : 'Chưa chọn đáp án';
    const correctText = q.shuffledOptions[q.correctIndex].text;
    const item = document.createElement('div');
    item.className = `p-5 rounded-2xl border bg-white dark:bg-stone-900 ${isRight ? 'border-emerald-200 dark:border-emerald-900/70' : 'border-red-200 dark:border-red-900/70'}`;
    item.innerHTML = `
      <div class="flex items-start justify-between gap-3 mb-2">
        <span class="font-bold text-sm text-ink-900 dark:text-cream-50 leading-snug">Câu ${i + 1}: ${q.q}</span>
        <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${isRight ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}"><i class="fa-solid ${isRight ? 'fa-check' : 'fa-xmark'}"></i><span>${isRight ? 'Đúng' : 'Sai'}</span></span>
      </div>
      <div class="text-xs space-y-1.5 text-ink-600 dark:text-stone-300">
        <div>• Bạn chọn: <strong class="${isRight ? 'text-emerald-800 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}">${userText}</strong></div>
        ${!isRight ? `<div>• Đáp án đúng: <strong class="text-emerald-800 dark:text-emerald-400">${correctText}</strong></div>` : ''}
        <div class="pt-1 text-ink-400 dark:text-stone-400">${q.explain}</div>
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
      <svg viewBox="0 0 560 112" class="w-full h-auto rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 p-2" role="img" aria-label="Ma trận Playfair DUYTAN">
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
      <svg viewBox="0 0 560 112" class="w-full h-auto rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 p-2" role="img" aria-label="Mô hình hệ mật đối xứng">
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
    const matchSearch = !qInput || item.question.toLowerCase().includes(qInput) || item.answer.toLowerCase().includes(qInput) || item.numLabel.toLowerCase().includes(qInput);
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
    return `
      <article class="bg-white dark:bg-stone-900 rounded-[22px] border ${isMastered ? 'border-emerald-300/90 dark:border-emerald-800/80' : 'border-cream-300/90 dark:border-stone-800'} p-5 sm:p-6 shadow-sm space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full bg-ink-900 dark:bg-cream-100 text-cream-50 dark:text-ink-900 text-[11px] font-bold">${item.numLabel}</span>
            <span class="px-3 py-1 rounded-full bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 text-[11px] font-semibold">${item.topicName}</span>
          </div>
          <button type="button" onclick="toggleShortMastered(${item.id})" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${isMastered ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-cream-100 dark:bg-stone-800 text-ink-600 dark:text-stone-300 hover:bg-cream-200'}"><i class="fa-${isMastered ? 'solid fa-circle-check text-emerald-700' : 'regular fa-circle'}"></i><span>${isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span></button>
        </div>
        <h3 class="font-bold text-sm sm:text-base text-ink-900 dark:text-cream-50 leading-relaxed">${item.question}</h3>
        <textarea oninput="saveShortDraft(${item.id}, this.value)" placeholder="Nhập câu trả lời của bạn vào đây... (Gợi ý: ${escapeHtml(item.hint)})" class="draft-textarea rounded-2xl border border-cream-300 dark:border-stone-700 bg-cream-50/70 dark:bg-stone-800/60 text-ink-900 dark:text-cream-50 px-4 py-3 text-sm leading-relaxed">${escapeHtml(draft)}</textarea>
        <button type="button" onclick="toggleShortAnswer(${item.id})" class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${isOpen ? 'bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200 border border-amber-300 dark:border-amber-700' : 'bg-ink-900 hover:bg-ink-800 dark:bg-cream-100 dark:text-ink-900 text-cream-50'}"><i class="fa-regular ${isOpen ? 'fa-eye-slash' : 'fa-eye'}"></i><span>${isOpen ? 'Ẩn đáp án & lời giải' : 'Xem đáp án & lời giải'}</span></button>
        ${isOpen ? `<div class="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/70 space-y-2 text-sm"><div><span class="font-bold text-emerald-900 dark:text-emerald-300"><i class="fa-solid fa-check-double mr-1"></i>Đáp án chuẩn:</span> <span class="font-semibold text-ink-900 dark:text-cream-50">${item.answer}</span></div></div>` : ''}
      </article>`;
  }).join('');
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
          <ul class="space-y-2">${item.steps.map((s, i) => `<li class="flex items-start gap-2.5 text-sm text-ink-600 dark:text-stone-300 leading-relaxed"><span class="w-5 h-5 rounded-full bg-ink-900 dark:bg-amber-400 text-cream-50 dark:text-ink-900 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span><span>${s}</span></li>`).join('')}</ul>
        </div>

        <div class="px-4 py-2.5 rounded-xl bg-amber-50/70 dark:bg-stone-800/70 border border-amber-200/70 dark:border-stone-700 text-xs text-ink-600 dark:text-stone-300"><strong class="text-amber-900 dark:text-amber-300"><i class="fa-solid fa-lightbulb mr-1"></i>Mẹo kiểm tra:</strong> ${item.tip}</div>

        <div class="p-4 sm:p-5 rounded-2xl bg-cream-50 dark:bg-stone-800/50 border border-cream-300/80 dark:border-stone-700 space-y-3">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300"><i class="fa-solid fa-pen-ruler"></i><span>Bài giải ví dụ &amp; Làm thử (${item.num})</span></div>
          <p class="text-xs sm:text-sm text-ink-900 dark:text-cream-50 font-medium leading-relaxed">${item.practice.prompt}</p>
          <textarea oninput="saveEssayPracticeDraft('${item.id}', this.value)" placeholder="Nháp các bước tính và kết quả cuối cùng của bạn tại đây..." class="draft-textarea rounded-xl border border-cream-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-ink-900 dark:text-cream-50 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed">${escapeHtml(draft)}</textarea>
          <button type="button" onclick="toggleEssayPractice('${item.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${isPracOpen ? 'bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200 border border-amber-300' : 'bg-ink-900 hover:bg-ink-800 dark:bg-cream-100 dark:text-ink-900 text-cream-50'}"><i class="fa-regular ${isPracOpen ? 'fa-eye-slash' : 'fa-eye'}"></i><span>${isPracOpen ? 'Ẩn lời giải mẫu' : 'Xem lời giải & đối chiếu'}</span></button>
          ${isPracOpen ? `<div class="p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs sm:text-sm space-y-1.5"><div class="font-bold text-emerald-900 dark:text-emerald-300"><i class="fa-solid fa-check mr-1"></i>Đáp số: ${item.practice.answer}</div><ul class="list-disc pl-5 text-ink-600 dark:text-stone-300 space-y-1">${item.practice.steps.map(st => `<li>${st}</li>`).join('')}</ul></div>` : ''}
        </div>
      </article>`;
  }).join('');

  const solContainer = document.getElementById('all-essay-solutions-list');
  if (solContainer) {
    solContainer.innerHTML = ALL_ESSAY_SOLUTIONS.map(sol => `<div class="p-3.5 rounded-xl bg-cream-50 dark:bg-stone-800/60 border border-cream-200 dark:border-stone-700 text-xs space-y-1"><div class="font-bold text-ink-900 dark:text-amber-200">${sol.title}</div><div class="text-ink-600 dark:text-stone-300 leading-relaxed font-mono text-[11px]">${sol.result}</div></div>`).join('');
  }
}

// ==================== DASHBOARD & STATS ====================
function updateDashboardAndStats() {
  document.getElementById('dash-sessions') && (document.getElementById('dash-sessions').textContent = appState.sessions.length);
  document.getElementById('dash-wrong') && (document.getElementById('dash-wrong').textContent = appState.wrongQuestionIds.length);
  document.getElementById('wrong-count-opt') && (document.getElementById('wrong-count-opt').textContent = appState.wrongQuestionIds.length);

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
