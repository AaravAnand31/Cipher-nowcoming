// js/services/auth.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { doc, setDoc, getDoc, serverTimestamp }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { auth, db } from '../firebase.js';

const ALLOWED_DOMAIN = 'christuniversity.in';

export function isCollegeEmail(email) {
  return email.trim().toLowerCase().endsWith(`@${ALLOWED_DOMAIN}`);
}

export async function registerUser(email, password, basicInfo) {
  const clean = email.trim().toLowerCase();
  if (!isCollegeEmail(clean)) throw new Error('Only @christuniversity.in emails are allowed.');

  const cred = await createUserWithEmailAndPassword(auth, clean, password);
  await sendEmailVerification(cred.user);

  await setDoc(doc(db, 'users', cred.user.uid), {
    uid:          cred.user.uid,
    email:        clean,
    name:         basicInfo.name || '',
    year:         basicInfo.year || '',
    department:   basicInfo.department || '',
    bio:          '',
    photoURL:     '',
    coverURL:     '',
    lookingFor:   [],
    interests:    [],
    openTo:       ['Everyone'],
    blockedUsers: [],
    connections:  [],
    createdAt:    serverTimestamp(),
    profileDone:  false,
  });
  return cred.user;
}

export async function loginUser(email, password) {
  const clean = email.trim().toLowerCase();
  if (!isCollegeEmail(clean)) throw new Error('Only @christuniversity.in emails are allowed.');
  const cred = await signInWithEmailAndPassword(auth, clean, password);
  return cred.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export function listenAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function fetchUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}
