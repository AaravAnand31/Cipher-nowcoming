// js/utils.js

// ── Toast ──────────────────────────────────────────────────────────
export function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ── Avatar HTML ────────────────────────────────────────────────────
export function avatarHTML(name = '', photoURL = '', size = 46) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??';
  const fontSize = Math.round(size * 0.34);
  if (photoURL) {
    return `<div class="avatar" style="width:${size}px;height:${size}px;">
      <img src="${photoURL}" alt="${name}" />
    </div>`;
  }
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${fontSize}px">
    <span class="avatar-initials">${initials}</span>
  </div>`;
}

// ── Tag Colors ─────────────────────────────────────────────────────
export const TAG_COLORS = {
  'Make friends':    { bg: '#EAF3DE', text: '#27500A' },
  'Project partner': { bg: '#EAF3DE', text: '#27500A' },
  'Study buddy':     { bg: '#E6F1FB', text: '#0C447C' },
  'Mentor / learn':  { bg: '#FAECE7', text: '#712B13' },
  'Chai & chat':     { bg: '#EAF3DE', text: '#27500A' },
  'Startup ideas':   { bg: '#EEEDFE', text: '#3C3489' },
  default:           { bg: '#EAF3DE', text: '#27500A' },
};

export function tagBadgeHTML(label) {
  const c = TAG_COLORS[label] || TAG_COLORS.default;
  return `<span class="tag-badge" style="background:${c.bg};color:${c.text}">${label}</span>`;
}

// ── Theme data ─────────────────────────────────────────────────────
export const YEARS   = ['1st year', '2nd year', '3rd year', 'Final year', 'PG'];
export const LOOKING = ['Make friends', 'Project partner', 'Study buddy', 'Mentor / learn', 'Chai & chat', 'Startup ideas'];
export const OPEN_TO = ['Everyone', 'Same year', 'Seniors only', 'Juniors only'];

// ── Time ago ───────────────────────────────────────────────────────
export function timeAgo(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ── Spinner ────────────────────────────────────────────────────────
export const spinnerHTML = `<span class="spinner"></span>`;
export const spinnerDarkHTML = `<span class="spinner spinner-dark"></span>`;

// ── Confirm dialog (replacing Alert.alert) ─────────────────────────
export function confirm(title, message) {
  return new Promise(resolve => {
    const el = document.createElement('div');
    el.className = 'overlay';
    el.innerHTML = `
      <div class="bottom-sheet" style="max-width:480px">
        <div class="sheet-title">${title}</div>
        <p style="font-size:14px;color:var(--text2);margin-bottom:24px;line-height:1.5">${message}</p>
        <div style="display:flex;gap:10px">
          <button class="btn-outline" id="c-cancel" style="flex:1;padding:12px">Cancel</button>
          <button class="btn-primary" id="c-ok" style="flex:2;margin-top:0">Confirm</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('#c-cancel').onclick = () => { el.remove(); resolve(false); };
    el.querySelector('#c-ok').onclick     = () => { el.remove(); resolve(true); };
    el.onclick = e => { if (e.target === el) { el.remove(); resolve(false); } };
  });
}
