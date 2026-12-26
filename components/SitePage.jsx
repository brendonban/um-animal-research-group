"use client";
/* Shows one page of the website and starts its scripts (in public/), in order:
   Firebase (when configured), then the website's own scripts, which read the content and draw the page. */
import { useEffect } from 'react';
import { upload } from '@vercel/blob/client';

const FB = 'https://www.gstatic.com/firebasejs/10.14.1';
/* Tolerates values pasted with quotes, a trailing comma or spaces. */
const clean = v => String(v || '').trim().replace(/,$/, '').replace(/^["']|["']$/g, '').trim();
const config = {
  apiKey: clean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  authDomain: clean(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
  projectId: clean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  storageBucket: clean(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: clean(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
  appId: clean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID)
};
const load = src => new Promise((ok, fail) => {
  const s = document.createElement('script'); s.src = src; s.async = false;
  s.onload = ok; s.onerror = () => fail(new Error('Could not load ' + src)); document.body.appendChild(s);
});

export default function SitePage({ attrs, html, inline, extra }) {
  useEffect(() => {
    if (window.__siteStarted) return; window.__siteStarted = true;
    Object.entries(attrs).forEach(([k, v]) => document.body.setAttribute(k, v));
    (async () => {
      if (config.apiKey) {
        for (const m of ['app', 'auth', 'firestore', 'storage']) await load(`${FB}/firebase-${m}-compat.js`);
        window.FIREBASE_CONFIG = config;
        await load('/fb-shim.js');
        if (extra.includes('apply.js')) {
          try {
            const r = await fetch('/api/upload');
            if (r.ok && (await r.json()).enabled)
              window.vercelUpload = async (path, file, token) => (await upload(path, file, { access: 'public', handleUploadUrl: '/api/upload', clientPayload: token, contentType: 'application/pdf' })).url;
          } catch (e) {}
        }
      }
      for (const f of ['assets.js', 'defaults.js', 'site.js', 'pages.js', 'content.js'].concat(config.apiKey ? extra : extra.filter(f => !['apply.js', 'donate-form.js'].includes(f)))) await load('/' + f);
      if (inline) { const s = document.createElement('script'); s.textContent = inline; document.body.appendChild(s); }
    })().catch(e => console.error(e));
  }, []);
  return <div id="page" dangerouslySetInnerHTML={{ __html: html }} />;
}
