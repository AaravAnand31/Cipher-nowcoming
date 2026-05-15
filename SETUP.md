# Cipher – Setup & Deployment Guide

A student networking web app for Christ (Deemed to be) University, Ghaziabad.

---

## 1. Firebase Setup (5 minutes)

1. Go to https://console.firebase.google.com
2. Create a new project (or use your existing one)
3. Enable these services:
   - **Authentication** → Sign-in methods → Email/Password → Enable
   - **Firestore Database** → Create database → Start in production mode
   - **Storage** → Get started

4. Go to **Project Settings → Your Apps → Add app → Web (`</>`)**
5. Copy the `firebaseConfig` object
6. Open `js/firebase.js` and paste your config:

```js
const firebaseConfig = {
  apiKey:            "YOUR_KEY",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  projectId:         "YOUR_PROJECT",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "123456",
  appId:             "1:123:web:abc",
};
```

---

## 2. Firestore Security Rules

In Firebase Console → Firestore → Rules, paste the content of `firestore.rules`.

---

## 3. Storage Rules

In Firebase Console → Storage → Rules, paste:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

---

## 4. Deploy to GoDaddy (or any web host)

### Option A — GoDaddy Web Hosting (easiest)
1. Log in to GoDaddy → My Products → Web Hosting → Manage
2. Open cPanel → File Manager → `public_html`
3. Upload ALL files from the `cipher/` folder (keep folder structure)
4. Your site is live at your domain!

### Option B — Firebase Hosting (free, fast)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting      # choose your project, set public dir to "."
firebase deploy
```

### Option C — Netlify (free tier)
- Drag and drop the `cipher/` folder to https://app.netlify.com

---

## 5. File Structure

```
cipher/
├── index.html              ← Entry point
├── firestore.rules         ← Copy to Firebase Console
├── css/
│   └── style.css           ← All styles (light/dark theme)
└── js/
    ├── firebase.js         ← ⚠️ PUT YOUR FIREBASE CONFIG HERE
    ├── store.js            ← Global state
    ├── router.js           ← Hash-based navigation
    ├── utils.js            ← Toast, avatar, helpers
    ├── app.js              ← Main controller
    ├── services/
    │   ├── auth.js         ← Login, register, logout
    │   ├── chat.js         ← Real-time messaging
    │   ├── connections.js  ← Connect, accept, reject
    │   └── users.js        ← Profiles, discover, block
    └── screens/
        ├── tabs.js         ← Bottom navigation bar
        ├── login.js
        ├── register.js
        ├── setup.js        ← 3-step profile setup
        ├── discover.js     ← Discover feed with filters
        ├── chats.js        ← Chat list
        ├── chatroom.js     ← Individual chat room
        ├── requests.js     ← Connection requests
        ├── profile.js      ← My profile
        ├── settings.js     ← Settings + dark mode
        └── blocked.js      ← Blocked users
```

---

## 6. Features

- ✅ @christuniversity.in email-only signup
- ✅ Email verification before login
- ✅ 3-step profile setup with photo uploads
- ✅ Discover feed with year/interest filters
- ✅ Real-time messaging
- ✅ Connection request system (mutual opt-in)
- ✅ Light / Dark mode
- ✅ Block / Unblock users
- ✅ Mobile-first, works great in browser on any phone
- ✅ PWA-ready (works when added to home screen)

---

## 7. Customise

- **App name / university**: search for "Cipher" and "Christ University" in the JS files
- **Accent colour**: change `--acc` in `css/style.css`
- **Logo emoji**: change `⚡` to anything you like in `index.html` and `login.js`
