import { NER_LANGUAGES } from '../data/languages.js';
import { ICONS } from '../icons.js';

export function renderProfile(state, savedNotice) {
  const { user } = state;
  const initial = (user.name || 'G').trim().charAt(0).toUpperCase();

  return `
    <div class="page-container">
      <div class="profile-card">
        <h1 class="section-title">Profile</h1>
        <p class="section-sub">
          Save the name, photo and language of the person being cared for. This is what the home page will greet them with.
        </p>

        <div class="card">
          <div class="avatar-row">
            ${user.photo
              ? `<img src="${user.photo}" alt="Profile photo" class="avatar-lg" />`
              : `<div class="avatar-lg">${initial}</div>`}
            <div style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <label class="btn btn-white btn-sm" style="cursor: pointer;">
                ${ICONS.camera}
                <span>Choose a photo</span>
                <input type="file" id="profile-photo-input" accept="image/*" style="display: none;" />
              </label>
              <button type="button" id="profile-remove-photo" class="btn-ghost" style="text-decoration: underline; font-size: 14px;">
                Remove
              </button>
            </div>
          </div>

          <form id="profile-form">
            <div class="form-group">
              <label class="form-label" for="prof-name">Name of the person</label>
              <input id="prof-name" class="form-input" type="text" value="${escapeAttr(user.name)}" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="prof-caregiver">Caregiver's name</label>
              <input id="prof-caregiver" class="form-input" type="text" value="${escapeAttr(user.caregiverName)}" />
            </div>

            <div class="form-group">
              <label class="form-label" for="prof-lang">Language shown along with English</label>
              <select id="prof-lang" class="form-select">
                ${NER_LANGUAGES.map((l) => `
                  <option value="${l.code}" ${l.code === user.language ? 'selected' : ''}>${l.label}</option>
                `).join('')}
              </select>
            </div>

            <div style="display: flex; align-items: center; gap: 14px; margin-top: 20px;">
              <button type="submit" class="btn btn-teal">Save profile</button>
              ${savedNotice ? `<span style="color: var(--teal); font-weight: 600; font-size: 14px;">✓ Saved</span>` : ''}
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function bindProfileEvents(state, updateState, rerenderWithSaved) {
  const photoInput = document.getElementById('profile-photo-input');
  if (photoInput) {
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        updateState((s) => {
          s.user.photo = String(reader.result || '');
        });
        rerenderWithSaved(false);
      };
      reader.readAsDataURL(file);
    });
  }

  const removeBtn = document.getElementById('profile-remove-photo');
  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      updateState((s) => {
        s.user.photo = '';
      });
      rerenderWithSaved(false);
    });
  }

  const form = document.getElementById('profile-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('prof-name').value.trim();
      const caregiver = document.getElementById('prof-caregiver').value.trim();
      const language = document.getElementById('prof-lang').value;
      updateState((s) => {
        if (name) s.user.name = name;
        s.user.caregiverName = caregiver;
        s.user.language = language;
      });
      rerenderWithSaved(true);
    });
  }
}

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}
