// js/screens/settings.js
import { getState, setState } from '../store.js';
import { navigate, back }     from '../router.js';
import { logoutUser }         from '../services/auth.js';
import { avatarHTML, toast, confirm } from '../utils.js';

export function renderSettings() {
  const { userProfile: p, darkMode } = getState();
  const initials = (p?.name || '').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || '??';

  const rows = [
    { label: 'Blocked users',         icon: '🚫', action: 'blocked' },
    { label: 'Edit profile',          icon: '✏️',  action: 'edit-profile' },
    { label: darkMode ? 'Light mode' : 'Dark mode', icon: darkMode ? '☀️' : '🌙', action: 'dark' },
    { label: 'Notification settings', icon: '🔔', action: 'notif' },
    { label: 'Privacy policy',        icon: '📋', action: 'privacy' },
    { label: 'About Cipher',          icon: 'ℹ️',  action: 'about' },
  ];

  document.getElementById('app').innerHTML = `
    <div class="screen">
      <div class="header">
        <button class="back-btn" id="back-btn">←</button>
        <span class="header-title">Settings</span>
        <span style="width:28px"></span>
      </div>

      <div class="screen-scroll" style="flex:1;padding-bottom:40px">
        <div class="account-card">
          ${avatarHTML(p?.name || '', p?.photoURL || '', 52)}
          <div>
            <div class="account-name">${p?.name || ''}</div>
            <div class="account-email">${p?.email || ''}</div>
          </div>
        </div>

        <div class="settings-group">
          ${rows.map((r, i) => `
            <div class="settings-row" data-action="${r.action}">
              <span class="settings-icon">${r.icon}</span>
              <span class="settings-label">${r.label}</span>
              ${r.action === 'dark'
                ? `<div class="toggle-pill ${darkMode ? 'on' : ''}"><div class="toggle-knob"></div></div>`
                : `<span class="settings-arrow">›</span>`}
            </div>`).join('')}
        </div>

        <button class="btn-danger" id="signout-btn">Sign out</button>

        <div class="settings-footer">Cipher · Christ University Ghaziabad</div>
      </div>
    </div>`;

  document.getElementById('back-btn').addEventListener('click', back);

  document.querySelectorAll('[data-action]').forEach(el => {
    el.addEventListener('click', async () => {
      const a = el.dataset.action;
      if (a === 'blocked')      navigate('/blocked');
      if (a === 'dark') {
        const next = !getState().darkMode;
        setState({ darkMode: next });
        localStorage.setItem('cipher_dark', JSON.stringify(next));
        document.documentElement.classList.toggle('dark', next);
        renderSettings();
      }
      if (a === 'edit-profile') toast('Edit profile coming soon!');
      if (a === 'notif')        toast('Notification settings coming soon!');
      if (a === 'privacy')      toast('Privacy policy coming soon!');
      if (a === 'about')        toast('Cipher v1.0 · Built for Christ (Deemed to be) University, Ghaziabad.');
    });
  });

  document.getElementById('signout-btn').addEventListener('click', async () => {
    const ok = await confirm('Sign out', 'Are you sure you want to sign out?');
    if (!ok) return;
    await logoutUser();
    // app.js auth listener will redirect to login
  });
}
