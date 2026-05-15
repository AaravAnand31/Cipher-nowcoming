// js/screens/requests.js
import { getState, setState }  from '../store.js';
import { listenPendingRequests, acceptConnectionRequest, rejectConnectionRequest }
  from '../services/connections.js';
import { navigate }  from '../router.js';
import { avatarHTML, tagBadgeHTML, spinnerHTML, toast } from '../utils.js';
import { tabBarHTML, activateTab } from './tabs.js';

let unsub = null;

export function renderRequests() {
  const { authUser } = getState();

  document.getElementById('app').innerHTML = `
    <div class="screen has-tabs">
      <div class="header">
        <div class="header-left">
          <span class="header-title">Requests</span>
          <span class="header-sub" id="req-sub">Loading...</span>
        </div>
      </div>
      <div id="requests-area" class="screen-scroll" style="flex:1;padding-top:8px">
        <div class="spinner-center"><div class="spinner spinner-dark"></div></div>
      </div>
    </div>
    ${tabBarHTML('requests')}`;

  activateTab('requests');

  if (unsub) unsub();
  unsub = listenPendingRequests(authUser.uid, reqs => {
    setState({ pendingCount: reqs.length });
    const sub = document.getElementById('req-sub');
    if (sub) sub.textContent = reqs.length > 0 ? `${reqs.length} pending` : 'No pending requests';
    renderList(reqs);
  });
}

function renderList(reqs) {
  const area = document.getElementById('requests-area');
  if (!area) return;

  if (reqs.length === 0) {
    area.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🔔</div>
        <h3>No requests yet</h3>
        <p>When someone sends you a connect request, it'll appear here.</p>
      </div>`;
    return;
  }

  area.innerHTML = `<div style="padding:0 0 20px">
    ${reqs.map(req => {
      const u = req.fromUser;
      const tags = (u.lookingFor || []).map(tagBadgeHTML).join(' ');
      return `
        <div class="request-card" data-reqid="${req.requestId}"
          data-from="${req.fromUid}" data-to="${req.toUid}"
          data-user='${JSON.stringify({ uid: u.uid, name: u.name, photoURL: u.photoURL, year: u.year, department: u.department }).replace(/'/g,'&#39;')}'>
          <div class="request-top">
            ${avatarHTML(u.name, u.photoURL, 52)}
            <div class="request-info">
              <div class="request-name">${u.name}</div>
              <div class="request-meta">${u.department} · ${u.year}</div>
              ${u.bio ? `<div class="request-bio">"${u.bio}"</div>` : ''}
            </div>
          </div>
          <div class="tags-wrap" style="margin-top:8px">${tags}</div>
          <div class="request-actions">
            <button class="btn-decline" data-action="decline">✕ Decline</button>
            <button class="btn-accept"  data-action="accept">✓ Accept</button>
          </div>
        </div>`;
    }).join('')}
  </div>`;

  area.querySelectorAll('.request-card').forEach(card => {
    card.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const action = btn.dataset.action;
        const reqId  = card.dataset.reqid;
        const from   = card.dataset.from;
        const to     = card.dataset.to;
        const user   = JSON.parse(card.dataset.user.replace(/&#39;/g,"'"));

        btn.disabled = true;
        const orig = btn.innerHTML;
        btn.innerHTML = `<span class="spinner"></span>`;

        try {
          if (action === 'accept') {
            const chatId = await acceptConnectionRequest(reqId, from, to);
            toast('Connected! 🎉', 'success');
            sessionStorage.setItem('chatroom_user', JSON.stringify(user));
            navigate(`/chatroom/${chatId}`);
          } else {
            await rejectConnectionRequest(reqId);
            card.remove();
          }
        } catch (e) {
          toast(e.message, 'error');
          btn.disabled = false;
          btn.innerHTML = orig;
        }
      });
    });
  });
}
