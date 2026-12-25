import { loadState, saveState, signOutAccount, updateTodayHeatmap } from './store.js';
import { t } from './data/languages.js';
import { playGentleChime, speakAloud } from './voice.js';
import { ICONS } from './icons.js';
import { renderHome, bindHomeEvents, renderAbout } from './pages/home.js';
import { renderAuth, bindAuthEvents } from './pages/auth.js';
import { renderProfile, bindProfileEvents } from './pages/profile.js';
import { renderGames, bindGamesEvents, resetActiveGame } from './pages/games.js';
import { renderRoutine, bindRoutineEvents } from './pages/routine.js';
import { renderAlbum, bindAlbumEvents } from './pages/album.js';
import { renderCaregiver, bindCaregiverEvents } from './pages/caregiver.js';

let state = loadState();
let currentPage = 'home';
let activeAlarm = null;
let sosToast = '';
let profileSaved = false;
let caregiverStatus = '';
let authNotice = '';
let mobileMenuOpen = false;
let triggeredToday = new Set();

const PROTECTED_PAGES = new Set(['games', 'routine', 'album', 'profile', 'caregiver']);

function updateState(mutator) {
  mutator(state);
  saveState(state);
}

function replaceState(nextState) {
  state = nextState;
}

function navigate(page) {
  if (page !== 'games') resetActiveGame();
  if (PROTECTED_PAGES.has(page) && !state.user.signedIn) {
    currentPage = 'auth';
    authNotice = 'Please sign in or create an account to access your personal data.';
  } else {
    currentPage = page;
    authNotice = '';
  }
  mobileMenuOpen = false;
  profileSaved = false;
  caregiverStatus = '';
  window.scrollTo(0, 0);
  render();
}

function triggerAlarm(routineItem) {
  activeAlarm = routineItem;
  playGentleChime();
  speakAloud(`${routineItem.title}.`, state.user.language);
  render();
}

function triggerSOS() {
  playGentleChime();
  speakAloud('I need help. Please come.', state.user.language);
  const recordAlert = (lat, lng) => {
    updateState((s) => {
      s.alerts.unshift({
        id: 'sos-' + Date.now(),
        type: 'sos',
        title: 'SOS pressed',
        timestamp: new Date().toLocaleString(),
        lat,
        lng,
        handled: false
      });
    });
    sosToast = `SOS alert sent to ${state.user.caregiverName || 'your caregiver'}.`;
    render();
    setTimeout(() => {
      sosToast = '';
      render();
    }, 5000);
  };

  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => recordAlert(pos.coords.latitude, pos.coords.longitude),
      () => recordAlert(state.geofence.homeLat, state.geofence.homeLng),
      { timeout: 3000 }
    );
  } else {
    recordAlert(state.geofence.homeLat, state.geofence.homeLng);
  }
}

function renderNavbar() {
  const links = [
    { id: 'home', label: 'Home' },
    { id: 'games', label: 'Games' },
    { id: 'routine', label: 'Daily Routine' },
    { id: 'album', label: 'Memory Album' },
    { id: 'profile', label: 'Profile' },
    { id: 'caregiver', label: 'Caregiver' },
    { id: 'about', label: 'About' }
  ];

  return `
    <header class="navbar">
      <div class="navbar-inner">
        <div class="brand" id="nav-brand">
          <div class="brand-logo">স</div>
          <span class="brand-name">Smriti NER</span>
        </div>
        <button type="button" class="nav-toggle" id="nav-toggle" aria-label="Toggle menu" aria-expanded="${mobileMenuOpen}">
          ${mobileMenuOpen ? ICONS.close : ICONS.menu}
        </button>
        <nav class="nav-links ${mobileMenuOpen ? 'open' : ''}">
          ${links.map((l) => `
            <button type="button" class="nav-link ${currentPage === l.id ? 'active' : ''}" data-nav="${l.id}">
              ${l.label}
            </button>
          `).join('')}
          ${state.user.signedIn
            ? `<button type="button" class="nav-link" id="nav-signout">Sign out</button>`
            : `<button type="button" class="btn btn-teal btn-sm" data-nav="auth">Sign in</button>`}
        </nav>
      </div>
    </header>
  `;
}

function render() {
  const app = document.getElementById('app');
  const lang = state.user.language || 'as';
  const sosSub = t(lang, 'sosLabel');

  let pageHtml = '';
  if (currentPage === 'home') pageHtml = renderHome(state, navigate);
  else if (currentPage === 'auth') pageHtml = renderAuth(state, authNotice);
  else if (currentPage === 'profile') pageHtml = renderProfile(state, profileSaved);
  else if (currentPage === 'games') pageHtml = renderGames(state);
  else if (currentPage === 'routine') pageHtml = renderRoutine(state);
  else if (currentPage === 'album') pageHtml = renderAlbum(state);
  else if (currentPage === 'caregiver') pageHtml = renderCaregiver(state, caregiverStatus);
  else if (currentPage === 'about') pageHtml = renderAbout();

  app.innerHTML = `
    ${renderNavbar()}
    ${activeAlarm ? `
      <div class="alarm-banner" role="alert">
        <span style="color: var(--teal); display: flex;">${ICONS.bell}</span>
        <div>
          <div style="font-weight: 700;">${activeAlarm.title}</div>
          <div style="font-size: 13px; color: var(--text-muted);">Routine reminder</div>
        </div>
        <button type="button" class="btn btn-teal btn-sm" id="alarm-done">Done</button>
      </div>
    ` : ''}
    ${sosToast ? `
      <div class="alarm-banner" style="border-color: var(--sos-red);" role="status">
        <span style="color: var(--sos-red); display: flex;">${ICONS.alert}</span>
        <div style="font-weight: 600;">${sosToast}</div>
      </div>
    ` : ''}
    <main>${pageHtml}</main>
    <footer class="site-footer">
      Smriti NER: cognitive wellbeing support built for families across Assam, Meghalaya, Manipur, Mizoram, Nagaland, Tripura, Arunachal Pradesh and Sikkim.<br />
      This platform supports, but never replaces, medical care. Please consult a clinician for diagnosis and treatment.
    </footer>
    ${state.user.signedIn ? `
      <button type="button" class="sos-fab" id="sos-fab" title="Emergency SOS">
        ${ICONS.lifebuoy}
        <span class="sos-fab-title">SOS</span>
        ${sosSub ? `<span class="sos-fab-sub">${sosSub}</span>` : ''}
      </button>
    ` : ''}
  `;

  // Navbar bindings
  const brand = document.getElementById('nav-brand');
  if (brand) brand.addEventListener('click', () => navigate('home'));

  const navToggle = document.getElementById('nav-toggle');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      mobileMenuOpen = !mobileMenuOpen;
      render();
    });
  }

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.getAttribute('data-nav')));
  });

  const signoutBtn = document.getElementById('nav-signout');
  if (signoutBtn) {
    signoutBtn.addEventListener('click', () => {
      state = signOutAccount();
      navigate('home');
    });
  }

  const alarmDone = document.getElementById('alarm-done');
  if (alarmDone && activeAlarm) {
    alarmDone.addEventListener('click', () => {
      const doneId = activeAlarm.id;
      activeAlarm = null;
      updateState((s) => {
        const item = s.routines.find((r) => r.id === doneId);
        if (item) item.done = true;
        updateTodayHeatmap(s);
      });
      render();
    });
  }

  const sosBtn = document.getElementById('sos-fab');
  if (sosBtn) sosBtn.addEventListener('click', triggerSOS);

  // Page-specific bindings
  if (currentPage === 'home') bindHomeEvents(navigate);
  else if (currentPage === 'auth') bindAuthEvents(state, replaceState, navigate, render);
  else if (currentPage === 'profile') {
    bindProfileEvents(state, updateState, (saved) => {
      profileSaved = saved;
      render();
    });
  }
  else if (currentPage === 'games') bindGamesEvents(state, updateState, render);
  else if (currentPage === 'routine') bindRoutineEvents(state, updateState, render, triggerAlarm);
  else if (currentPage === 'album') bindAlbumEvents(state, updateState, render);
  else if (currentPage === 'caregiver') {
    bindCaregiverEvents(state, updateState, (msg) => {
      caregiverStatus = msg;
      render();
    });
  }
}

// Check every 20s for scheduled routine alarms
setInterval(() => {
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const due = state.routines.find((r) => !r.done && r.time === hhmm && !triggeredToday.has(r.id + hhmm));
  if (due) {
    triggeredToday.add(due.id + hhmm);
    triggerAlarm(due);
  }
}, 20000);

render();
