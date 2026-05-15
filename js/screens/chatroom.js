// js/screens/chatroom.js
import { getState }    from '../store.js';
import { listenMessages, sendMessage, markMessagesRead } from '../services/chat.js';
import { blockUser }   from '../services/users.js';
import { getParams, back } from '../router.js';
import { avatarHTML, toast, confirm } from '../utils.js';

let unsub = null;

export function renderChatroom() {
  const { chatId }  = getParams();
  const otherUser   = JSON.parse(sessionStorage.getItem('chatroom_user') || 'null');
  const { authUser } = getState();

  if (!otherUser) { back(); return; }

  document.getElementById('app').innerHTML = `
    <div class="chatroom">
      <div class="chatroom-header">
        <button class="back-btn" id="back-btn">←</button>
        ${avatarHTML(otherUser.name, otherUser.photoURL, 36)}
        <div class="chatroom-info">
          <div class="chatroom-name">${otherUser.name}</div>
          <div class="chatroom-sub">${otherUser.year} · ${otherUser.department}</div>
        </div>
        <button class="more-btn" id="more-btn">⋯</button>
      </div>

      <div class="messages" id="messages"></div>

      <div class="input-bar">
        <textarea class="msg-input" id="msg-input"
          placeholder="Type a message..." rows="1" maxlength="500"></textarea>
        <button class="send-btn" id="send-btn" disabled>↑</button>
      </div>
    </div>`;

  // Back
  document.getElementById('back-btn').addEventListener('click', back);

  // More menu → block
  document.getElementById('more-btn').addEventListener('click', async () => {
    const ok = await confirm(`Block ${otherUser.name}?`,
      "They won't be able to see your profile or message you. You can unblock them in Settings.");
    if (!ok) return;
    await blockUser(authUser.uid, otherUser.uid);
    toast(`${otherUser.name} blocked.`);
    back();
  });

  // Input auto-resize & send button enable
  const input   = document.getElementById('msg-input');
  const sendBtn = document.getElementById('send-btn');

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    sendBtn.disabled = !input.value.trim();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendBtn.click(); }
  });

  // Send
  sendBtn.addEventListener('click', async () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;
    try {
      await sendMessage(chatId, authUser.uid, text);
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Messages listener
  if (unsub) unsub();
  unsub = listenMessages(chatId, msgs => {
    renderMessages(msgs, authUser.uid);
    markMessagesRead(chatId, authUser.uid).catch(() => {});
  });
}

function renderMessages(msgs, myUid) {
  const el = document.getElementById('messages');
  if (!el) return;

  el.innerHTML = msgs.map(m => {
    const isMe = m.senderUid === myUid;
    const time  = m.createdAt?.toDate
      ? m.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '';
    return `
      <div class="msg-wrap ${isMe ? 'me' : 'them'}">
        <div class="bubble ${isMe ? 'me' : 'them'}">${escapeHtml(m.text)}</div>
        <div class="msg-time">${time}</div>
      </div>`;
  }).join('');

  el.scrollTop = el.scrollHeight;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#039;').replace(/\n/g,'<br>');
}
