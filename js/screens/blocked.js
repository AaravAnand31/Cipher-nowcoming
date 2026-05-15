// js/screens/blocked.js
import { getState }      from '../store.js';
import { back }          from '../router.js';
import { fetchBlockedUsers, unblockUser } from '../services/users.js';
import { avatarHTML, toast, confirm }     from '../utils.js';

export async function renderBlocked() {
  const { authUser } = getState();

  document.getElementById('app').innerHTML = `
    <div class="screen">
      <div class="header">
        <button class="back-btn" id="back-btn">←</button>
        <span class="header-title">Blocked users</span>
        <span style="width:28px"></span>
      </div>
      <div id="blocked-area" class="screen-scroll" style="flex:1;padding-top:8px">
        <div class="spinner-center"><div class="spinner spinner-dark"></div></div>
      </div>
    </div>`;

  document.getElementById('back-btn').addEventListener('click', back);

  try {
    const list = await fetchBlockedUsers(authUser.uid);
    renderList(list);
  } catch (e) {
    toast(e.message, 'error');
  }
}

function renderList(list) {
  const area = document.getElementById('blocked-area');
  if (!area) return;

  if (list.length === 0) {
    area.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🚫</div>
        <h3>No blocked users</h3>
        <p>People you block won't be able to see your profile or contact you.</p>
      </div>`;
    return;
  }

  area.innerHTML = list.map(u => `
    <div class="blocked-card" data-uid="${u.uid}" data-name="${u.name}">
      ${avatarHTML(u.name, u.photoURL, 44)}
      <div style="flex:1">
        <div style="font-size:14px;font-weight:500;color:var(--text1)">${u.name}</div>
        <div style="font-size:11px;color:var(--text2);margin-top:2px">${u.department} · ${u.year}</div>
      </div>
      <button class="unblock-btn" data-unblock="${u.uid}">Unblock</button>
    </div>`).join('');

  area.querySelectorAll('[data-unblock]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const uid  = btn.dataset.unblock;
      const name = btn.closest('[data-name]').dataset.name;
      const ok   = await confirm(`Unblock ${name}?`, "They'll be able to see your profile again.");
      if (!ok) return;
      btn.textContent = '...';
      btn.disabled = true;
      await unblockUser(getState().authUser.uid, uid);
      btn.closest('.blocked-card').remove();
      toast(`${name} unblocked.`, 'success');
    });
  });
}
