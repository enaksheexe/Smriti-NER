import { t } from '../data/languages.js';
import { getGameStats } from '../store.js';
import { speakAloud } from '../voice.js';
import { ICONS } from '../icons.js';

function buildChartSvg(sessions) {
  const recent = sessions.slice(-14);
  if (recent.length === 0) {
    return '<p class="card-text">No sessions recorded yet.</p>';
  }

  const width = 760;
  const height = 220;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const pts = recent.map((s, idx) => {
    const x = recent.length === 1 ? padL + plotW / 2 : padL + (idx / (recent.length - 1)) * plotW;
    const y = padT + ((100 - s.accuracy) / 100) * plotH;
    return { x, y, label: `#${idx + 1}`, accuracy: s.accuracy };
  });

  // Smooth cubic bezier path
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }

  const yTicks = [0, 25, 50, 75, 100];

  return `
    <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: auto; display: block; overflow: visible;">
      ${yTicks.map((val) => {
        const y = padT + ((100 - val) / 100) * plotH;
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#E6DFD5" stroke-dasharray="3 3" />
          <text x="${padL - 10}" y="${y + 4}" text-anchor="end" font-size="12" fill="#7B746E">${val}</text>
        `;
      }).join('')}

      ${pts.map((p) => `
        <line x1="${p.x}" y1="${padT}" x2="${p.x}" y2="${padT + plotH}" stroke="#EFE9E0" stroke-dasharray="3 3" />
        <text x="${p.x}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#7B746E">${p.label}</text>
      `).join('')}

      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#C9C1B6" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${width - padR}" y2="${padT + plotH}" stroke="#C9C1B6" />

      <path d="${d}" fill="none" stroke="#00796B" stroke-width="2.5" stroke-linecap="round" />

      ${pts.map((p) => `
        <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#FFFFFF" stroke="#00796B" stroke-width="2.2">
          <title>${p.label}: ${p.accuracy}%</title>
        </circle>
      `).join('')}
    </svg>
  `;
}

function getAiInsight(sessions) {
  if (sessions.length < 4) {
    return 'Not enough sessions yet for a trend. A few gentle rounds each week will build a clear picture.';
  }
  const last3 = sessions.slice(-3).reduce((a, b) => a + b.accuracy, 0) / 3;
  const prev3 = sessions.slice(-6, -3);
  if (prev3.length > 0) {
    const prevAvg = prev3.reduce((a, b) => a + b.accuracy, 0) / prev3.length;
    if (last3 < prevAvg - 8) {
      return 'Accuracy has slipped a little. Try shorter sessions earlier in the day, and mention it at the next clinic visit if it continues.';
    }
    if (last3 > prevAvg + 8) {
      return 'Accuracy is trending upward! Morning routines and familiar cultural games are keeping recall steady.';
    }
  }
  return 'Performance is steady across recent sessions. Keep encouraging calm daily practice without rushing.';
}

export function renderCaregiver(state, statusMsg) {
  const lang = state.user.language || 'as';
  const mm = getGameStats(state.sessions, 'memoryMatch');
  const wr = getGameStats(state.sessions, 'wordRecall');
  const doStats = getGameStats(state.sessions, 'dailyOrientation');
  const wanderSub = t(lang, 'wanderingAlert');

  return `
    <div class="page-container">
      <h1 class="section-title">Caregiver Insights</h1>
      <p class="section-sub">Track cognitive game trends, safe zone geofencing, and SOS alerts for ${escapeHtml(state.user.name)}.</p>

      <div class="caregiver-stack">
        <div class="card">
          <h2 class="card-title" style="margin-bottom: 14px;">Accuracy trend</h2>
          ${buildChartSvg(state.sessions)}
          <div class="warm-banner" style="margin-top: 16px;">
            ${getAiInsight(state.sessions)}
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">Per-game standing</h2>
          <div class="standing-grid">
            <div class="standing-item">
              <div style="font-weight: 700;">Memory Match</div>
              ${t(lang, 'memoryMatch') ? `<div style="color: var(--terracotta); font-size: 13.5px; margin-bottom: 8px;">${t(lang, 'memoryMatch')}</div>` : ''}
              <div style="font-size: 13.5px; color: var(--text-muted); margin-bottom: 6px;">${mm.count} sessions · ${mm.avg}% average</div>
              <div style="color: var(--teal); font-weight: 700; font-size: 14px;">Next level: ${mm.suggestedLevel} of 4</div>
            </div>

            <div class="standing-item">
              <div style="font-weight: 700;">Word Recall</div>
              ${t(lang, 'wordRecall') ? `<div style="color: var(--terracotta); font-size: 13.5px; margin-bottom: 8px;">${t(lang, 'wordRecall')}</div>` : ''}
              <div style="font-size: 13.5px; color: var(--text-muted); margin-bottom: 6px;">${wr.count} sessions · ${wr.avg}% average</div>
              <div style="color: var(--teal); font-weight: 700; font-size: 14px;">Next level: ${wr.suggestedLevel} of 4</div>
            </div>

            <div class="standing-item">
              <div style="font-weight: 700;">Daily Orientation</div>
              ${t(lang, 'dailyOrientation') ? `<div style="color: var(--terracotta); font-size: 13.5px; margin-bottom: 8px;">${t(lang, 'dailyOrientation')}</div>` : ''}
              <div style="font-size: 13.5px; color: var(--text-muted); margin-bottom: 6px;">${doStats.count} sessions · ${doStats.avg}% average</div>
              <div style="color: var(--teal); font-weight: 700; font-size: 14px;">Next level: ${doStats.suggestedLevel} of 4</div>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">
            Wandering alert${wanderSub ? ` · ${wanderSub}` : ''}
          </h2>
          <p class="card-text" style="margin-bottom: 14px;">
            Save the home location and a distance. If the phone travels beyond it, the app speaks a gentle warning aloud and records an alert here.
          </p>

          <div class="warm-banner" style="margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 8px; font-weight: 700; margin-bottom: 4px;">
              ${state.geofence.enabled
                ? `${ICONS.shield}<span>Safe area set: ${state.geofence.radiusMeters} m around home</span>`
                : '<span>Safe area monitoring is currently turned off</span>'}
            </div>
            <a href="https://maps.google.com/?q=${state.geofence.homeLat},${state.geofence.homeLng}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; text-decoration: underline; color: var(--text-body);">
              ${ICONS.pin}
              <span>See the saved home point (${state.geofence.homeLat.toFixed(4)}, ${state.geofence.homeLng.toFixed(4)})</span>
            </a>
          </div>

          <div style="margin-bottom: 16px;">
            <label for="geo-range" style="display: block; font-size: 14px; font-weight: 600; margin-bottom: 8px;">
              Allowed distance from home: <span id="geo-val">${state.geofence.radiusMeters}</span> m
            </label>
            <input id="geo-range" type="range" min="100" max="2000" step="50" value="${state.geofence.radiusMeters}" style="width: 100%; accent-color: #00796B;" />
          </div>

          <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
            <button type="button" class="btn btn-teal btn-sm" id="geo-update-home">Update home to here</button>
            <button type="button" class="btn btn-white btn-sm" id="geo-save-dist">Save distance</button>
            <button type="button" class="btn btn-white btn-sm" id="geo-toggle">${state.geofence.enabled ? 'Turn off' : 'Turn on'}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="geo-simulate">Simulate wandering</button>
            ${statusMsg ? `<span style="font-size: 13.5px; color: var(--teal); font-weight: 600;">${statusMsg}</span>` : ''}
          </div>
        </div>

        <div class="card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <h2 class="card-title" style="margin-bottom: 0;">Help &amp; wandering alerts</h2>
            <button type="button" class="btn btn-white btn-sm" id="alerts-refresh">Refresh</button>
          </div>

          ${state.alerts.filter((a) => !a.handled).length === 0
            ? `<p class="card-text" style="margin-top: 10px;">No active alerts. Everything is calm.</p>`
            : state.alerts.filter((a) => !a.handled).map((a) => `
              <div class="alert-card">
                <div style="font-weight: 700; margin-bottom: 4px;">${escapeHtml(a.title)}</div>
                <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">${escapeHtml(a.timestamp)}</div>
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                  ${a.lat ? `
                    <a class="btn btn-white btn-sm" href="https://maps.google.com/?q=${a.lat},${a.lng}" target="_blank" rel="noopener noreferrer">
                      ${ICONS.pin}
                      <span>Open the map</span>
                    </a>
                  ` : ''}
                  <button type="button" class="btn btn-teal btn-sm" data-handle-alert="${a.id}">Mark as handled</button>
                </div>
              </div>
            `).join('')}
        </div>
      </div>
    </div>
  `;
}

export function bindCaregiverEvents(state, updateState, rerenderWithStatus) {
  const range = document.getElementById('geo-range');
  const valSpan = document.getElementById('geo-val');
  if (range && valSpan) {
    range.addEventListener('input', () => {
      valSpan.textContent = range.value;
    });
  }

  const saveDist = document.getElementById('geo-save-dist');
  if (saveDist && range) {
    saveDist.addEventListener('click', () => {
      const meters = Number(range.value);
      updateState((s) => {
        s.geofence.radiusMeters = meters;
      });
      rerenderWithStatus(`Saved ${meters} m safe area`);
    });
  }

  const toggleBtn = document.getElementById('geo-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      updateState((s) => {
        s.geofence.enabled = !s.geofence.enabled;
      });
      rerenderWithStatus('');
    });
  }

  const updateHome = document.getElementById('geo-update-home');
  if (updateHome) {
    updateHome.addEventListener('click', () => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updateState((s) => {
              s.geofence.homeLat = pos.coords.latitude;
              s.geofence.homeLng = pos.coords.longitude;
              s.geofence.enabled = true;
            });
            rerenderWithStatus('Home location updated');
          },
          () => {
            rerenderWithStatus('Using saved Guwahati coordinates (location permission unavailable)');
          }
        );
      } else {
        rerenderWithStatus('Home location saved');
      }
    });
  }

  const simBtn = document.getElementById('geo-simulate');
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      const dist = state.geofence.radiusMeters + 250;
      speakAloud('You have walked past your safe area. Please pause and call your caregiver.', state.user.language);
      updateState((s) => {
        s.alerts.unshift({
          id: 'a' + Date.now(),
          type: 'wandering',
          title: `Went past the safe area: about ${dist} m from home`,
          timestamp: new Date().toLocaleString(),
          lat: s.geofence.homeLat + 0.004,
          lng: s.geofence.homeLng + 0.004,
          handled: false
        });
      });
      rerenderWithStatus('Wandering alert recorded');
    });
  }

  const refreshBtn = document.getElementById('alerts-refresh');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => rerenderWithStatus('Alerts refreshed'));
  }

  document.querySelectorAll('[data-handle-alert]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-handle-alert');
      updateState((s) => {
        const alert = s.alerts.find((a) => a.id === id);
        if (alert) alert.handled = true;
      });
      rerenderWithStatus('');
    });
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
