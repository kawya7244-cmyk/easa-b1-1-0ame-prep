import { APP_CONFIG } from './config.js';
import { MODULES, BOOK_VAULT } from './syllabus.js';
import { store } from './store.js';
import { renderHangar2D, stopHangar2DLoops } from './hangar2d.js';
import { renderLab3D, stopLab3DLoop } from './lab3d.js';
import { renderOleo3D, stopOleo3DLoop } from './oleo3d.js';
import { renderGearSwing3D, stopGearSwing3DLoop } from './gearswing3d.js';
import { renderCalculators } from './calculators.js';
import { renderEssayPractice, stopEssayTimer } from './essays.js';

const TAB_TITLES = {
  home: '🏠 Dashboard',
  hangar2d: '🖼️ 2D Interactive Hangar',
  lab3d: '🧊 3D Model Lab',
  exam: '📝 Exam Simulator',
  calc: '🧮 Calculators & Units',
  vault: '📚 Book Vault & Sync'
};

let currentTab = 'home';
const navHistory = [];
let deferredPrompt = null;

// Exam session state
let lab3dSubtab = 'turbofan'; // 'turbofan' | 'oleo' | 'gearswing'
let cleanup3DMaximize = null;
let examSubtab = 'mcq'; // 'mcq' | 'essay'
let examSession = null;
let examTimerId = null;

// Utility: Toast & Confetti
function showToast(msg) {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function burstConfetti() {
  const layer = document.getElementById('confetti-layer');
  const emojis = ['✈️', '🔥', '✅', '🏆', '🛠️', '⭐'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.textContent = emojis[i % emojis.length];
    p.style.left = `${Math.random() * 92 + 4}%`;
    p.style.top = '-10px';
    p.style.animationDelay = `${Math.random() * 0.25}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1800);
  }
}

// Theme
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('theme-btn');
  btn.innerHTML = theme === 'dark' ? '☀️ <span>Light</span>' : '🌙 <span>Cockpit</span>';
  store.state.theme = theme;
  store.save();
}

// Top Gamification Stats
function refreshStatsBar() {
  const s = store.state;
  const acc = s.totalAnswered ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0;
  document.getElementById('stat-streak').textContent = s.streak;
  document.getElementById('stat-solved').textContent = s.totalAnswered;
  document.getElementById('stat-acc').textContent = `${acc}%`;
  document.getElementById('stat-rank').textContent = store.getRank();
}

// Navigation with Back History
function navigate(tab, pushHistory = true) {
  if (tab === currentTab && document.querySelector(`#view-${tab}`).innerHTML.trim() !== '') return;
  if (pushHistory && currentTab !== tab) navHistory.push(currentTab);

  stopHangar2DLoops();
  stopLab3DLoop();
  stopOleo3DLoop();
  stopGearSwing3DLoop();
  if (cleanup3DMaximize) { cleanup3DMaximize(); cleanup3DMaximize = null; }
  if (tab !== 'exam') stopEssayTimer();

  currentTab = tab;
  document.getElementById('page-title').textContent = TAB_TITLES[tab] || 'AME B1.1';
  document.getElementById('back-btn').disabled = navHistory.length === 0;

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.getElementById(`view-${tab}`).classList.add('active');

  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });

  if (tab === 'home') renderHome();
  else if (tab === 'hangar2d') renderHangar2D(document.getElementById('view-hangar2d'), startQuiz);
  else if (tab === 'lab3d') renderLab3DView();
  else if (tab === 'exam') renderExamView();
  else if (tab === 'calc') renderCalculators(document.getElementById('view-calc'));
  else if (tab === 'vault') renderVault();

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function openEssayPractice(essayId = null) {
  examSubtab = 'essay';
  navigate('exam');
  renderExamView(essayId);
}

function openLab3D(model = 'turbofan') {
  lab3dSubtab = model;
  navigate('lab3d');
  renderLab3DView();
}

function renderLab3DView() {
  const el = document.getElementById('view-lab3d');
  stopLab3DLoop();
  stopOleo3DLoop();
  stopGearSwing3DLoop();

  el.innerHTML = `
    <div class="subtabs" id="lab3d-subtabs">
      <button class="subtab-btn ${lab3dSubtab === 'turbofan' ? 'active' : ''}" data-l3sub="turbofan">🌀 M15 Turbofan Engine</button>
      <button class="subtab-btn ${lab3dSubtab === 'oleo' ? 'active' : ''}" data-l3sub="oleo">🛞 M11 Oleo Landing Gear</button>
      <button class="subtab-btn ${lab3dSubtab === 'gearswing' ? 'active' : ''}" data-l3sub="gearswing">🛫 M11 Gear Swing Test</button>
    </div>
    <div id="lab3d-stage"></div>
  `;

  el.querySelectorAll('[data-l3sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lab3dSubtab = btn.dataset.l3sub;
      renderLab3DView();
    });
  });

  if (cleanup3DMaximize) {
    cleanup3DMaximize();
    cleanup3DMaximize = null;
  }

  const stage = el.querySelector('#lab3d-stage');
  if (lab3dSubtab === 'oleo') {
    renderOleo3D(stage);
  } else if (lab3dSubtab === 'gearswing') {
    renderGearSwing3D(stage);
  } else {
    renderLab3D(stage);
  }

  cleanup3DMaximize = attach3DMaximize(stage);
}

// Universal Maximize / Fullscreen button injected into every 3D canvas viewport
function attach3DMaximize(rootEl) {
  const wraps = Array.from(rootEl.querySelectorAll('.canvas3d-wrap'));
  if (!wraps.length) return null;

  let activeWrap = null;
  let activeBtn = null;

  const triggerResizeBurst = () => {
    window.dispatchEvent(new Event('resize'));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 80);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
  };

  const exitMaximize = (skipNative = false) => {
    if (!activeWrap) return;
    const w = activeWrap;
    const b = activeBtn;
    activeWrap = null;
    activeBtn = null;
    w.classList.remove('is-maximized');
    document.body.classList.remove('no-scroll');
    if (b) {
      b.innerHTML = '⛶ <span>Maximize</span>';
      b.classList.remove('active');
    }
    if (!skipNative && document.fullscreenElement === w && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    triggerResizeBurst();
  };

  const enterMaximize = (wrap, btn) => {
    if (activeWrap && activeWrap !== wrap) exitMaximize();
    activeWrap = wrap;
    activeBtn = btn;
    wrap.classList.add('is-maximized');
    document.body.classList.add('no-scroll');
    btn.innerHTML = '✕ <span>Exit Fullscreen</span>';
    btn.classList.add('active');
    if (wrap.requestFullscreen) {
      wrap.requestFullscreen().catch(() => {});
    }
    triggerResizeBurst();
  };

  const onFsChange = () => {
    if (activeWrap && !document.fullscreenElement) {
      exitMaximize(true);
    } else if (activeWrap && document.fullscreenElement === activeWrap) {
      triggerResizeBurst();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && activeWrap) {
      exitMaximize();
    }
  };

  document.addEventListener('fullscreenchange', onFsChange);
  window.addEventListener('keydown', onKeyDown);

  wraps.forEach((wrap) => {
    if (wrap.querySelector('.canvas3d-max-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'canvas3d-max-btn';
    btn.innerHTML = '⛶ <span>Maximize</span>';
    btn.title = 'Maximize 3D view (Esc to exit)';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeWrap === wrap) exitMaximize();
      else enterMaximize(wrap, btn);
    });
    wrap.appendChild(btn);
  });

  return () => {
    exitMaximize();
    document.removeEventListener('fullscreenchange', onFsChange);
    window.removeEventListener('keydown', onKeyDown);
  };
}

// 1. HOME / DASHBOARD
function renderHome() {
  const el = document.getElementById('view-home');
  const s = store.state;
  const allQ = store.getAllQuestions();
  const acc = s.totalAnswered ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0;
  const weakCount = s.weakIds.length;

  el.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Question Bank</div><div class="kpi-val">${allQ.length} MCQs</div></div>
      <div class="kpi-card"><div class="kpi-label">Overall Accuracy</div><div class="kpi-val">${acc}%</div></div>
      <div class="kpi-card"><div class="kpi-label">Weak Questions</div><div class="kpi-val">${weakCount}</div></div>
      <div class="kpi-card"><div class="kpi-label">EASA Pass Mark</div><div class="kpi-val">75%</div></div>
    </div>

    <div class="emoji-dock">
      <button class="dock-tile" data-act="quick10"><span class="dock-ico">🎯</span><span><span class="dock-name">Quick 10-Q Drill</span><span class="dock-sub">Mixed B1.1 Practice</span></span></button>
      <button class="dock-tile" data-act="weak"><span class="dock-ico">⚡</span><span><span class="dock-name">Weak Areas (${weakCount})</span><span class="dock-sub">Fix missed questions</span></span></button>
      <button class="dock-tile" data-act="essay7"><span class="dock-ico">✍️</span><span><span class="dock-name">M07 Essay Trainer</span><span class="dock-sub">20m timer + EASA rubric</span></span></button>
      <button class="dock-tile" data-act="mockall"><span class="dock-ico">⏱️</span><span><span class="dock-name">Timed 20-Q Mock</span><span class="dock-sub">75s/Q exam simulation</span></span></button>
      <button class="dock-tile" data-act="oleo3d"><span class="dock-ico">🛞</span><span><span class="dock-name">3D Oleo Gear Lab</span><span class="dock-sub">Cutaway, Oil &amp; N₂ Spring</span></span></button>
      <button class="dock-tile" data-act="gearswing3d"><span class="dock-ico">🛫</span><span><span class="dock-name">3D Gear Swing Test</span><span class="dock-sub">Jacks &amp; Three Greens</span></span></button>
      <button class="dock-tile" data-act="turbo3d"><span class="dock-ico">🧊</span><span><span class="dock-name">3D Turbofan Lab</span><span class="dock-sub">Orbit &amp; Exploded view</span></span></button>
      <button class="dock-tile" data-go="hangar2d"><span class="dock-ico">🔥</span><span><span class="dock-name">2D Hangar &amp; Jet Lab</span><span class="dock-sub">Cutaway, Wind Tunnel</span></span></button>
      <button class="dock-tile" data-go="calc"><span class="dock-ico">🧮</span><span><span class="dock-name">Aviation Unit Converter</span><span class="dock-sub">ISA, Torque, Jet-A1</span></span></button>
      <button class="dock-tile" data-go="vault"><span class="dock-ico">📚</span><span><span class="dock-name">Book Vault &amp; Sync</span><span class="dock-sub">Custom MCQ + Backup</span></span></button>
    </div>

    <div class="card">
      <div class="card-title">
        <span>📋 All 13 EASA Part-66 B1.1 Modules</span>
        <span class="muted">${APP_CONFIG.syllabusStandard}</span>
      </div>
      <div class="module-grid">
        ${MODULES.map((m) => {
          const ms = s.modStats[m.id] || { answered: 0, correct: 0, bestMock: 0 };
          const pct = ms.answered ? Math.round((ms.correct / ms.answered) * 100) : 0;
          const essayTxt = m.essayCount ? ` + ${m.essayCount} Essays` : '';
          return `
            <div class="mod-card" style="border-left-color:${m.color}">
              <div class="mod-head">
                <div>
                  <span class="mod-code">${m.emoji} Module ${m.num}</span>
                  <div class="mod-name">${m.title}</div>
                </div>
                <span class="stat-pill">${pct}%</span>
              </div>
              <div class="mod-meta">Official Exam: ${m.mcqCount} MCQs (${m.durationMin} min)${essayTxt} · Best Mock: ${ms.bestMock || 0}%</div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="pill-row">
                <button class="btn btn-sm" data-note="${m.id}">📖 Notes</button>
                <button class="btn btn-sm btn-primary" data-prac="${m.id}">🎯 Practice</button>
                <button class="btn btn-sm btn-warn" data-mock="${m.id}">⏱️ Mock</button>
                ${m.essayCount ? `<button class="btn btn-sm" data-essay-mod="${m.id}">✍️ Essays</button>` : ''}
                ${m.id === 'M11' ? `<button class="btn btn-sm" data-oleo-mod="M11">🛞 3D Oleo</button><button class="btn btn-sm" data-swing-mod="M11">🛫 Gear Swing</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.go)));
  el.querySelector('[data-act="quick10"]').addEventListener('click', () => startQuiz('ALL', 'practice', 10));
  el.querySelector('[data-act="mockall"]').addEventListener('click', () => startQuiz('ALL', 'mock', 20));
  el.querySelector('[data-act="essay7"]').addEventListener('click', () => openEssayPractice());
  el.querySelector('[data-act="oleo3d"]').addEventListener('click', () => openLab3D('oleo'));
  el.querySelector('[data-act="gearswing3d"]').addEventListener('click', () => openLab3D('gearswing'));
  el.querySelector('[data-act="turbo3d"]').addEventListener('click', () => openLab3D('turbofan'));
  el.querySelector('[data-act="weak"]').addEventListener('click', () => {
    if (!store.state.weakIds.length) { showToast('No weak questions yet—take a quiz first!'); return; }
    startQuiz('WEAK', 'practice');
  });
  el.querySelectorAll('[data-note]').forEach((b) => b.addEventListener('click', () => openNotesModal(b.dataset.note)));
  el.querySelectorAll('[data-prac]').forEach((b) => b.addEventListener('click', () => startQuiz(b.dataset.prac, 'practice')));
  el.querySelectorAll('[data-mock]').forEach((b) => b.addEventListener('click', () => startQuiz(b.dataset.mock, 'mock')));
  el.querySelectorAll('[data-essay-mod]').forEach((b) => b.addEventListener('click', () => openEssayPractice()));
  el.querySelectorAll('[data-oleo-mod]').forEach((b) => b.addEventListener('click', () => openLab3D('oleo')));
  el.querySelectorAll('[data-swing-mod]').forEach((b) => b.addEventListener('click', () => openLab3D('gearswing')));
}

// Module Notes & Scratchpad Modal
function openNotesModal(modId) {
  const m = MODULES.find((x) => x.id === modId);
  if (!m) return;
  document.getElementById('notes-modal-title').textContent = `${m.emoji} Module ${m.num}: ${m.title}`;
  const savedNote = store.state.notes[modId] || '';
  document.getElementById('notes-modal-body').innerHTML = `
    <p>${m.summary}</p>
    <h4>High-Yield B1.1 Exam Points</h4>
    <ul>${m.keyPoints.map((pt) => `<li>${pt}</li>`).join('')}</ul>
    <label class="muted" style="display:block;margin:10px 0 5px;">Personal Study Scratchpad (saved locally)</label>
    <textarea id="mod-scratchpad" placeholder="Write formulas, mnemonics, or textbook page numbers...">${savedNote}</textarea>
    <div class="pill-row" style="margin-top:10px;">
      <button class="btn btn-primary" id="save-note-btn">💾 Save Note</button>
      <button class="btn" id="note-quiz-btn">🎯 Practice ${m.id}</button>
      ${m.essayCount ? `<button class="btn btn-warn" id="note-essay-btn">✍️ M07 Essays</button>` : ''}
    </div>
  `;
  document.getElementById('notes-modal').classList.remove('hidden');
  document.getElementById('save-note-btn').addEventListener('click', () => {
    store.saveNote(modId, document.getElementById('mod-scratchpad').value);
    showToast(`Saved ${m.id} study notes!`);
  });
  document.getElementById('note-quiz-btn').addEventListener('click', () => {
    document.getElementById('notes-modal').classList.add('hidden');
    startQuiz(modId, 'practice');
  });
  const essayBtn = document.getElementById('note-essay-btn');
  if (essayBtn) {
    essayBtn.addEventListener('click', () => {
      document.getElementById('notes-modal').classList.add('hidden');
      openEssayPractice();
    });
  }
}

// 2. EXAM SIMULATOR (MCQ + Module 7 Essay Practice)
function startQuiz(modId = 'ALL', mode = 'practice', limit = 0) {
  if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
  stopEssayTimer();
  examSubtab = 'mcq';

  const all = store.getAllQuestions();
  let pool = [];
  if (modId === 'ALL') pool = [...all];
  else if (modId === 'WEAK') pool = all.filter((q) => store.state.weakIds.includes(q.id));
  else pool = all.filter((q) => q.mod === modId);

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (limit > 0) pool = pool.slice(0, limit);

  if (!pool.length) {
    showToast('No questions found for that selection.');
    return;
  }

  examSession = {
    modId,
    mode,
    questions: pool,
    index: 0,
    answers: {},
    flagged: new Set(),
    finished: false,
    secondsLeft: pool.length * APP_CONFIG.secondsPerMcq
  };

  if (mode === 'mock') {
    examTimerId = setInterval(() => {
      if (!examSession || examSession.finished) { clearInterval(examTimerId); return; }
      examSession.secondsLeft -= 1;
      const tEl = document.getElementById('exam-timer');
      if (tEl) tEl.textContent = formatTime(examSession.secondsLeft);
      if (examSession.secondsLeft <= 0) finishExam();
    }, 1000);
  }

  navigate('exam');
  renderExamView();
}

function formatTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function finishExam() {
  if (!examSession || examSession.finished) return;
  examSession.finished = true;
  if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }

  let correct = 0;
  examSession.questions.forEach((q, idx) => {
    const chosen = examSession.answers[idx];
    const ok = chosen === q.ans;
    if (ok) correct += 1;
    if (examSession.mode === 'mock' && chosen !== undefined) {
      store.recordAnswer(q, ok);
    }
  });
  const pct = Math.round((correct / examSession.questions.length) * 100);
  if (examSession.mode === 'mock') store.recordMockScore(examSession.modId, pct);
  refreshStatsBar();
  if (pct >= APP_CONFIG.passMarkPercent) burstConfetti();
  renderExamView();
}

function renderExamView(initialEssayId = null) {
  const el = document.getElementById('view-exam');

  el.innerHTML = `
    <div class="subtabs" id="exam-subtabs">
      <button class="subtab-btn ${examSubtab === 'mcq' ? 'active' : ''}" data-esub="mcq">📝 MCQ Simulator</button>
      <button class="subtab-btn ${examSubtab === 'essay' ? 'active' : ''}" data-esub="essay">✍️ M07 Essay Practice</button>
    </div>
    <div id="exam-stage"></div>
  `;

  el.querySelectorAll('[data-esub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      examSubtab = btn.dataset.esub;
      if (examSubtab === 'mcq') stopEssayTimer();
      renderExamView();
    });
  });

  const stage = el.querySelector('#exam-stage');
  if (examSubtab === 'essay') {
    renderEssayPractice(stage, { initialEssayId, showToast, burstConfetti });
    return;
  }

  renderMcqStage(stage);
}

function renderMcqStage(stage) {
  if (!examSession) {
    stage.innerHTML = `
      <div class="card">
        <div class="card-title"><span>📝 EASA Part-66 MCQ Simulator</span><span class="muted">3-Option (A/B/C) · 75% Pass</span></div>
        <div class="field-grid two-col">
          <div>
            <label class="muted">Select Module</label>
            <select id="ex-mod">
              <option value="ALL">All 13 B1.1 Modules (Mixed)</option>
              ${MODULES.map((m) => `<option value="${m.id}">Module ${m.num}: ${m.title}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="muted">Mode</label>
            <select id="ex-mode">
              <option value="practice">🎯 Practice Mode (Instant Explanations)</option>
              <option value="mock">⏱️ Timed Mock Exam (75s / Question)</option>
            </select>
          </div>
        </div>
        <button class="btn btn-primary" id="ex-start">🚀 Start Session</button>
      </div>
    `;
    stage.querySelector('#ex-start').addEventListener('click', () => {
      startQuiz(stage.querySelector('#ex-mod').value, stage.querySelector('#ex-mode').value);
    });
    return;
  }

  if (examSession.finished) {
    let correct = 0;
    examSession.questions.forEach((q, i) => { if (examSession.answers[i] === q.ans) correct += 1; });
    const pct = Math.round((correct / examSession.questions.length) * 100);
    const passed = pct >= APP_CONFIG.passMarkPercent;

    stage.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${passed ? '🏆 PASS — EASA Standard Met!' : '📘 Below 75% Pass Mark'}</span>
          <span class="stat-pill">${correct} / ${examSession.questions.length} (${pct}%)</span>
        </div>
        <div class="pill-row" style="margin-bottom:14px;">
          <button class="btn btn-primary" id="ex-retry">🔄 Retake Session</button>
          <button class="btn" id="ex-new">⚙️ New Exam Setup</button>
        </div>
        ${examSession.questions.map((q, i) => {
          const ch = examSession.answers[i];
          const ok = ch === q.ans;
          return `
            <div class="info-banner" style="border-left-color:${ok ? 'var(--success)' : 'var(--danger)'}">
              <strong>Q${i + 1} (${q.mod}): ${q.q}</strong><br/>
              <span>Your answer: ${ch !== undefined ? ['A', 'B', 'C'][ch] + ') ' + q.opts[ch] : 'Unanswered'} · Correct: <strong>${['A', 'B', 'C'][q.ans]}) ${q.opts[q.ans]}</strong></span><br/>
              <span class="muted">💡 ${q.exp}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
    stage.querySelector('#ex-retry').addEventListener('click', () => startQuiz(examSession.modId, examSession.mode));
    stage.querySelector('#ex-new').addEventListener('click', () => { examSession = null; renderExamView(); });
    return;
  }

  const q = examSession.questions[examSession.index];
  const chosen = examSession.answers[examSession.index];
  const showFeedback = examSession.mode === 'practice' && chosen !== undefined;
  const letters = ['A', 'B', 'C'];

  stage.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>${q.mod} · Question ${examSession.index + 1} of ${examSession.questions.length}</span>
        <span>
          ${examSession.mode === 'mock' ? `<span class="stat-pill">⏱️ <strong id="exam-timer">${formatTime(examSession.secondsLeft)}</strong></span>` : '<span class="stat-pill">🎯 Practice</span>'}
        </span>
      </div>

      <p style="font-size:1.02rem;font-weight:700;margin:8px 0 14px;">${q.q}</p>

      <div>
        ${q.opts.map((opt, oi) => {
          let cls = 'exam-option';
          if (showFeedback) {
            if (oi === q.ans) cls += ' correct';
            else if (oi === chosen) cls += ' wrong';
          } else if (oi === chosen) {
            cls += ' selected';
          }
          return `<button class="${cls}" data-opt="${oi}"><strong>${letters[oi]})</strong> <span>${opt}</span></button>`;
        }).join('')}
      </div>

      ${showFeedback ? `
        <div class="info-banner" style="border-left-color:${chosen === q.ans ? 'var(--success)' : 'var(--danger)'}">
          <strong>${chosen === q.ans ? '✅ Correct!' : '❌ Incorrect'}</strong> — ${q.exp}
        </div>
      ` : ''}

      <div class="pill-row" style="margin-top:14px;justify-content:space-between;">
        <div class="pill-row">
          <button class="btn btn-sm" id="ex-prev" ${examSession.index === 0 ? 'disabled' : ''}>⬅️ Prev</button>
          <button class="btn btn-sm" id="ex-flag">${examSession.flagged.has(examSession.index) ? '🚩 Flagged' : '🏳️ Flag'}</button>
          <button class="btn btn-sm btn-primary" id="ex-next" ${examSession.index === examSession.questions.length - 1 ? 'disabled' : ''}>Next ➡️</button>
        </div>
        <button class="btn btn-sm btn-warn" id="ex-finish">🏁 Finish &amp; Grade</button>
      </div>

      <div class="palette-grid">
        ${examSession.questions.map((_, i) => {
          let cls = 'pal-btn';
          if (i === examSession.index) cls += ' current';
          if (examSession.answers[i] !== undefined) cls += ' answered';
          if (examSession.flagged.has(i)) cls += ' flagged';
          return `<button class="${cls}" data-jump="${i}">${i + 1}</button>`;
        }).join('')}
      </div>
    </div>
  `;

  stage.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (showFeedback) return;
      const oi = Number(btn.dataset.opt);
      examSession.answers[examSession.index] = oi;
      if (examSession.mode === 'practice') {
        const ok = oi === q.ans;
        store.recordAnswer(q, ok);
        refreshStatsBar();
        if (ok && store.state.streak > 0 && store.state.streak % 3 === 0) {
          burstConfetti();
          showToast(`🔥 ${store.state.streak} in a row!`);
        }
      }
      renderExamView();
    });
  });

  stage.querySelector('#ex-prev').addEventListener('click', () => { if (examSession.index > 0) { examSession.index--; renderExamView(); } });
  stage.querySelector('#ex-next').addEventListener('click', () => { if (examSession.index < examSession.questions.length - 1) { examSession.index++; renderExamView(); } });
  stage.querySelector('#ex-flag').addEventListener('click', () => {
    if (examSession.flagged.has(examSession.index)) examSession.flagged.delete(examSession.index);
    else examSession.flagged.add(examSession.index);
    renderExamView();
  });
  stage.querySelector('#ex-finish').addEventListener('click', finishExam);
  stage.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
    examSession.index = Number(b.dataset.jump);
    renderExamView();
  }));
}

// 3. BOOK VAULT, CUSTOM MCQ & JSON BACKUP
function renderVault() {
  const el = document.getElementById('view-vault');
  el.innerHTML = `
    <div class="card">
      <div class="card-title"><span>📚 EASA B1.1 Reference Library</span><span class="muted">${APP_CONFIG.syllabusStandard}</span></div>
      <input type="text" id="vault-search" class="input" placeholder="Search modules, ATA chapters, or topics..." style="margin-bottom:10px;" />
      <div id="vault-list"></div>
    </div>

    <div class="card">
      <div class="card-title"><span>➕ Add Custom B1.1 MCQ</span><span class="muted">Saved to your device</span></div>
      <div class="field-grid two-col">
        <div>
          <label class="muted">Module</label>
          <select id="cq-mod">${MODULES.map((m) => `<option value="${m.id}">Module ${m.num}: ${m.title}</option>`).join('')}</select>
        </div>
        <div>
          <label class="muted">Correct Option</label>
          <select id="cq-ans"><option value="0">Option A</option><option value="1">Option B</option><option value="2">Option C</option></select>
        </div>
      </div>
      <div class="field-grid">
        <input id="cq-q" class="input" placeholder="Question text..." />
        <input id="cq-a" class="input" placeholder="Option A..." />
        <input id="cq-b" class="input" placeholder="Option B..." />
        <input id="cq-c" class="input" placeholder="Option C..." />
        <input id="cq-exp" class="input" placeholder="Short explanation / textbook reference..." />
      </div>
      <button class="btn btn-primary" id="cq-add">💾 Save Question</button>
    </div>

    <div class="card">
      <div class="card-title"><span>☁️ Device Sync &amp; JSON Backup</span><span class="muted">Phase 3: Firebase Sync Ready</span></div>
      <p class="muted" style="margin-top:0;">Export your scores, streaks, notes, essay drafts, and custom MCQs to move them between your laptop and phone.</p>
      <div class="pill-row">
        <button class="btn btn-primary" id="btn-export">⬇️ Export JSON Backup</button>
        <label class="btn" style="cursor:pointer;">⬆️ Import JSON<input type="file" id="file-import" accept=".json" class="hidden" /></label>
        <button class="btn btn-danger" id="btn-reset">🗑️ Reset Progress</button>
      </div>
    </div>
  `;

  const renderBooks = (q = '') => {
    const low = q.toLowerCase();
    const list = BOOK_VAULT.filter((b) =>
      b.title.toLowerCase().includes(low) || b.mod.toLowerCase().includes(low) || b.source.toLowerCase().includes(low)
    );
    el.querySelector('#vault-list').innerHTML = list.map((b) => `
      <div class="info-banner" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div><strong>${b.mod} · ${b.title}</strong><br/><span class="muted">${b.source}</span></div>
        <span class="stat-pill">${b.tag}</span>
      </div>
    `).join('') || '<p class="muted">No matching references.</p>';
  };
  el.querySelector('#vault-search').addEventListener('input', (e) => renderBooks(e.target.value));
  renderBooks();

  el.querySelector('#cq-add').addEventListener('click', () => {
    const q = el.querySelector('#cq-q').value.trim();
    const a = el.querySelector('#cq-a').value.trim();
    const b = el.querySelector('#cq-b').value.trim();
    const c = el.querySelector('#cq-c').value.trim();
    if (!q || !a || !b || !c) { showToast('Fill in the question and all 3 options.'); return; }
    store.addCustomQuestion({
      id: `CUST-${Date.now()}`,
      mod: el.querySelector('#cq-mod').value,
      q, opts: [a, b, c],
      ans: Number(el.querySelector('#cq-ans').value),
      exp: el.querySelector('#cq-exp').value.trim() || 'Custom student question.'
    });
    ['#cq-q', '#cq-a', '#cq-b', '#cq-c', '#cq-exp'].forEach((id) => { el.querySelector(id).value = ''; });
    showToast('✅ Custom MCQ added to your question bank!');
  });

  el.querySelector('#btn-export').addEventListener('click', () => {
    const blob = new Blob([store.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ame-b11-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded!');
  });

  el.querySelector('#file-import').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importJson(reader.result);
        applyTheme(store.state.theme);
        refreshStatsBar();
        showToast('✅ Backup restored successfully!');
      } catch {
        showToast('❌ Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  });

  el.querySelector('#btn-reset').addEventListener('click', () => {
    if (confirm('Reset all local quiz scores, streaks, essay drafts, and notes?')) {
      store.resetAll();
      refreshStatsBar();
      showToast('Progress cleared.');
    }
  });
}

// PWA Install Prompt & Service Worker
function initPWA() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW register:', err));
    });
  }

  const btnTop = document.getElementById('install-pwa-top');
  const btnSide = document.getElementById('install-pwa-sidebar');
  const triggerInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    btnTop.classList.add('hidden');
    btnSide.classList.add('hidden');
  };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    btnTop.classList.remove('hidden');
    btnSide.classList.remove('hidden');
  });

  btnTop.addEventListener('click', triggerInstall);
  btnSide.addEventListener('click', triggerInstall);
}

// Init App
function init() {
  applyTheme(store.state.theme || 'dark');
  refreshStatsBar();

  document.getElementById('theme-btn').addEventListener('click', () => {
    applyTheme(store.state.theme === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('back-btn').addEventListener('click', () => {
    if (navHistory.length > 0) navigate(navHistory.pop(), false);
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.tab));
  });

  document.getElementById('notes-modal-close').addEventListener('click', () => {
    document.getElementById('notes-modal').classList.add('hidden');
  });
  document.getElementById('notes-modal').addEventListener('click', (e) => {
    if (e.target.id === 'notes-modal') e.target.classList.add('hidden');
  });

  initPWA();
  navigate('home', false);
}

init();
