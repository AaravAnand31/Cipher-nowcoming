// js/store.js  –  tiny reactive store
const listeners = {};

const state = {
  authUser:     null,
  userProfile:  null,
  authLoading:  true,
  darkMode:     JSON.parse(localStorage.getItem('cipher_dark') || 'false'),
  pendingCount: 0,
  chats:        null,
  filters:      { year: 'All', lookingFor: 'All' },
};

export function getState() { return state; }

export function setState(patch) {
  Object.assign(state, typeof patch === 'function' ? patch(state) : patch);
  const keys = Object.keys(typeof patch === 'function' ? patch(state) : patch);
  keys.forEach(k => {
    (listeners[k] || []).forEach(fn => fn(state[k], state));
  });
  (listeners['*'] || []).forEach(fn => fn(state));
}

export function subscribe(key, fn) {
  if (!listeners[key]) listeners[key] = [];
  listeners[key].push(fn);
  return () => { listeners[key] = listeners[key].filter(f => f !== fn); };
}

// Apply dark mode on boot
if (state.darkMode) document.documentElement.classList.add('dark');
