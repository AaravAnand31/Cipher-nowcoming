// js/router.js
const routes = {};
let currentParams = {};

export function getParams() { return currentParams; }

export function register(path, handler) {
  routes[path] = handler;
}

export function navigate(path) {
  window.location.hash = path;
}

export function back() {
  window.history.back();
}

function dispatch() {
  const hash  = window.location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);

  // Try exact match first
  if (routes[hash]) { currentParams = {}; routes[hash](); return; }

  // Pattern match  e.g. /chatroom/chatId
  for (const pattern of Object.keys(routes)) {
    const pParts = pattern.split('/').filter(Boolean);
    if (pParts.length !== parts.length) continue;
    const params = {};
    let match = true;
    for (let i = 0; i < pParts.length; i++) {
      if (pParts[i].startsWith(':')) {
        params[pParts[i].slice(1)] = decodeURIComponent(parts[i]);
      } else if (pParts[i] !== parts[i]) {
        match = false; break;
      }
    }
    if (match) { currentParams = params; routes[pattern](); return; }
  }

  // 404 → go home
  navigate('/discover');
}

window.addEventListener('hashchange', dispatch);

export function start() { dispatch(); }
