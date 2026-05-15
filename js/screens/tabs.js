// js/screens/tabs.js  –  shared tab bar used by all main screens
import { navigate } from '../router.js';
import { getState } from '../store.js';

export function tabBarHTML(active) {
  const { pendingCount } = getState();
  const tabs = [
    { id: 'discover',  icon: '🧭', label: 'Discover', path: '/discover' },
    { id: 'chats',     icon: '💬', label: 'Chats',    path: '/chats' },
    { id: 'requests',  icon: '🔔', label: 'Requests', path: '/requests' },
    { id: 'profile',   icon: '👤', label: 'Profile',  path: '/profile' },
  ];

  return `
    <nav class="tab-bar">
      ${tabs.map(t => `
        <div class="tab-item ${active === t.id ? 'active' : ''}" data-tab-nav="${t.path}">
          <span class="tab-icon">${t.icon}</span>
          <span class="tab-label">${t.label}</span>
          ${t.id === 'requests' && pendingCount > 0 ? `<span class="tab-badge">${pendingCount}</span>` : ''}
        </div>`).join('')}
    </nav>`;
}

export function activateTab(active) {
  // Bind navigation after render
  requestAnimationFrame(() => {
    document.querySelectorAll('[data-tab-nav]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.tabNav));
    });
  });
}
