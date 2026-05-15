// js/services/connections.js
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, where, getDocs, getDoc,
  arrayUnion, serverTimestamp, onSnapshot, setDoc,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from '../firebase.js';

const reqCol = () => collection(db, 'connectionRequests');

export async function sendConnectionRequest(fromUid, toUid) {
  const existing = await getDocs(
    query(reqCol(), where('fromUid', '==', fromUid), where('toUid', '==', toUid))
  );
  if (!existing.empty) return;
  await addDoc(reqCol(), { fromUid, toUid, status: 'pending', createdAt: serverTimestamp() });
}

export async function acceptConnectionRequest(requestId, fromUid, toUid) {
  await updateDoc(doc(db, 'connectionRequests', requestId), {
    status: 'accepted', acceptedAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'users', fromUid), { connections: arrayUnion(toUid) });
  await updateDoc(doc(db, 'users', toUid),   { connections: arrayUnion(fromUid) });

  const chatId = [fromUid, toUid].sort().join('_');
  try {
    await updateDoc(doc(db, 'chats', chatId), {});
  } catch {
    await setDoc(doc(db, 'chats', chatId), {
      participants: [fromUid, toUid],
      createdAt: serverTimestamp(),
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
    });
  }
  return chatId;
}

export async function rejectConnectionRequest(requestId) {
  await deleteDoc(doc(db, 'connectionRequests', requestId));
}

export function listenPendingRequests(myUid, callback) {
  return onSnapshot(
    query(reqCol(), where('toUid', '==', myUid), where('status', '==', 'pending')),
    async snap => {
      const requests = [];
      for (const d of snap.docs) {
        const req  = d.data();
        const user = await getDoc(doc(db, 'users', req.fromUid));
        if (user.exists()) requests.push({ requestId: d.id, ...req, fromUser: user.data() });
      }
      callback(requests);
    }
  );
}
