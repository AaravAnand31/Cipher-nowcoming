// js/screens/discover.js
import { getState, setState }         from '../store.js';
import { fetchDiscoverFeed }          from '../services/users.js';
import { sendConnectionRequest }      from '../services/connections.js';
import { toast, avatarHTML, tagBadgeHTML, spinnerHTML, LOOKING, YEARS } from '../utils.js';
import { tabBarHTML, activateTab }    from './tabs.js';

let profiles = [], skipped = new Set(), connected = new Set();

export async function renderDiscover() {
  const { authUser, filters } = getState();

  document.getElementById('app').innerHTML = `
    <div class="screen has-tabs">
      <div class="header">
        <div class="header-left">
          <span class="header-title">Cipher</span>
          <span class="header-sub">Christ University · Ghaziabad</span>
        </div>
        <button class="filter-btn" id="filter-btn">⚙️ <span>Filter</span></button>
      </div>

      <div class="chip-row" id="quick-filters">
        ${['All', ...LOOKING.slice(0, 4)].map(l =>
          `<button class="chip ${filters.lookingFor === l ? 'on' : ''}" data-lf="${l}">${l}</button>`
        ).join('')}
      </div>

      <div id="feed-area" class="screen-scroll" style="flex:1">
        <div class="spinner-center">
          <div class="spinner spinner-dark"></div>
          <p>Finding people on campus...</p>
        </div>
      </div>
    </div>
    ${tabBarHTML('discover')}`;

  activateTab('discover');
  loadFeed();

  document.getElementById('quick-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-lf]');
    if (!btn) return;
    const val = btn.dataset.lf;
    setState(s => ({ filters: { ...s.filters, lookingFor: val } }));
    document.querySelectorAll('#quick-filters .chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
    skipped = new Set(); connected = new Set();
    loadFeed();
  });

  document.getElementById('filter-btn').addEventListener('click', openFilterSheet);
}

async function loadFeed() {
  const area = document.getElementById('feed-area');
  if (!area) return;
  area.innerHTML = `<div class="spinner-center"><div class="spinner spinner-dark"></div><p>Finding people on campus...</p></div>`;

  const { authUser, filters } = getState();
  try {
    profiles = await fetchDiscoverFeed(authUser, filters);
    renderFeed();
  } catch (e) {
    area.innerHTML = `<div class="empty-state"><p>${e.message}</p></div>`;
  }
}

function renderFeed() {
  const area = document.getElementById('feed-area');
  if (!area) return;
  const visible = profiles.filter(p => !skipped.has(p.uid) && !connected.has(p.uid));

  if (visible.length === 0) {
    area.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🧭</div>
        <h3>You've seen everyone!</h3>
        <p>Check back tomorrow — new students join every day.</p>
        <button class="btn-primary" id="refresh-btn" style="margin-top:20px;width:auto;padding:12px 28px">
          Refresh
        </button>
      </div>`;
    document.getElementById('refresh-btn')?.addEventListener('click', () => {
      skipped = new Set(); connected = new Set();
      loadFeed();
    });
    return;
  }

  area.innerHTML = `<div style="padding:14px 0 20px">${visible.map(p => cardHTML(p)).join('')}</div>`;

  area.querySelectorAll('[data-skip]').forEach(btn => {
    btn.addEventListener('click', () => {
      skipped.add(btn.dataset.skip);
      renderFeed();
    });
  });

  area.querySelectorAll('[data-connect]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const uid = btn.dataset.connect;
      const orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span>`;
      try {
        await sendConnectionRequest(getState().authUser.uid, uid);
        connected.add(uid);
        toast('Connection request sent! 🤝', 'success');
        renderFeed();
      } catch (e) {
        toast(e.message, 'error');
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    });
  });
}

function cardHTML(p) {
  const interests = (p.interests || []).slice(0, 4)
    .map(i => `<span class="interest-chip">${i}</span>`).join('');
  const tags = (p.lookingFor || []).map(tagBadgeHTML).join(' ');

  return `
    <div class="discover-card">
      <div class="card-cover">
        ${p.coverURL ? `<img src="${p.coverURL}" alt="cover" />` : ''}
        <div class="year-badge">${p.year} · ${p.department}</div>
      </div>
      <div style="display:flex;align-items:flex-end">
        <div class="avatar-overlap">
          ${avatarHTML(p.name, p.photoURL, 62)}
        </div>
      </div>
      <div class="card-body">
        <div class="card-name">${p.name}</div>
        <div class="card-meta">${p.department} · ${p.year}</div>
        <div class="tags-wrap">${tags}</div>
        ${p.icebreaker ? `<div class="icebreaker"><b>Icebreaker:</b> "${p.icebreaker}"</div>` :
          p.bio       ? `<div class="icebreaker">"${p.bio}"</div>` : ''}
        <div class="interest-wrap" style="margin-top:8px">${interests}</div>
      </div>
      <div class="card-actions">
        <button class="btn-skip" data-skip="${p.uid}">✕  Skip</button>
        <button class="btn-connect" data-connect="${p.uid}">♡  Connect</button>
      </div>
    </div>`;
}

function openFilterSheet() {
  const { filters } = getState();
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `
    <div class="bottom-sheet">
      <div class="sheet-title">Filter people</div>
      <div class="form-label">Year</div>
      <div class="chip-grid" id="f-year">
        ${['All', ...YEARS].map(y =>
          `<button class="chip ${filters.year === y ? 'on' : ''}" data-y="${y}">${y}</button>`
        ).join('')}
      </div>
      <div class="form-label" style="margin-top:14px">Looking for</div>
      <div class="chip-grid" id="f-look">
        ${['All', ...LOOKING].map(l =>
          `<button class="chip ${filters.lookingFor === l ? 'on' : ''}" data-l="${l}">${l}</button>`
        ).join('')}
      </div>
      <button class="btn-primary" id="apply-filter" style="margin-top:22px">Apply filters</button>
    </div>`;

  document.body.appendChild(overlay);
  let yr = filters.year, lf = filters.lookingFor;

  overlay.querySelector('#f-year').addEventListener('click', e => {
    const btn = e.target.closest('[data-y]');
    if (!btn) return;
    yr = btn.dataset.y;
    overlay.querySelectorAll('#f-year .chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
  });
  overlay.querySelector('#f-look').addEventListener('click', e => {
    const btn = e.target.closest('[data-l]');
    if (!btn) return;
    lf = btn.dataset.l;
    overlay.querySelectorAll('#f-look .chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
  });
  overlay.querySelector('#apply-filter').addEventListener('click', () => {
    setState(s => ({ filters: { ...s.filters, year: yr, lookingFor: lf } }));
    overlay.remove();
    skipped = new Set(); connected = new Set();
    loadFeed();
  });
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
}
