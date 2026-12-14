import { APP_CONFIG } from './config.js';
import { DEFAULT_QUESTIONS } from './data/questions.js';

const defaultState = () => ({
  theme: 'dark',
  streak: 0,
  bestStreak: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  modStats: {},     // { M01: { answered, correct, bestMock } }
  weakIds: [],      // array of question ids
  notes: {},        // { M01: 'personal scratchpad' }
  customQuestions: [],
  essayDrafts: {},  // { 'E07-1': 'draft text' }
  essayScores: {}   // { 'E07-1': { bestPct, lastPct, checked: [], attempts } }
});

class AppStore {
  constructor() {
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKey);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(this.state));
    } catch (err) {
      console.warn('Storage save skipped:', err);
    }
  }

  getAllQuestions() {
    return [...DEFAULT_QUESTIONS, ...(this.state.customQuestions || [])];
  }

  recordAnswer(question, isCorrect) {
    this.state.totalAnswered += 1;
    if (isCorrect) {
      this.state.totalCorrect += 1;
      this.state.streak += 1;
      if (this.state.streak > this.state.bestStreak) this.state.bestStreak = this.state.streak;
      this.state.weakIds = this.state.weakIds.filter((id) => id !== question.id);
    } else {
      this.state.streak = 0;
      if (!this.state.weakIds.includes(question.id)) {
        this.state.weakIds.push(question.id);
      }
    }

    const ms = this.state.modStats[question.mod] || { answered: 0, correct: 0, bestMock: 0 };
    ms.answered += 1;
    if (isCorrect) ms.correct += 1;
    this.state.modStats[question.mod] = ms;
    this.save();
  }

  recordMockScore(modId, pct) {
    if (!modId || modId === 'ALL' || modId === 'WEAK') return;
    const ms = this.state.modStats[modId] || { answered: 0, correct: 0, bestMock: 0 };
    if (pct > (ms.bestMock || 0)) ms.bestMock = pct;
    this.state.modStats[modId] = ms;
    this.save();
  }

  saveNote(modId, text) {
    this.state.notes[modId] = text;
    this.save();
  }

  saveEssayDraft(essayId, text) {
    if (!this.state.essayDrafts) this.state.essayDrafts = {};
    this.state.essayDrafts[essayId] = text;
    this.save();
  }

  saveEssayGrade(essayId, pct, checkedIndices = []) {
    if (!this.state.essayScores) this.state.essayScores = {};
    const prev = this.state.essayScores[essayId] || { bestPct: 0, lastPct: 0, checked: [], attempts: 0 };
    this.state.essayScores[essayId] = {
      bestPct: Math.max(prev.bestPct || 0, pct),
      lastPct: pct,
      checked: checkedIndices,
      attempts: (prev.attempts || 0) + 1
    };
    this.save();
  }

  addCustomQuestion(qObj) {
    this.state.customQuestions.push(qObj);
    this.save();
  }

  getRank() {
    const acc = this.state.totalAnswered ? (this.state.totalCorrect / this.state.totalAnswered) * 100 : 0;
    const solved = this.state.totalAnswered;
    if (solved >= 80 && acc >= 85) return '✈️ B1.1 Certifying Engineer';
    if (solved >= 45 && acc >= 75) return '🛠️ Licensed Mechanic';
    if (solved >= 20 && acc >= 65) return '🔧 Hangar Technician';
    if (solved >= 5) return '📘 Line Trainee';
    return '🧰 Apprentice';
  }

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid backup');
    this.state = { ...defaultState(), ...parsed };
    this.save();
  }

  resetAll() {
    this.state = defaultState();
    this.save();
  }
}

export const store = new AppStore();
