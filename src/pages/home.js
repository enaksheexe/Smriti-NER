import { t } from '../data/languages.js';
import { ICONS } from '../icons.js';

export function renderHome(state, navigate) {
  const lang = state.user.language || 'as';
  const heroSub = t(lang, 'heroSub');
  const welcomeSub = t(lang, 'welcomeBack');
  const initial = (state.user.name || 'G').trim().charAt(0).toUpperCase();

  return `
    <section class="hero-band">
      <div class="hero-inner">
        <div>
          ${state.user.signedIn ? `
            <div class="welcome-pill">
              ${state.user.photo
                ? `<img src="${state.user.photo}" alt="${escapeHtml(state.user.name)}" class="welcome-avatar" />`
                : `<span class="welcome-avatar">${escapeHtml(initial)}</span>`}
              <span>${welcomeSub ? `${escapeHtml(welcomeSub)} · ` : ''}Welcome back, ${escapeHtml(state.user.name)}</span>
            </div>
          ` : ''}
          <div class="eyebrow">North Eastern Region</div>
          <h1 class="hero-title">Keeping memories close, one gentle game at a time</h1>
          ${heroSub ? `<div class="bilingual-sub">${escapeHtml(heroSub)}</div>` : ''}
          <p class="hero-desc">
            Smriti NER is a cognitive gaming and memory assistance platform for elderly people living with dementia, built around the languages, faces and places of North East India.
          </p>
          <div class="hero-actions">
            <button class="btn btn-teal" id="home-start-session">Start today's session</button>
            <button class="btn btn-white" id="home-caregiver">I'm a caregiver</button>
          </div>
        </div>
        <div class="hero-image-wrap">
          <img src="assets/hero-couple.jpg" alt="Elderly Northeast Indian couple smiling together over a tablet" />
        </div>
      </div>
    </section>

    <div class="page-container">
      <h2 class="section-title">What the platform does</h2>
      <div class="features-grid">
        <div class="card">
          <div class="feature-icon">${ICONS.brain}</div>
          <h3 class="card-title">Adaptive brain games</h3>
          <p class="card-text">Difficulty adjusts on its own from recent accuracy, so sessions stay encouraging instead of frustrating.</p>
        </div>
        <div class="card">
          <div class="feature-icon">${ICONS.album}</div>
          <h3 class="card-title">Personal memory album</h3>
          <p class="card-text">Family faces, places and stories kept in one calm place for reminiscence therapy at home.</p>
        </div>
        <div class="card">
          <div class="feature-icon">${ICONS.chart}</div>
          <h3 class="card-title">Caregiver insights</h3>
          <p class="card-text">Simple trends across sessions so families and clinicians can spot changes early.</p>
        </div>
        <div class="card">
          <div class="feature-icon">${ICONS.globe}</div>
          <h3 class="card-title">Rooted in the NER</h3>
          <p class="card-text">Familiar culture such as Bihu, bamboo, Loktak, and orange orchards, with bilingual labels in 8+ NER languages.</p>
        </div>
        <div class="card">
          <div class="feature-icon">${ICONS.shield}</div>
          <h3 class="card-title">Private by default</h3>
          <p class="card-text">Everything stays on the family's own device. No accounts required, no tracking, works offline.</p>
        </div>
        <div class="card">
          <div class="feature-icon">${ICONS.heart}</div>
          <h3 class="card-title">Made for gentle hands</h3>
          <p class="card-text">Large type, big touch targets, high contrast, no timers that rush or penalise.</p>
        </div>
      </div>
    </div>
  `;
}

export function bindHomeEvents(navigate) {
  const startBtn = document.getElementById('home-start-session');
  const careBtn = document.getElementById('home-caregiver');
  if (startBtn) startBtn.addEventListener('click', () => navigate('games'));
  if (careBtn) careBtn.addEventListener('click', () => navigate('caregiver'));
}

export function renderAbout() {
  return `
    <div class="page-container">
      <div class="card" style="max-width: 780px; margin: 0 auto;">
        <div class="eyebrow">About Smriti NER</div>
        <h1 class="section-title">Cognitive therapy built for North East India</h1>
        <p class="card-text" style="margin-bottom: 14px;">
          Many cognitive therapy tools shut down without high-speed internet or use unfamiliar cultural references.
          Smriti NER is designed to work reliably offline on the family's own device, featuring familiar landmarks,
          festivals, and bilingual support across Assamese, Bengali, Manipuri, Khasi, Mizo, Nagamese, Nepali, Hindi, and English.
        </p>
        <p class="card-text" style="margin-bottom: 14px;">
          Built by <strong>Team LuminaX</strong> for dementia cognitive care, combining adaptive brain games,
          AI voice daily routine alarms, a 30-day adherence heatmap, a personal reminiscence memory album,
          caregiver analytics, a 500m wandering alert geofence, and one-tap SOS assistance.
        </p>
        <div class="warm-banner">
          This platform supports, but never replaces, medical care. Please consult a clinician for diagnosis and treatment.
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
