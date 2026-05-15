// js/services/chat.js
import {
  collection, doc, addDoc, updateDoc,
  query, orderBy, onSnapshot, getDocs,
  serverTimestamp, getDoc, where,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../firebase.js';

export function getChatId(uid1, uid2) {
  return [uid1, uid2].sort().join('_');
}

export async function sendMessage(chatId, senderUid, text) {
  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    senderUid,
    text:      text.trim(),
    createdAt: serverTimestamp(),
    readBy:    [senderUid],
  });
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage:   text.trim(),
    lastMessageAt: serverTimestamp(),
    lastSenderUid: senderUid,
  });
}

export function listenMessages(chatId, callback) {
  return onSnapshot(
    query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc')),
    snap => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

export function listenUserChats(myUid, callback) {
  return onSnapshot(
    query(collection(db, 'chats'), where('participants', 'array-contains', myUid)),
    async snap => {
      const chats = [];
      for (const d of snap.docs) {
        const chat = d.data();
        const otherUid = chat.participants.find(u => u !== myUid);
        const userSnap = await getDoc(doc(db, 'users', otherUid));
        if (userSnap.exists()) {
          chats.push({ chatId: d.id, otherUser: userSnap.data(), ...chat });
        }
      }
      chats.sort((a, b) => {
        const ta = a.lastMessageAt?.toMillis?.() || 0;
        const tb = b.lastMessageAt?.toMillis?.() || 0;
        return tb - ta;
      });
      callback(chats);
    }
  );
}

export async function markMessagesRead(chatId, myUid) {
  const snap = await getDocs(query(collection(db, 'chats', chatId, 'messages')));
  await Promise.all(snap.docs
    .filter(d => !d.data().readBy?.includes(myUid))
    .map(d => updateDoc(doc(db, 'chats', chatId, 'messages', d.id), {
      readBy: [...(d.data().readBy || []), myUid],
    }))
  );
}
