// js/services/users.js
import {
  doc, updateDoc, getDoc, collection,
  query, where, getDocs, arrayUnion, arrayRemove,
  limit, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';
import { db, storage } from '../firebase.js';

export async function updateProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
}

export async function uploadPhoto(uid, file, type = 'avatar') {
  const path    = `users/${uid}/${type}_${Date.now()}.jpg`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  const url   = await getDownloadURL(fileRef);
  const field = type === 'avatar' ? 'photoURL' : 'coverURL';
  await updateDoc(doc(db, 'users', uid), { [field]: url });
  return url;
}

export async function markProfileDone(uid) {
  await updateDoc(doc(db, 'users', uid), { profileDone: true });
}

export async function fetchDiscoverFeed(currentUser, filters = {}) {
  const meDoc = await getDoc(doc(db, 'users', currentUser.uid));
  const me    = meDoc.data();
  const excluded = new Set([
    currentUser.uid,
    ...(me.connections    || []),
    ...(me.blockedUsers   || []),
    ...(me.blockedByUsers || []),
  ]);

  const sentSnap = await getDocs(
    query(collection(db, 'connectionRequests'), where('fromUid', '==', currentUser.uid))
  );
  sentSnap.forEach(d => excluded.add(d.data().toUid));

  const snap = await getDocs(query(collection(db, 'users'), where('profileDone', '==', true), limit(50)));
  const profiles = [];
  snap.forEach(d => {
    const data = d.data();
    if (excluded.has(data.uid)) return;
    if (filters.year && filters.year !== 'All' && data.year !== filters.year) return;
    if (filters.lookingFor && filters.lookingFor !== 'All') {
      if (!data.lookingFor?.includes(filters.lookingFor)) return;
    }
    profiles.push(data);
  });
  return profiles;
}

export async function blockUser(myUid, targetUid) {
  await updateDoc(doc(db, 'users', myUid), {
    blockedUsers: arrayUnion(targetUid), connections: arrayRemove(targetUid),
  });
  await updateDoc(doc(db, 'users', targetUid), {
    connections: arrayRemove(myUid), blockedByUsers: arrayUnion(myUid),
  });
}

export async function unblockUser(myUid, targetUid) {
  await updateDoc(doc(db, 'users', myUid), { blockedUsers: arrayRemove(targetUid) });
  await updateDoc(doc(db, 'users', targetUid), { blockedByUsers: arrayRemove(myUid) });
}

export async function fetchBlockedUsers(myUid) {
  const me   = await getDoc(doc(db, 'users', myUid));
  const ids  = me.data()?.blockedUsers || [];
  if (!ids.length) return [];
  const docs = await Promise.all(ids.map(uid => getDoc(doc(db, 'users', uid))));
  return docs.filter(d => d.exists()).map(d => d.data());
}
