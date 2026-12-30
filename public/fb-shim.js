/* Only used on Firebase hosting. It gives the website the same storage interface it has on claude.ai
   (claude.use('db') and claude.use('assets')), backed by Firestore only (free Spark plan, no Storage),
   and adds Google sign-in for admins. Admins are the email addresses listed in the Firestore collection "admins". */
{
firebase.initializeApp(window.FIREBASE_CONFIG);
const fs = firebase.firestore(), auth = firebase.auth();
const snap = d => ({ exists: d.exists, id: d.id, data: () => d.data() });
const db = {
  doc: p => { const r = fs.doc(p); return { get: async () => snap(await r.get()), set: d => r.set(d), update: d => r.update(d), delete: () => r.delete() }; },
  collection: p => { const r = fs.collection(p); return {
    get: async () => ({ docs: (await r.get()).docs.map(snap) }),
    onSnapshot: (cb, err) => r.onSnapshot(q => cb({ docs: q.docs.map(snap) }), err) }; }
};
const ready = new Promise(res => { const off = auth.onAuthStateChanged(u => { off(); res(u); }); });
const email = () => (auth.currentUser && auth.currentUser.email || '').toLowerCase();
/* The signed-in person's role from "admins/<email>" (see ROLES in admin.js), or null. An entry with no role counts as admin, like the first one made in Firebase; an unknown role counts as viewer. */
const ROLE_IDS = ['admin', 'coordinator', 'editor', 'contributor', 'writer', 'carer', 'viewer'];
const myRole = async () => { if (!email()) return null; try { const d = await fs.doc('admins/' + email()).get(); if (!d.exists) return null; const r = (d.data() || {}).role; return r === undefined ? 'admin' : ROLE_IDS.includes(r) ? r : 'viewer'; } catch (e) { return null; } };
const isAdmin = async () => Boolean(await myRole());
/* Pictures are shrunk in the browser (longest side 1600px, WebP or JPEG) and saved in Firestore "img/<id>",
   which is free on Firebase's Spark plan. A document holds at most about 1 MB, so the quality steps down until it fits. */
const shrink = file => new Promise((ok, no) => {
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => { URL.revokeObjectURL(url);
    let max = 1600, q = 0.85, out = '';
    for (let i = 0; i < 8; i++) {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; if (!/png|webp|gif/.test(file.type)) x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      out = c.toDataURL('image/webp', q); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
      if (out.length < 700000) return ok(out);
      q -= 0.1; if (q < 0.55) { q = 0.8; max = Math.round(max * 0.75); }
    }
    no(new Error('Picture too large'));
  };
  im.onerror = () => { URL.revokeObjectURL(url); no(new Error('Not a picture')); };
  im.src = url;
});
const assets = { upload: async file => {
  const data = await shrink(file), ref = fs.collection('img').doc();
  await ref.set({ data, name: String(file.name || '').slice(0, 120), by: email(), at: firebase.firestore.FieldValue.serverTimestamp() });
  return { id: 'fbimg:' + ref.id, url: data, sizeBytes: data.length, contentType: data.slice(5, data.indexOf(';')) };
} };
window.FB = {
  fs, auth, ready, email, isAdmin, myRole,
  serverTimestamp: () => firebase.firestore.FieldValue.serverTimestamp(),
  user: () => auth.currentUser,
  signIn: () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()),
  /* A plain-language reason for a failed sign-in, with Firebase's code so it can be looked up. */
  authError: e => {
    const c = (e && e.code) || '', host = location.hostname;
    const why = {
      'auth/unauthorized-domain': `This website's address (${host}) isn't allowed yet. In Firebase, open Authentication \u2192 Settings \u2192 Authorized domains and add ${host}.`,
      'auth/operation-not-allowed': 'Google sign-in is turned off. In Firebase, open Authentication \u2192 Sign-in method, and enable Google.',
      'auth/configuration-not-found': 'Google sign-in isn\u2019t set up. In Firebase, open Authentication, click Get started, then enable Google under Sign-in method.',
      'auth/invalid-api-key': 'The Firebase keys are wrong or missing. Check the six NEXT_PUBLIC_FIREBASE_\u2026 values in Vercel, then redeploy.',
      'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase API key is wrong. Check NEXT_PUBLIC_FIREBASE_API_KEY in Vercel, then redeploy.',
      'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site (icon at the right of the address bar) and try again.',
      'auth/popup-closed-by-user': 'The sign-in window was closed before you finished. Try again.',
      'auth/cancelled-popup-request': 'Sign-in was interrupted. Try again.',
      'auth/network-request-failed': 'No connection to Google. Check your internet and try again.'
    }[c];
    return (why || 'Sign-in didn\u2019t work. ' + ((e && e.message) || '')) + (c ? ` (${c})` : '');
  },
  signOut: () => auth.signOut(),
  newId: () => fs.collection('applications').doc().id,
  serverTime: () => firebase.firestore.FieldValue.serverTimestamp()
};
window.claude = { use: async name => {
  if (name === 'db') return db;
  if (name === 'assets') { await ready; return (await isAdmin()) ? assets : null; }
  return null;
} };
}
