/* sync.mjs — ต่อ engine เข้ากับ Firebase Auth + Firestore ถูก build เป็น public/sync.js และโหลดเฉพาะเมื่อใช้บัญชี */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithCredential, reauthenticateWithPopup, signOut, deleteUser } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, collection, doc, onSnapshot, query, where, runTransaction, serverTimestamp, Timestamp, getDocs, writeBatch } from 'firebase/firestore';
import { config } from './config.mjs';
import { createEngine } from './engine.mjs';

const emu = ['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '5055';
const app = initializeApp(emu ? { ...config, projectId: 'demo-khubaan' } : config);
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
auth.languageCode = 'th';
const db = getFirestore(app);
if (emu) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080); }
const google = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
const col = uid => collection(db, 'users', uid, 'data');

const backend = uid => ({
  listen: (since, docs, error) => onSnapshot(query(col(uid), where('s', '>', Timestamp.fromMillis(since))), { includeMetadataChanges: true }, snap => {
    docs(snap.docChanges().filter(c => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites).map(c => { const d = c.doc.data(); return { k: c.doc.id, v: d.v, r: d.r, s: d.s?.toMillis() || 0 }; }), snap.metadata.fromCache);
  }, error),
  transact: (k, fn) => runTransaction(db, async t => {
    const ref = doc(col(uid), k), cur = await t.get(ref), out = fn(cur.exists() ? cur.data() : null);
    if (out) t.set(ref, { ...out, s: serverTimestamp() });
  })
});

let engine;
window.Sync = {
  onUser: cb => onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email || '' })),
  attach(uid, host) { engine?.stop(); engine = createEngine({ host, backend: backend(uid), merge: window.Store.merge }); },
  detach() { engine?.stop(); engine = null; },
  kick: () => engine?.kick(),
  signIn: () => signInWithPopup(auth, google()),
  signOut: () => signOut(auth),
  /** ลบข้อมูลทั้งหมดบนคลาวด์และบัญชีผู้ใช้ ต้องยืนยันตัวตนใหม่ก่อน */
  async wipe(before) {
    const u = auth.currentUser; if (!emu) await reauthenticateWithPopup(u, google()); await before(); this.detach();
    const { docs } = await getDocs(col(u.uid));
    for (let i = 0; i < docs.length; i += 400) { const b = writeBatch(db); docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); }
    await deleteUser(u);
  },
  // ใช้ทดสอบกับ emulator เท่านั้น
  ...(emu && { testSignIn: sub => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub, email: sub + '@example.com', email_verified: true }))) })
};
