// js/screens/profile.js
import { getState, setState } from '../store.js';
import { navigate }           from '../router.js';
import { avatarHTML, tagBadgeHTML } from '../utils.js';
import { tabBarHTML, activateTab }  from './tabs.js';

export function renderProfile() {
  const { userProfile: p, darkMode } = getState();
  const tags = (p?.lookingFor || []).map(tagBadgeHTML).join(' ');
  const interests = (p?.interests || []).map(i =>
    `<span class="interest-chip">${i}</span>`).join('');

  document.getElementById('app').innerHTML = `
    <div class="screen has-tabs">
      <div class="header">
        <div class="header-left">
          <span class="header-title">Profile</span>
        </div>
        <button class="filter-btn" id="settings-btn">⚙️ Settings</button>
      </div>

      <div class="screen-scroll" style="flex:1">
        <!-- Cover -->
        <div class="profile-cover">
          ${p?.coverURL ? `<img src="${p.coverURL}" alt="cover" />` : ''}
        </div>

        <!-- Hero -->
        <div class="profile-hero">
          <div class="profile-avatar-wrap">
            ${avatarHTML(p?.name || '', p?.photoURL || '', 72)}
          </div>
          <div class="profile-names">
            <div class="profile-name">${p?.name || ''}</div>
            <div class="profile-meta">${p?.department || ''} · ${p?.year || ''}</div>
          </div>
        </div>

        ${tags ? `
        <div class="profile-section">
          <div class="section-label">Looking for</div>
          <div class="tags-wrap">${tags}</div>
        </div>` : ''}

        ${p?.bio ? `
        <div class="profile-section">
          <div class="section-label">About</div>
          <div class="block-text">"${p.bio}"</div>
        </div>` : ''}

        ${p?.icebreaker ? `
        <div class="profile-section">
          <div class="section-label">Icebreaker</div>
          <div class="block-text">"${p.icebreaker}"</div>
        </div>` : ''}

        ${p?.interests?.length ? `
        <div class="profile-section">
          <div class="section-label">Interests</div>
          <div class="interest-wrap">${interests}</div>
        </div>` : ''}

        <div class="profile-section">
          <div class="section-label">Stats</div>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="stat-num">${p?.connections?.length || 0}</div>
              <div class="stat-label">Connections</div>
            </div>
            <div class="stat-card">
              <div class="stat-num">0</div>
              <div class="stat-label">Profile views</div>
            </div>
          </div>
        </div>

        <div class="profile-section" style="border-bottom:none">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:14px;color:var(--text1)">${darkMode ? '☀️ Light mode' : '🌙 Dark mode'}</span>
            <div class="toggle-pill ${darkMode ? 'on' : ''}" id="dark-toggle">
              <div class="toggle-knob"></div>
            </div>
          </div>
        </div>

        <div style="height:20px"></div>
      </div>
    </div>
    ${tabBarHTML('profile')}`;

  activateTab('profile');

  document.getElementById('settings-btn').addEventListener('click', () => navigate('/settings'));
  document.getElementById('dark-toggle').addEventListener('click', () => {
    const next = !getState().darkMode;
    setState({ darkMode: next });
    localStorage.setItem('cipher_dark', JSON.stringify(next));
    document.documentElement.classList.toggle('dark', next);
    renderProfile(); // re-render to update toggle state
  });
}
