// js/screens/chats.js
import { getState, setState }  from '../store.js';
import { listenUserChats }     from '../services/chat.js';
import { navigate }            from '../router.js';
import { avatarHTML, timeAgo } from '../utils.js';
import { tabBarHTML, activateTab } from './tabs.js';

let unsub = null;

export function renderChats() {
  const { authUser, chats } = getState();

  document.getElementById('app').innerHTML = `
    <div class="screen has-tabs">
      <div class="header">
        <div class="header-left">
          <span class="header-title">Chats</span>
          <span class="header-sub">Your connections</span>
        </div>
      </div>
      <div id="chats-area" class="screen-scroll" style="flex:1;padding-top:8px">
        ${chats === null ? '<div class="spinner-center"><div class="spinner spinner-dark"></div></div>' : renderList(chats)}
      </div>
    </div>
    ${tabBarHTML('chats')}`;

  activateTab('chats');

  // Start live listener
  if (unsub) unsub();
  unsub = listenUserChats(authUser.uid, list => {
    setState({ chats: list });
    const area = document.getElementById('chats-area');
    if (area) area.innerHTML = renderList(list);
    bindChatItems();
  });

  bindChatItems();
}

function renderList(chats) {
  if (!chats || chats.length === 0) return `
    <div class="empty-state">
      <div class="emoji">💬</div>
      <h3>No chats yet</h3>
      <p>Accept a connection request or send one — when both sides connect, chat opens automatically!</p>
    </div>`;

  return chats.map(c => {
    const u = c.otherUser;
    return `
      <div class="chat-item" data-chatid="${c.chatId}" data-user='${JSON.stringify({
        uid: u.uid, name: u.name, photoURL: u.photoURL,
        year: u.year, department: u.department
      }).replace(/'/g, '&#39;')}'>
        ${avatarHTML(u.name, u.photoURL, 48)}
        <div class="chat-info">
          <div class="chat-name">${u.name}</div>
          <div class="chat-prev">${c.lastMessage || 'Say hi 👋'}</div>
        </div>
        <div class="chat-time">${timeAgo(c.lastMessageAt)}</div>
      </div>`;
  }).join('');
}

function bindChatItems() {
  document.querySelectorAll('.chat-item').forEach(el => {
    el.addEventListener('click', () => {
      const chatId = el.dataset.chatid;
      const user   = JSON.parse(el.dataset.user.replace(/&#39;/g, "'"));
      sessionStorage.setItem('chatroom_user', JSON.stringify(user));
      navigate(`/chatroom/${chatId}`);
    });
  });
}
