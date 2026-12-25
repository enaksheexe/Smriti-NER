import { t } from '../data/languages.js';
import { speakAloud } from '../voice.js';
import { ICONS } from '../icons.js';

let pendingPhotoData = '';

export function renderAlbum(state) {
  const lang = state.user.language || 'as';
  const sub = t(lang, 'memoryAlbum');

  return `
    <div class="page-container">
      <h1 class="section-title">Memory Album</h1>
      ${sub ? `<div class="bilingual-sub" style="margin-bottom: 8px;">${sub}</div>` : ''}
      <p class="section-sub">
        Add the faces, places and moments that matter. Go through a few together each day; reminiscence is one of the kindest forms of therapy. Everything stays on this device.
      </p>

      <div class="card">
        <form id="album-form">
          <div class="word-grid" style="margin-top: 0;">
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label" for="mem-title">Who or what is this?</label>
              <input id="mem-title" class="form-input" type="text" placeholder="e.g. Runu, my daughter" required />
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label" for="mem-relation">Relation or place</label>
              <input id="mem-relation" class="form-input" type="text" placeholder="e.g. Daughter, Shillong" />
            </div>
          </div>

          <div class="form-group" style="margin-top: 14px;">
            <label class="form-label" for="mem-story">A story to read aloud</label>
            <textarea id="mem-story" class="form-textarea" rows="3" placeholder="A short memory in simple sentences."></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Photo (optional)</label>
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label class="btn btn-white btn-sm" style="cursor: pointer;">
                ${ICONS.camera}
                <span>Choose photo</span>
                <input type="file" id="mem-photo" accept="image/*" style="display: none;" />
              </label>
              <span id="mem-photo-status" style="font-size: 13px; color: var(--text-muted);">
                ${pendingPhotoData ? 'Photo ready' : 'No photo selected'}
              </span>
            </div>
          </div>

          <button type="submit" class="btn btn-teal">Save memory</button>
        </form>
      </div>

      <div class="album-grid">
        ${state.memories.length === 0 ? `
          <div class="card" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">
            No memories saved yet. Add a family face, place, or story above.
          </div>
        ` : state.memories.map((m) => `
          <div class="album-card">
            <div class="album-photo">
              ${m.photo ? `<img src="${m.photo}" alt="${escapeHtml(m.title)}" />` : ICONS.leaf}
            </div>
            <div class="album-body">
              <h3 class="card-title" style="margin-bottom: 2px;">${escapeHtml(m.title)}</h3>
              <div style="color: var(--terracotta); font-size: 13.5px; font-weight: 600; margin-bottom: 10px;">
                ${escapeHtml(m.relation)}
              </div>
              <p class="card-text" style="margin-bottom: 16px; flex: 1;">${escapeHtml(m.story)}</p>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                <button type="button" class="btn-ghost" data-read-memory="${m.id}" style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; color: var(--teal); font-weight: 600;">
                  ${ICONS.volume}
                  <span>Read aloud</span>
                </button>
                <button type="button" class="btn-ghost" data-remove-memory="${m.id}" style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; color: var(--text-muted);">
                  ${ICONS.trash}
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function bindAlbumEvents(state, updateState, rerender) {
  const photoInput = document.getElementById('mem-photo');
  if (photoInput) {
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        pendingPhotoData = String(reader.result || '');
        const status = document.getElementById('mem-photo-status');
        if (status) status.textContent = file.name;
      };
      reader.readAsDataURL(file);
    });
  }

  const form = document.getElementById('album-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('mem-title').value.trim();
      const relation = document.getElementById('mem-relation').value.trim();
      const story = document.getElementById('mem-story').value.trim();
      if (!title) return;
      updateState((s) => {
        s.memories.unshift({
          id: 'm' + Date.now(),
          title,
          relation: relation || 'Family memory',
          story: story || 'A cherished moment together.',
          photo: pendingPhotoData
        });
      });
      pendingPhotoData = '';
      rerender();
    });
  }

  document.querySelectorAll('[data-read-memory]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-read-memory');
      const m = state.memories.find((item) => item.id === id);
      if (m) speakAloud(`${m.title}. ${m.relation}. ${m.story}`, state.user.language);
    });
  });

  document.querySelectorAll('[data-remove-memory]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove-memory');
      updateState((s) => {
        s.memories = s.memories.filter((item) => item.id !== id);
      });
      rerender();
    });
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
