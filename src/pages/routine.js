import { t } from '../data/languages.js';
import { updateTodayHeatmap } from '../store.js';
import { ICONS } from '../icons.js';

function formatTime12(time24) {
  const [hStr, mStr] = (time24 || '09:00').split(':');
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr || '00'} ${ampm}`;
}

function getCatLocal(lang, cat) {
  if (lang === 'en') return '';
  const map = {
    Medicine: t(lang, 'catMedicine'),
    Walk: t(lang, 'catWalk'),
    Meal: t(lang, 'catMeal'),
    Other: t(lang, 'catOther')
  };
  return map[cat] || '';
}

function hasTwoConsecutiveRedDays(heatmap) {
  for (let i = 1; i < heatmap.length; i += 1) {
    if (heatmap[i] === 1 && heatmap[i - 1] === 1) return true;
  }
  return false;
}

export function renderRoutine(state) {
  const lang = state.user.language || 'as';
  const categories = ['Medicine', 'Walk', 'Meal', 'Other'];
  const twoRed = hasTwoConsecutiveRedDays(state.heatmap);

  return `
    <div class="page-container">
      <h1 class="section-title">Daily Routine</h1>
      <p class="section-sub">Gentle reminders with an AI voice alarm. Tick off each task when it is done.</p>

      ${twoRed ? `
        <div class="warm-banner" style="margin-bottom: 18px; display: flex; align-items: center; gap: 10px;">
          ${ICONS.alert}
          <span>Two consecutive days had missed tasks. Caregiver ${escapeHtml(state.user.caregiverName || 'family')} has been notified.</span>
        </div>
      ` : ''}

      <div class="routine-list">
        ${state.routines.length === 0 ? `
          <div class="card" style="text-align: center; color: var(--text-muted);">
            No routine tasks yet. Add your first reminder below.
          </div>
        ` : state.routines.map((item) => {
          const catLocal = getCatLocal(lang, item.category);
          return `
            <div class="routine-item ${item.done ? 'done' : ''}">
              <div class="routine-left">
                <button type="button" class="check-circle ${item.done ? 'checked' : ''}" data-toggle-routine="${item.id}" aria-label="Mark done">
                  ✓
                </button>
                <div>
                  <div style="font-weight: 700; font-size: 16px;">${escapeHtml(item.title)}</div>
                  <div style="font-size: 13.5px; color: var(--text-muted);">
                    ${formatTime12(item.time)} · ${item.category}${catLocal ? ` · ${catLocal}` : ''}
                  </div>
                </div>
              </div>
              <div class="routine-actions">
                <button type="button" class="icon-btn" data-ring-routine="${item.id}" title="Test AI voice reminder">${ICONS.bell}</button>
                <button type="button" class="icon-btn danger" data-del-routine="${item.id}" title="Delete task">${ICONS.trash}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card" style="margin-bottom: 24px;">
        <h2 class="card-title" style="margin-bottom: 14px;">Add to the routine</h2>
        <form id="add-routine-form" class="add-routine-row">
          <input id="rt-title" class="form-input" type="text" placeholder="e.g. Blood pressure tablet" required />
          <select id="rt-category" class="form-select">
            ${categories.map((c) => {
              const loc = getCatLocal(lang, c);
              return `<option value="${c}">${c}${loc ? ` · ${loc}` : ''}</option>`;
            }).join('')}
          </select>
          <input id="rt-time" class="form-input" type="time" value="09:00" required />
          <button type="submit" class="btn btn-teal">+ Add</button>
        </form>
      </div>

      <div class="card">
        <h2 class="card-title">Last 30 days</h2>
        <p class="card-text">Green means most of the day's tasks were done, yellow means a few, red means none.</p>

        <div class="heatmap-grid">
          ${state.heatmap.map((val, idx) => {
            const cls = val === 3 ? 'green' : val === 2 ? 'yellow' : val === 1 ? 'red' : '';
            return `<div class="heat-cell ${cls}" title="Day ${idx + 1}"></div>`;
          }).join('')}
        </div>

        <div class="heatmap-legend">
          <div class="legend-item"><span class="legend-swatch" style="background: var(--heat-green);"></span> most tasks done</div>
          <div class="legend-item"><span class="legend-swatch" style="background: var(--heat-yellow);"></span> some tasks done</div>
          <div class="legend-item"><span class="legend-swatch" style="background: var(--heat-red);"></span> nothing ticked off</div>
          <div class="legend-item"><span class="legend-swatch" style="background: var(--heat-empty); border: 1px solid var(--border-soft);"></span> no routine that day</div>
        </div>
      </div>
    </div>
  `;
}

export function bindRoutineEvents(state, updateState, rerender, triggerAlarm) {
  document.querySelectorAll('[data-toggle-routine]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-routine');
      updateState((s) => {
        const item = s.routines.find((r) => r.id === id);
        if (item) item.done = !item.done;
        updateTodayHeatmap(s);
      });
      rerender();
    });
  });

  document.querySelectorAll('[data-ring-routine]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-ring-routine');
      const item = state.routines.find((r) => r.id === id);
      if (item) triggerAlarm(item);
    });
  });

  document.querySelectorAll('[data-del-routine]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-routine');
      updateState((s) => {
        s.routines = s.routines.filter((r) => r.id !== id);
        updateTodayHeatmap(s);
      });
      rerender();
    });
  });

  const form = document.getElementById('add-routine-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('rt-title').value.trim();
      const category = document.getElementById('rt-category').value;
      const time = document.getElementById('rt-time').value || '09:00';
      if (!title) return;
      updateState((s) => {
        s.routines.push({
          id: 'r' + Date.now(),
          title,
          category,
          time,
          done: false
        });
        updateTodayHeatmap(s);
      });
      rerender();
    });
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
