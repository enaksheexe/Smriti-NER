import { NER_LANGUAGES, t } from '../data/languages.js';
import { ICONS } from '../icons.js';
import { createAccount, signInAccount, signInWithGoogle } from '../store.js';

let authMode = 'create'; // 'create' or 'signin'
let showPassword = false;
let authError = '';
let selectedLang = 'as';

export function renderAuth(state, notice = '') {
  const lang = selectedLang || state.user.language || 'as';
  const welcomeSub = t(lang, 'welcomeBack');

  return `
    <div class="page-container">
      <div class="card auth-wrap">
        <h1 class="section-title" style="margin-bottom: 4px;">
          ${authMode === 'create' ? 'Create your family account' : 'Welcome back'}
        </h1>
        ${welcomeSub ? `<div class="bilingual-sub" style="margin-bottom: 10px;">${welcomeSub}</div>` : ''}
        <p class="card-text" style="margin-bottom: 20px;">
          Sign in to keep the daily routine, reminders and progress saved locally on this device.
        </p>

        ${notice ? `<div class="warm-banner" style="margin-bottom: 16px;">${escapeHtml(notice)}</div>` : ''}
        ${authError ? `<div class="warm-banner" style="margin-bottom: 16px; border: 1px solid var(--sos-red); color: var(--sos-red);">${escapeHtml(authError)}</div>` : ''}

        <div class="form-group">
          <label class="form-label" for="auth-language">Which language should we show along with English?</label>
          <select id="auth-language" class="form-select">
            ${NER_LANGUAGES.map((l) => `
              <option value="${l.code}" ${l.code === lang ? 'selected' : ''}>${l.label}</option>
            `).join('')}
          </select>
        </div>

        <button type="button" class="btn btn-white" id="auth-google" style="width: 100%; margin-top: 6px;">
          <span>G</span>
          <span>Continue with Google</span>
        </button>

        <div class="divider-line">or use email</div>

        <form id="auth-form">
          ${authMode === 'create' ? `
            <div class="form-group">
              <label class="form-label" for="auth-name">Name of the person using the app</label>
              <input id="auth-name" class="form-input" type="text" placeholder="e.g. Gauri" required />
            </div>
          ` : ''}

          <div class="form-group">
            <label class="form-label" for="auth-email">Email</label>
            <input id="auth-email" class="form-input" type="email" placeholder="name@example.com" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="auth-password">Password</label>
            <div class="password-wrap">
              <input id="auth-password" class="form-input" type="${showPassword ? 'text' : 'password'}" placeholder="Enter password" required />
              <button type="button" class="password-toggle" id="toggle-pw" aria-label="Toggle password visibility">
                ${showPassword ? ICONS.eyeOff : ICONS.eye}
              </button>
            </div>
          </div>

          <button type="submit" class="btn btn-teal" style="width: 100%; margin-top: 6px;">
            ${authMode === 'create' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p style="text-align: center; margin-top: 16px; font-size: 14px; color: var(--text-body);">
          ${authMode === 'create'
            ? `Already have an account? <button type="button" id="switch-auth-mode" class="btn-ghost" style="text-decoration: underline; font-weight: 700;">Sign in</button>`
            : `New to Smriti NER? <button type="button" id="switch-auth-mode" class="btn-ghost" style="text-decoration: underline; font-weight: 700;">Create account</button>`}
        </p>
      </div>
    </div>
  `;
}

export function bindAuthEvents(state, replaceState, navigate, rerender) {
  const langSelect = document.getElementById('auth-language');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      selectedLang = e.target.value;
      rerender();
    });
  }

  const togglePw = document.getElementById('toggle-pw');
  if (togglePw) {
    togglePw.addEventListener('click', () => {
      showPassword = !showPassword;
      rerender();
    });
  }

  const switchBtn = document.getElementById('switch-auth-mode');
  if (switchBtn) {
    switchBtn.addEventListener('click', () => {
      authError = '';
      authMode = authMode === 'create' ? 'signin' : 'create';
      rerender();
    });
  }

  const googleBtn = document.getElementById('auth-google');
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      authError = '';
      const res = signInWithGoogle({ language: selectedLang });
      if (res.ok) {
        replaceState(res.state);
        navigate('home');
      }
    });
  }

  const form = document.getElementById('auth-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      authError = '';
      const nameInput = document.getElementById('auth-name');
      const email = document.getElementById('auth-email').value.trim();
      const password = document.getElementById('auth-password').value;

      if (authMode === 'create') {
        const name = nameInput ? nameInput.value.trim() : '';
        const res = createAccount({ name, email, password, language: selectedLang });
        if (!res.ok) {
          authError = res.error;
          rerender();
          return;
        }
        replaceState(res.state);
        navigate('home');
      } else {
        const res = signInAccount({ email, password });
        if (!res.ok) {
          authError = res.error;
          rerender();
          return;
        }
        replaceState(res.state);
        navigate('home');
      }
    });
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
