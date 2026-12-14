import { MODULE7_ESSAYS } from './data/essays.js';
import { store } from './store.js';

let essayTimerId = null;
let activeEssayId = null;
let timerState = {
  secondsLeft: 20 * 60,
  running: false
};
let uiFlags = {
  showRubric: false,
  showModel: false,
  checked: new Set(),
  autoMatched: new Set()
};

export function stopEssayTimer() {
  if (essayTimerId) {
    clearInterval(essayTimerId);
    essayTimerId = null;
  }
  timerState.running = false;
}

function fmtClock(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function countWords(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function scanDraftKeywords(essay, draftText) {
  const low = (draftText || '').toLowerCase();
  const matched = new Set();
  essay.checklist.forEach((item, idx) => {
    if (item.keywords.some((kw) => low.includes(kw.toLowerCase()))) {
      matched.add(idx);
    }
  });
  return matched;
}

export function renderEssayPractice(container, { initialEssayId = null, showToast = () => {}, burstConfetti = () => {} } = {}) {
  if (initialEssayId && MODULE7_ESSAYS.some((e) => e.id === initialEssayId)) {
    openEssayWorkspace(container, initialEssayId, { showToast, burstConfetti });
    return;
  }

  if (activeEssayId) {
    openEssayWorkspace(container, activeEssayId, { showToast, burstConfetti });
    return;
  }

  stopEssayTimer();
  const scores = store.state.essayScores || {};
  const drafts = store.state.essayDrafts || {};
  const passedCount = MODULE7_ESSAYS.filter((e) => (scores[e.id]?.bestPct || 0) >= 75).length;

  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>✍️ Module 7 Essay Practice (Reg. (EU) 2023/989)</span>
        <span class="stat-pill">🏆 ${passedCount} / ${MODULE7_ESSAYS.length} Passed (≥75%)</span>
      </div>
      <p class="muted" style="margin-top:0;">
        Module 7 is the sole EASA Part-66 B1.1 module with essay exams (2 essays, 20 minutes each, 75% pass mark).
        Pick any topic below to practice under a live 20-minute timer, auto-save your draft, and self-grade against an 8-point EASA examiner checklist.
      </p>
      <div class="pill-row" style="margin-bottom:12px;">
        <button class="btn btn-primary" id="essay-random-btn">🎲 Random 20-Min Essay Drill</button>
      </div>
      <div class="essay-grid">
        ${MODULE7_ESSAYS.map((e, idx) => {
          const sc = scores[e.id];
          const best = sc ? sc.bestPct : null;
          const hasDraft = Boolean((drafts[e.id] || '').trim());
          const badge = best !== null
            ? `<span class="stat-pill" style="border-color:${best >= 75 ? 'var(--success)' : 'var(--accent-2)'};color:${best >= 75 ? 'var(--success)' : 'var(--accent-2)'}">Best: ${best}%</span>`
            : `<span class="stat-pill">Not graded</span>`;
          return `
            <div class="essay-card">
              <div class="mod-head">
                <div>
                  <span class="mod-code">Essay ${idx + 1} · ${e.timeMin} min</span>
                  <div class="mod-name">${e.title}</div>
                </div>
                ${badge}
              </div>
              <div class="mod-meta">${e.subModule}${hasDraft ? ' · 💾 Draft saved' : ''}</div>
              <div class="pill-row">
                <button class="btn btn-sm btn-primary" data-open-essay="${e.id}">✍️ ${hasDraft ? 'Resume Draft' : 'Start Essay'}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelector('#essay-random-btn').addEventListener('click', () => {
    const pick = MODULE7_ESSAYS[Math.floor(Math.random() * MODULE7_ESSAYS.length)];
    openEssayWorkspace(container, pick.id, { showToast, burstConfetti });
  });

  container.querySelectorAll('[data-open-essay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEssayWorkspace(container, btn.dataset.openEssay, { showToast, burstConfetti });
    });
  });
}

function openEssayWorkspace(container, essayId, callbacks) {
  const essay = MODULE7_ESSAYS.find((e) => e.id === essayId);
  if (!essay) {
    activeEssayId = null;
    renderEssayPractice(container, callbacks);
    return;
  }

  if (activeEssayId !== essayId) {
    stopEssayTimer();
    activeEssayId = essayId;
    timerState = { secondsLeft: essay.timeMin * 60, running: false };
    const savedScore = (store.state.essayScores || {})[essayId];
    uiFlags = {
      showRubric: false,
      showModel: false,
      checked: new Set(savedScore?.checked || []),
      autoMatched: new Set()
    };
  }

  drawWorkspace(container, essay, callbacks);
}

function drawWorkspace(container, essay, callbacks) {
  const { showToast, burstConfetti } = callbacks;
  const draft = (store.state.essayDrafts || {})[essay.id] || '';
  const words = countWords(draft);
  const checkedCount = uiFlags.checked.size;
  const pct = Math.round((checkedCount / essay.checklist.length) * 100);
  const isPass = pct >= 75;
  const lowTime = timerState.secondsLeft <= 180;

  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>✍️ ${essay.title}</span>
        <button class="btn btn-sm" id="essay-back-list">⬅️ All Essays</button>
      </div>
      <div class="mod-meta" style="margin-bottom:10px;">${essay.subModule} · Target: 150–300 clear technical words · EASA Pass: 6 / 8 points (75%)</div>

      <!-- 20-Minute Exam Timer Bar -->
      <div class="essay-timer-bar ${lowTime ? 'warn' : ''}">
        <div class="essay-clock" id="essay-clock">⏱️ ${fmtClock(timerState.secondsLeft)}</div>
        <div class="pill-row">
          <button class="btn btn-sm btn-primary" id="tm-toggle">${timerState.running ? '⏸️ Pause' : '▶️ Start 20m'}</button>
          <button class="btn btn-sm" id="tm-reset">🔄 Reset</button>
        </div>
      </div>

      <!-- Prompt -->
      <div class="info-banner" style="margin-bottom:12px;">
        <strong>📋 Exam Question:</strong><br/>
        <span>${escapeHtml(essay.prompt)}</span>
        <div class="muted" style="margin-top:6px;">💡 EASA Examiner Tip: Structured headings and concise bullet points earn full marks—always include safety precautions and AMM/SRM documentation!</div>
      </div>

      <!-- Writing Area -->
      <div class="control-label">
        <span>📝 Your Essay Draft (auto-saved locally)</span>
        <span class="muted" id="essay-word-count">${words} words · ${draft.length} chars</span>
      </div>
      <textarea id="essay-textarea" class="essay-textarea" placeholder="Write your structured EASA Part-66 Module 7 essay here...&#10;&#10;1. Principle / Purpose&#10;2. Step-by-Step Procedure&#10;3. Safety Precautions&#10;4. Inspection & AMM/CRS Documentation">${escapeHtml(draft)}</textarea>

      <!-- Action Buttons -->
      <div class="pill-row" style="margin-top:12px;">
        <button class="btn btn-primary" id="btn-toggle-rubric">${uiFlags.showRubric ? '🔽 Hide EASA Checklist' : '✅ Self-Grade (EASA Checklist)'}</button>
        <button class="btn" id="btn-scan-kw">🔍 Auto-Check Keywords</button>
        <button class="btn btn-warn" id="btn-toggle-model">${uiFlags.showModel ? '🙈 Hide Model Answer' : '📖 View Model Answer'}</button>
        <button class="btn btn-danger btn-sm" id="btn-clear-draft">🗑️ Clear</button>
      </div>
    </div>

    ${uiFlags.showRubric ? `
      <div class="card">
        <div class="card-title">
          <span>📋 EASA Marking Checklist (Tick what you covered)</span>
          <span class="stat-pill" style="border-color:${isPass ? 'var(--success)' : 'var(--accent-2)'};color:${isPass ? 'var(--success)' : 'var(--accent-2)'}">
            ${checkedCount} / ${essay.checklist.length} (${pct}%) ${isPass ? '· PASS' : '· Need 75%'}
          </span>
        </div>
        <p class="muted" style="margin-top:0;">
          Each marking point is worth 12.5%. Reaching 6 / 8 points (75%) meets the EASA Part-66 pass standard.
        </p>
        <div class="rubric-list">
          ${essay.checklist.map((item, i) => {
            const isChecked = uiFlags.checked.has(i);
            const isAuto = uiFlags.autoMatched.has(i);
            return `
              <label class="rubric-item ${isChecked ? 'checked' : ''}">
                <input type="checkbox" data-rubric-idx="${i}" ${isChecked ? 'checked' : ''} />
                <div class="rubric-text">
                  <span>${escapeHtml(item.point)}</span>
                  ${isAuto ? '<span class="kw-badge">✨ Keyword found in draft</span>' : ''}
                </div>
              </label>
            `;
          }).join('')}
        </div>
        <div class="pill-row" style="margin-top:12px;">
          <button class="btn btn-primary" id="btn-save-grade">💾 Save Self-Grade (${pct}%)</button>
        </div>
      </div>
    ` : ''}

    ${uiFlags.showModel ? `
      <div class="card">
        <div class="card-title">
          <span>📖 High-Scoring EASA Model Answer</span>
          <span class="muted">Reference Structure</span>
        </div>
        <pre class="model-answer-box">${escapeHtml(essay.modelAnswer)}</pre>
      </div>
    ` : ''}
  `;

  // Back to list
  container.querySelector('#essay-back-list').addEventListener('click', () => {
    stopEssayTimer();
    activeEssayId = null;
    renderEssayPractice(container, callbacks);
  });

  // Timer toggle & reset
  const updateClockDom = () => {
    const clk = container.querySelector('#essay-clock');
    if (clk) clk.textContent = `⏱️ ${fmtClock(timerState.secondsLeft)}`;
    const bar = container.querySelector('.essay-timer-bar');
    if (bar) bar.classList.toggle('warn', timerState.secondsLeft <= 180);
  };

  container.querySelector('#tm-toggle').addEventListener('click', () => {
    if (timerState.running) {
      stopEssayTimer();
      drawWorkspace(container, essay, callbacks);
    } else {
      if (timerState.secondsLeft <= 0) timerState.secondsLeft = essay.timeMin * 60;
      timerState.running = true;
      essayTimerId = setInterval(() => {
        timerState.secondsLeft -= 1;
        updateClockDom();
        if (timerState.secondsLeft <= 0) {
          stopEssayTimer();
          showToast('⏱️ 20 minutes up! Open the EASA Checklist to self-grade your essay.');
          uiFlags.showRubric = true;
          drawWorkspace(container, essay, callbacks);
        }
      }, 1000);
      drawWorkspace(container, essay, callbacks);
    }
  });

  container.querySelector('#tm-reset').addEventListener('click', () => {
    stopEssayTimer();
    timerState.secondsLeft = essay.timeMin * 60;
    drawWorkspace(container, essay, callbacks);
  });

  // Auto-saving draft textarea
  const ta = container.querySelector('#essay-textarea');
  const wcEl = container.querySelector('#essay-word-count');
  ta.addEventListener('input', () => {
    const val = ta.value;
    store.saveEssayDraft(essay.id, val);
    wcEl.textContent = `${countWords(val)} words · ${val.length} chars`;
  });

  // Toggle rubric
  container.querySelector('#btn-toggle-rubric').addEventListener('click', () => {
    uiFlags.showRubric = !uiFlags.showRubric;
    drawWorkspace(container, essay, callbacks);
  });

  // Keyword hint scan
  container.querySelector('#btn-scan-kw').addEventListener('click', () => {
    const currentDraft = ta.value;
    if (!currentDraft.trim()) {
      showToast('Write a few lines in your draft first to scan for technical keywords!');
      return;
    }
    const matched = scanDraftKeywords(essay, currentDraft);
    uiFlags.autoMatched = matched;
    uiFlags.checked = new Set(matched);
    uiFlags.showRubric = true;
    showToast(`🔍 Detected keywords for ${matched.size} / ${essay.checklist.length} marking points—review & adjust honestly!`);
    drawWorkspace(container, essay, callbacks);
  });

  // Toggle model answer
  container.querySelector('#btn-toggle-model').addEventListener('click', () => {
    uiFlags.showModel = !uiFlags.showModel;
    drawWorkspace(container, essay, callbacks);
  });

  // Clear draft
  container.querySelector('#btn-clear-draft').addEventListener('click', () => {
    if (confirm('Clear your draft and checklist ticks for this essay?')) {
      store.saveEssayDraft(essay.id, '');
      uiFlags.checked = new Set();
      uiFlags.autoMatched = new Set();
      showToast('Draft cleared.');
      drawWorkspace(container, essay, callbacks);
    }
  });

  // Rubric checkboxes & Save grade
  if (uiFlags.showRubric) {
    container.querySelectorAll('[data-rubric-idx]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.rubricIdx);
        if (cb.checked) uiFlags.checked.add(idx);
        else uiFlags.checked.delete(idx);
        drawWorkspace(container, essay, callbacks);
      });
    });

    container.querySelector('#btn-save-grade').addEventListener('click', () => {
      const finalPct = Math.round((uiFlags.checked.size / essay.checklist.length) * 100);
      store.saveEssayGrade(essay.id, finalPct, Array.from(uiFlags.checked));
      if (finalPct >= 75) {
        burstConfetti();
        showToast(`🏆 Saved ${finalPct}% — EASA Module 7 Pass Standard!`);
      } else {
        showToast(`💾 Saved ${finalPct}% — review the Model Answer to hit ≥75%!`);
      }
    });
  }
}
