// js/screens/setup.js
import { getState, setState } from '../store.js';
import { updateProfile, uploadPhoto, markProfileDone } from '../services/users.js';
import { fetchUserProfile }   from '../services/auth.js';
import { toast, spinnerHTML, LOOKING, YEARS, OPEN_TO } from '../utils.js';

let step = 1;
let avatarFile = null, coverFile = null;
let lookingFor = [], openTo = ['Everyone'];

export function renderSetup() {
  step = 1; avatarFile = null; coverFile = null;
  lookingFor = []; openTo = ['Everyone'];
  render();
}

function render() {
  const { userProfile: p } = getState();

  document.getElementById('app').innerHTML = `
    <div class="screen">
      <div class="screen-scroll">
        <div class="auth-inner">
          <div style="margin-bottom:8px">
            <div class="logo-text">Set up your profile</div>
            <div class="logo-sub" style="margin-top:4px">${p?.name} · ${p?.year} · ${p?.department}</div>
          </div>

          <div class="setup-steps">
            ${[1,2,3].map(i => `<div class="setup-dot ${step >= i ? 'on' : ''}"></div>`).join('')}
          </div>

          ${step === 1 ? renderStep1() : step === 2 ? renderStep2() : renderStep3()}
        </div>
      </div>
    </div>`;

  bindStep();
}

function renderStep1() {
  return `
    <div class="form-group">
      <div class="section-label">Add your photos</div>
      <div class="cover-picker" id="cover-pick">
        <span class="cover-picker-label" id="cover-label">+ Add cover photo (3:1 ratio)</span>
        <img id="cover-preview" style="display:none" />
      </div>
      <div class="avatar-picker" id="avatar-pick">
        <span class="avatar-picker-label" id="avatar-label">+ Profile photo</span>
        <img id="avatar-preview" style="display:none" />
      </div>
    </div>
    <input type="file" id="cover-file" accept="image/*" style="display:none" />
    <input type="file" id="avatar-file" accept="image/*" style="display:none" />
    <button id="next-btn" class="btn-primary">Next →</button>`;
}

function renderStep2() {
  return `
    <div class="form-group">
      <div class="section-label">Tell people about you</div>
      <label class="form-label">Bio (a few words)</label>
      <textarea id="bio" class="form-input" rows="3" maxlength="160"
        placeholder="e.g. Chess nerd who loves hackathons and late-night coding."></textarea>

      <label class="form-label" style="margin-top:12px">Icebreaker prompt</label>
      <textarea id="icebreaker" class="form-input" rows="2" maxlength="200"
        placeholder="e.g. The one thing I want to build at college is..."></textarea>

      <label class="form-label" style="margin-top:12px">Interests (comma separated)</label>
      <input id="interests" class="form-input" type="text" placeholder="e.g. Chess, Coding, Badminton, Music" />
    </div>
    <div class="btn-row">
      <button id="back-btn" class="btn-outline">← Back</button>
      <button id="next-btn" class="btn-primary">Next →</button>
    </div>`;
}

function renderStep3() {
  return `
    <div class="form-group">
      <div class="section-label">What are you looking for?</div>
      <label class="form-label">I'm here to (pick all that apply)</label>
      <div class="chip-grid" id="looking-chips">
        ${LOOKING.map(l => `<button class="chip ${lookingFor.includes(l) ? 'on' : ''}" data-looking="${l}">${l}</button>`).join('')}
      </div>
      <label class="form-label" style="margin-top:14px">Show me</label>
      <div class="chip-grid" id="opento-chips">
        ${OPEN_TO.map(o => `<button class="chip ${openTo.includes(o) ? 'on' : ''}" data-opento="${o}">${o}</button>`).join('')}
      </div>
    </div>
    <div class="btn-row">
      <button id="back-btn" class="btn-outline">← Back</button>
      <button id="finish-btn" class="btn-primary">Go to Cipher 🎉</button>
    </div>`;
}

// Persist values across steps
let _bio = '', _icebreaker = '', _interests = '';

function bindStep() {
  if (step === 1) {
    document.getElementById('cover-pick').addEventListener('click', () =>
      document.getElementById('cover-file').click());
    document.getElementById('avatar-pick').addEventListener('click', () =>
      document.getElementById('avatar-file').click());

    document.getElementById('cover-file').addEventListener('change', e => {
      coverFile = e.target.files[0];
      if (coverFile) {
        const url = URL.createObjectURL(coverFile);
        document.getElementById('cover-preview').src = url;
        document.getElementById('cover-preview').style.display = 'block';
        document.getElementById('cover-label').style.display = 'none';
      }
    });
    document.getElementById('avatar-file').addEventListener('change', e => {
      avatarFile = e.target.files[0];
      if (avatarFile) {
        const url = URL.createObjectURL(avatarFile);
        document.getElementById('avatar-preview').src = url;
        document.getElementById('avatar-preview').style.display = 'block';
        document.getElementById('avatar-label').style.display = 'none';
      }
    });
    document.getElementById('next-btn').addEventListener('click', () => { step = 2; render(); });
  }

  if (step === 2) {
    // Restore values
    if (_bio)         document.getElementById('bio').value = _bio;
    if (_icebreaker)  document.getElementById('icebreaker').value = _icebreaker;
    if (_interests)   document.getElementById('interests').value = _interests;

    document.getElementById('back-btn').addEventListener('click', () => { step = 1; render(); });
    document.getElementById('next-btn').addEventListener('click', () => {
      _bio         = document.getElementById('bio').value.trim();
      _icebreaker  = document.getElementById('icebreaker').value.trim();
      _interests   = document.getElementById('interests').value.trim();
      if (!_bio) { toast('Add a bio to continue!', 'error'); return; }
      step = 3; render();
    });
  }

  if (step === 3) {
    document.getElementById('looking-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-looking]');
      if (!btn) return;
      const val = btn.dataset.looking;
      if (lookingFor.includes(val)) lookingFor = lookingFor.filter(v => v !== val);
      else lookingFor.push(val);
      btn.classList.toggle('on', lookingFor.includes(val));
    });
    document.getElementById('opento-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-opento]');
      if (!btn) return;
      const val = btn.dataset.opento;
      if (openTo.includes(val)) openTo = openTo.filter(v => v !== val);
      else openTo.push(val);
      btn.classList.toggle('on', openTo.includes(val));
    });

    document.getElementById('back-btn').addEventListener('click', () => { step = 2; render(); });
    document.getElementById('finish-btn').addEventListener('click', handleFinish);
  }
}

async function handleFinish() {
  if (lookingFor.length === 0) { toast('Pick at least one thing you\'re looking for.', 'error'); return; }

  const finBtn = document.getElementById('finish-btn');
  finBtn.disabled = true;
  finBtn.innerHTML = spinnerHTML;

  const { authUser, userProfile: p } = getState();
  const uid = authUser.uid;

  try {
    let photoURL = p?.photoURL || '';
    let coverURL = p?.coverURL || '';

    if (avatarFile) photoURL = await uploadPhoto(uid, avatarFile, 'avatar');
    if (coverFile)  coverURL = await uploadPhoto(uid, coverFile,  'cover');

    await updateProfile(uid, {
      bio:        _bio,
      icebreaker: _icebreaker,
      lookingFor,
      interests:  _interests.split(',').map(i => i.trim()).filter(Boolean),
      openTo,
      photoURL,
      coverURL,
      name:       p?.name,
      year:       p?.year,
      department: p?.department,
    });
    await markProfileDone(uid);

    // Refresh profile in store so AppNavigator redirects
    const updated = await fetchUserProfile(uid);
    setState({ userProfile: updated });
  } catch (e) {
    toast(e.message, 'error');
    finBtn.disabled = false;
    finBtn.textContent = 'Go to Cipher 🎉';
  }
}
