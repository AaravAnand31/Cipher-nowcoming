// js/app.js  –  Entry point
import { getState, setState } from './store.js';
import { listenAuth, fetchUserProfile }  from './services/auth.js';
import { listenPendingRequests }          from './services/connections.js';
import { register, start, navigate }     from './router.js';

import { renderLogin }    from './screens/login.js';
import { renderRegister } from './screens/register.js';
import { renderSetup }    from './screens/setup.js';
import { renderDiscover } from './screens/discover.js';
import { renderChats }    from './screens/chats.js';
import { renderChatroom } from './screens/chatroom.js';
import { renderRequests } from './screens/requests.js';
import { renderProfile }  from './screens/profile.js';
import { renderSettings } from './screens/settings.js';
import { renderBlocked }  from './screens/blocked.js';

// ── Route guards ───────────────────────────────────────────────────
function requireAuth(fn) {
  return () => {
    const { authUser, userProfile } = getState();
    if (!authUser) { navigate('/login'); return; }
    if (!userProfile?.profileDone) { navigate('/setup'); return; }
    fn();
  };
}

function requireGuest(fn) {
  return () => {
    const { authUser, userProfile } = getState();
    if (authUser && userProfile?.profileDone) { navigate('/discover'); return; }
    fn();
  };
}

// ── Register routes ────────────────────────────────────────────────
register('/login',            requireGuest(renderLogin));
register('/register',         requireGuest(renderRegister));
register('/setup',            () => {
  const { authUser } = getState();
  if (!authUser) { navigate('/login'); return; }
  renderSetup();
});
register('/discover',         requireAuth(renderDiscover));
register('/chats',            requireAuth(renderChats));
register('/chatroom/:chatId', requireAuth(renderChatroom));
register('/requests',         requireAuth(renderRequests));
register('/profile',          requireAuth(renderProfile));
register('/settings',         requireAuth(renderSettings));
register('/blocked',          requireAuth(renderBlocked));
register('/',                 () => navigate('/discover'));

// ── Auth listener ──────────────────────────────────────────────────
let unsubRequests = null;

listenAuth(async (user) => {
  try {
    setState({ authUser: user });

    if (user) {
      const profile = await fetchUserProfile(user.uid);
      setState({ userProfile: profile });

      // Live badge counter for pending requests
      if (unsubRequests) unsubRequests();
      unsubRequests = listenPendingRequests(user.uid, reqs => {
        setState({ pendingCount: reqs.length });
      });

      // Route to correct place
      if (!profile?.profileDone) {
        navigate('/setup');
      } else {
        const hash = window.location.hash.slice(1);
        const isAuthPage = !hash || hash === '/' || hash === '/login' || hash === '/register';
        if (isAuthPage) navigate('/discover');
        else start();
      }

    } else {
      setState({ userProfile: null, pendingCount: 0, chats: null });
      if (unsubRequests) { unsubRequests(); unsubRequests = null; }
      navigate('/login');
    }

  } catch (err) {
    console.error('Cipher boot error:', err);
    navigate('/login');
  }
});

// Safety fallback: if Firebase takes >8s, show login anyway
setTimeout(() => {
  const app = document.getElementById('app');
  if (app && app.querySelector('.splash')) {
    console.warn('Firebase timeout – falling back to login');
    navigate('/login');
  }
}, 8000);
