// js/firebase.js
// ─────────────────────────────────────────────────────────────────────
// SETUP INSTRUCTIONS:
//   1. Go to https://console.firebase.google.com
//   2. Select your project → Project Settings → Your Apps
//   3. Copy the firebaseConfig object and paste it below
//   4. Also enable: Authentication > Email/Password, Firestore, Storage
// ─────────────────────────────────────────────────────────────────────

import { initializeApp }       from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth }             from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore }        from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getStorage }          from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';

const firebaseConfig = {
  apiKey:            "AIzaSyBpvxMykmUgEirmpb8dCm8iFIC403Zi_OI",
  authDomain:        "cipher-ddbfe.firebaseapp.com",
  projectId:         "cipher-ddbfe",
  storageBucket:     "cipher-ddbfe.firebasestorage.app",
  messagingSenderId: "622395772436",
  appId:             "1:622395772436:web:e865f422ebcff55e172101",
  measurementId:     "G-EBPSFNLQBS",
};

const app = initializeApp(firebaseConfig);

export const auth    = getAuth(app);
export const db      = getFirestore(app);
export const storage = getStorage(app);
export default app;
