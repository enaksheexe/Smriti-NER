import { t } from '../data/languages.js';
import { MEMORY_MATCH_ITEMS, WORD_RECALL_POOL, getOrientationQuestions } from '../data/content.js';
import { getGameStats } from '../store.js';
import { ICONS } from '../icons.js';

let activeGame = null; // null | 'memoryMatch' | 'wordRecall' | 'dailyOrientation'
let matchState = null;
let recallState = null;
let recallTimer = null;
let orientState = null;

export function resetActiveGame() {
  if (recallTimer) {
    clearInterval(recallTimer);
    recallTimer = null;
  }
  activeGame = null;
}

export function renderGames(state) {
  const lang = state.user.language || 'as';
  if (activeGame === 'memoryMatch') return renderMemoryMatch(state, lang);
  if (activeGame === 'wordRecall') return renderWordRecall(state, lang);
  if (activeGame === 'dailyOrientation') return renderDailyOrientation(state, lang);

  const mmStats = getGameStats(state.sessions, 'memoryMatch');
  const wrStats = getGameStats(state.sessions, 'wordRecall');
  const doStats = getGameStats(state.sessions, 'dailyOrientation');
  const sub = t(lang, 'todaysGames');

  return `
    <div class="page-container">
      <h1 class="section-title">Today's games</h1>
      ${sub ? `<div class="bilingual-sub" style="margin-bottom: 8px;">${sub}</div>` : ''}
      <p class="section-sub">
        Pick any game. The level is chosen for you from how the last few sessions went. There is no wrong answer, only practice.
      </p>

      <div class="games-grid">
        <div class="card game-card" data-game="memoryMatch">
          <div class="game-emoji">${ICONS.cards}</div>
          <h2 class="card-title">Memory Match</h2>
          ${t(lang, 'memoryMatch') ? `<div class="game-bilingual">${t(lang, 'memoryMatch')}</div>` : ''}
          <p class="card-text">Turn over pairs of familiar things from the region, like tea leaves, bamboo, hornbill, and gamosa.</p>
          <div class="game-link">Suggested level ${mmStats.suggestedLevel} of 4 →</div>
        </div>

        <div class="card game-card" data-game="wordRecall">
          <div class="game-emoji">${ICONS.words}</div>
          <h2 class="card-title">Word Recall</h2>
          ${t(lang, 'wordRecall') ? `<div class="game-bilingual">${t(lang, 'wordRecall')}</div>` : ''}
          <p class="card-text">Read a short list, wait a moment, then tick off everything you remember.</p>
          <div class="game-link">Suggested level ${wrStats.suggestedLevel} of 4 →</div>
        </div>

        <div class="card game-card" data-game="dailyOrientation">
          <div class="game-emoji">${ICONS.sun}</div>
          <h2 class="card-title">Daily Orientation</h2>
          ${t(lang, 'dailyOrientation') ? `<div class="game-bilingual">${t(lang, 'dailyOrientation')}</div>` : ''}
          <p class="card-text">Everyday grounding questions about the day, season and place you are in.</p>
          <div class="game-link">Suggested level ${doStats.suggestedLevel} of 4 →</div>
        </div>
      </div>
    </div>
  `;
}

function initMemoryMatch(level) {
  const pairCount = level === 1 ? 3 : level === 2 ? 4 : level === 3 ? 6 : 8;
  const chosen = [...MEMORY_MATCH_ITEMS].sort(() => Math.random() - 0.5).slice(0, pairCount);
  const deck = [...chosen, ...chosen]
    .map((item, idx) => ({ ...item, uid: idx, flipped: false, matched: false }))
    .sort(() => Math.random() - 0.5);
  matchState = { level, pairCount, deck, flippedIds: [], moves: 0, locked: false, finished: false };
}

function renderMemoryMatch(state, lang) {
  if (!matchState) initMemoryMatch(getGameStats(state.sessions, 'memoryMatch').suggestedLevel);
  const { deck, moves, finished, pairCount } = matchState;

  return `
    <div class="page-container">
      <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px;">
        <div>
          <h1 class="section-title">Memory Match</h1>
          ${t(lang, 'memoryMatch') ? `<div class="bilingual-sub" style="margin-bottom: 4px;">${t(lang, 'memoryMatch')}</div>` : ''}
          <p class="card-text">Turn over two cards to find matching pairs from North East India.</p>
        </div>
        <div style="font-weight: 600; color: var(--text-body);">Moves: ${moves}</div>
      </div>

      ${finished ? `
        <div class="card" style="margin: 24px 0;">
          <h2 class="card-title">Well done! You matched all ${pairCount} pairs</h2>
          <p class="card-text" style="margin-bottom: 18px;">Completed in ${moves} moves. Every round keeps memory pathways active.</p>
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <button class="btn btn-teal" id="mm-restart">Play again</button>
            <button class="btn btn-white" id="game-back">Back to games</button>
          </div>
        </div>
      ` : ''}

      <div class="match-grid">
        ${deck.map((card) => {
          const isOpen = card.flipped || card.matched;
          const localText = card.local[lang] || card.local.as || '';
          return `
            <button type="button" class="match-card ${card.flipped ? 'flipped' : ''} ${card.matched ? 'matched' : ''}" data-uid="${card.uid}">
              ${isOpen ? `
                <div class="match-icon">${card.svg}</div>
                <div class="match-name">${card.en}</div>
                ${localText && lang !== 'en' ? `<div class="match-sub">${localText}</div>` : ''}
              ` : `<div class="match-back">*</div>`}
            </button>
          `;
        }).join('')}
      </div>

      <div style="display: flex; gap: 12px; flex-wrap: wrap;">
        <button class="btn btn-white" id="mm-restart">Shuffle and start over</button>
        <button class="btn btn-ghost" id="game-back">← Back to games</button>
      </div>
    </div>
  `;
}

function initWordRecall(level, rerender) {
  if (recallTimer) clearInterval(recallTimer);
  const wordCount = level <= 1 ? 3 : level === 2 ? 4 : level === 3 ? 5 : 6;
  const shuffled = [...WORD_RECALL_POOL].sort(() => Math.random() - 0.5);
  const targets = shuffled.slice(0, wordCount);
  const distractors = shuffled.slice(wordCount, wordCount * 2);
  const allOptions = [...targets, ...distractors].sort(() => Math.random() - 0.5);

  recallState = {
    level,
    phase: 'memorize', // 'memorize' | 'select' | 'result'
    secondsLeft: 18,
    targets,
    allOptions,
    selectedIds: [],
    score: 0
  };

  recallTimer = setInterval(() => {
    if (!recallState || recallState.phase !== 'memorize') {
      clearInterval(recallTimer);
      recallTimer = null;
      return;
    }
    recallState.secondsLeft -= 1;
    if (recallState.secondsLeft <= 0) {
      recallState.phase = 'select';
      clearInterval(recallTimer);
      recallTimer = null;
    }
    rerender();
  }, 1000);
}

function renderWordRecall(state, lang) {
  const { phase, secondsLeft, targets, allOptions, selectedIds, score } = recallState;

  return `
    <div class="page-container">
      <h1 class="section-title">Word Recall</h1>
      ${t(lang, 'wordRecall') ? `<div class="bilingual-sub" style="margin-bottom: 6px;">${t(lang, 'wordRecall')}</div>` : ''}
      <p class="section-sub">Read the words slowly and say them aloud. In a moment they will hide, and you can tick the ones you remember.</p>

      ${phase === 'memorize' ? `
        <div class="card">
          <p class="card-text" style="margin-bottom: 14px;">
            Remember these ${targets.length} words, hiding in <strong>${secondsLeft} seconds</strong>.
          </p>
          <div class="word-grid">
            ${targets.map((w) => {
              const localText = w.local[lang] || w.local.as || '';
              return `
                <div class="word-chip">
                  <div class="word-en">${w.en}</div>
                  ${localText && lang !== 'en' ? `<div class="word-local">${localText}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
          <div style="display: flex; gap: 12px; margin-top: 10px;">
            <button class="btn btn-teal btn-sm" id="wr-ready">I'm ready</button>
            <button class="btn btn-ghost btn-sm" id="game-back">Back to games</button>
          </div>
        </div>
      ` : ''}

      ${phase === 'select' ? `
        <div>
          <p class="card-text" style="margin-bottom: 14px;">Tick every word you saw. Leave the rest untouched.</p>
          <div class="word-grid word-grid-3">
            ${allOptions.map((w) => {
              const localText = w.local[lang] || w.local.as || '';
              const isSelected = selectedIds.includes(w.id);
              return `
                <button type="button" class="word-chip selectable ${isSelected ? 'selected' : ''}" data-word-id="${w.id}">
                  <div class="word-en">${isSelected ? '✓ ' : ''}${w.en}</div>
                  ${localText && lang !== 'en' ? `<div class="word-local">${localText}</div>` : ''}
                </button>
              `;
            }).join('')}
          </div>
          <div style="display: flex; gap: 12px; margin-top: 18px;">
            <button class="btn btn-teal" id="wr-check">Check my answers</button>
            <button class="btn btn-ghost" id="game-back">Back to games</button>
          </div>
        </div>
      ` : ''}

      ${phase === 'result' ? `
        <div class="card">
          <h2 class="card-title">You remembered ${score} of ${targets.length}</h2>
          <p class="card-text" style="margin-bottom: 18px;">
            The words were: ${targets.map((w) => w.en).join(', ')}. Every attempt helps; well done for practising today.
          </p>
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <button class="btn btn-teal" id="wr-retry">Try another round</button>
            <button class="btn btn-white" id="game-back">Back to games</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function initOrientation() {
  orientState = {
    questions: getOrientationQuestions(),
    index: 0,
    correct: 0,
    selected: null,
    finished: false
  };
}

function renderDailyOrientation(state, lang) {
  if (!orientState) initOrientation();
  const { questions, index, correct, selected, finished } = orientState;
  const q = questions[index];

  return `
    <div class="page-container">
      <h1 class="section-title">Daily Orientation</h1>
      ${t(lang, 'dailyOrientation') ? `<div class="bilingual-sub" style="margin-bottom: 6px;">${t(lang, 'dailyOrientation')}</div>` : ''}
      <p class="section-sub">Gentle everyday grounding questions. Take your time.</p>

      ${finished ? `
        <div class="card">
          <h2 class="card-title">Session complete: ${correct} of ${questions.length}</h2>
          <p class="card-text" style="margin-bottom: 18px;">Thank you for practising today's orientation check.</p>
          <div style="display: flex; gap: 12px;">
            <button class="btn btn-teal" id="do-retry">Practise again</button>
            <button class="btn btn-white" id="game-back">Back to games</button>
          </div>
        </div>
      ` : `
        <div class="card">
          <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">Question ${index + 1} of ${questions.length}</div>
          <h2 class="card-title" style="margin-bottom: 18px;">${q.prompt}</h2>
          <div class="word-grid">
            ${q.options.map((opt) => `
              <button type="button" class="word-chip selectable ${selected === opt ? 'selected' : ''}" data-opt="${opt}">
                <div class="word-en">${opt}</div>
              </button>
            `).join('')}
          </div>
          ${selected ? `<div class="warm-banner" style="margin-top: 14px;">${q.note}</div>` : ''}
          <div style="display: flex; gap: 12px; margin-top: 18px;">
            ${selected ? `<button class="btn btn-teal" id="do-next">${index + 1 === questions.length ? 'Finish' : 'Next question'}</button>` : ''}
            <button class="btn btn-ghost" id="game-back">Back to games</button>
          </div>
        </div>
      `}
    </div>
  `;
}

export function bindGamesEvents(state, updateState, rerender) {
  document.querySelectorAll('[data-game]').forEach((el) => {
    el.addEventListener('click', () => {
      const g = el.getAttribute('data-game');
      activeGame = g;
      const stats = getGameStats(state.sessions, g);
      if (g === 'memoryMatch') initMemoryMatch(stats.suggestedLevel);
      if (g === 'wordRecall') initWordRecall(stats.suggestedLevel, rerender);
      if (g === 'dailyOrientation') initOrientation();
      rerender();
    });
  });

  const backBtn = document.getElementById('game-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      resetActiveGame();
      rerender();
    });
  }

  // Memory Match bindings
  const mmRestart = document.getElementById('mm-restart');
  if (mmRestart) {
    mmRestart.addEventListener('click', () => {
      initMemoryMatch(matchState ? matchState.level : 1);
      rerender();
    });
  }

  document.querySelectorAll('.match-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!matchState || matchState.locked || matchState.finished) return;
      const uid = Number(btn.getAttribute('data-uid'));
      const card = matchState.deck.find((c) => c.uid === uid);
      if (!card || card.flipped || card.matched) return;

      card.flipped = true;
      matchState.flippedIds.push(uid);

      if (matchState.flippedIds.length === 2) {
        matchState.moves += 1;
        const [id1, id2] = matchState.flippedIds;
        const c1 = matchState.deck.find((c) => c.uid === id1);
        const c2 = matchState.deck.find((c) => c.uid === id2);
        if (c1.id === c2.id) {
          c1.matched = true;
          c2.matched = true;
          matchState.flippedIds = [];
          if (matchState.deck.every((c) => c.matched)) {
            matchState.finished = true;
            const ideal = matchState.pairCount;
            const acc = Math.max(40, Math.min(100, Math.round((ideal / matchState.moves) * 100)));
            updateState((s) => {
              s.sessions.push({
                id: Date.now(),
                game: 'memoryMatch',
                accuracy: acc,
                level: matchState.level,
                date: new Date().toISOString().slice(0, 10)
              });
            });
          }
          rerender();
        } else {
          matchState.locked = true;
          rerender();
          setTimeout(() => {
            c1.flipped = false;
            c2.flipped = false;
            matchState.flippedIds = [];
            matchState.locked = false;
            rerender();
          }, 750);
        }
      } else {
        rerender();
      }
    });
  });

  // Word Recall bindings
  const wrReady = document.getElementById('wr-ready');
  if (wrReady && recallState) {
    wrReady.addEventListener('click', () => {
      if (recallTimer) {
        clearInterval(recallTimer);
        recallTimer = null;
      }
      recallState.phase = 'select';
      rerender();
    });
  }

  document.querySelectorAll('[data-word-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-word-id');
      if (!recallState) return;
      if (recallState.selectedIds.includes(id)) {
        recallState.selectedIds = recallState.selectedIds.filter((x) => x !== id);
      } else {
        recallState.selectedIds.push(id);
      }
      rerender();
    });
  });

  const wrCheck = document.getElementById('wr-check');
  if (wrCheck && recallState) {
    wrCheck.addEventListener('click', () => {
      const targetIds = new Set(recallState.targets.map((w) => w.id));
      const hits = recallState.selectedIds.filter((id) => targetIds.has(id)).length;
      const acc = Math.round((hits / recallState.targets.length) * 100);
      recallState.score = hits;
      recallState.phase = 'result';
      updateState((s) => {
        s.sessions.push({
          id: Date.now(),
          game: 'wordRecall',
          accuracy: acc,
          level: recallState.level,
          date: new Date().toISOString().slice(0, 10)
        });
      });
      rerender();
    });
  }

  const wrRetry = document.getElementById('wr-retry');
  if (wrRetry) {
    wrRetry.addEventListener('click', () => {
      const nextLevel = getGameStats(state.sessions, 'wordRecall').suggestedLevel;
      initWordRecall(nextLevel, rerender);
      rerender();
    });
  }

  // Daily Orientation bindings
  document.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!orientState || orientState.selected) return;
      const val = btn.getAttribute('data-opt');
      orientState.selected = val;
      if (val === orientState.questions[orientState.index].answer) {
        orientState.correct += 1;
      }
      rerender();
    });
  });

  const doNext = document.getElementById('do-next');
  if (doNext && orientState) {
    doNext.addEventListener('click', () => {
      if (orientState.index + 1 < orientState.questions.length) {
        orientState.index += 1;
        orientState.selected = null;
      } else {
        orientState.finished = true;
        const acc = Math.round((orientState.correct / orientState.questions.length) * 100);
        updateState((s) => {
          s.sessions.push({
            id: Date.now(),
            game: 'dailyOrientation',
            accuracy: acc,
            level: 1,
            date: new Date().toISOString().slice(0, 10)
          });
        });
      }
      rerender();
    });
  }

  const doRetry = document.getElementById('do-retry');
  if (doRetry) {
    doRetry.addEventListener('click', () => {
      initOrientation();
      rerender();
    });
  }
}
