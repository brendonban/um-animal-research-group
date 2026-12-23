/* Loads the published content (database collection "live", one document per section) over the built-in defaults,
   then hands it to the page's renderer. Drafts in the admin console never reach visitors until "Publish site". */
{
const SECTIONS = window.SECTIONS;
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
const clone = o => JSON.parse(JSON.stringify(o));
window.siteContent = (async () => {
  const c = clone(window.DEFAULTS), out = { c, live: false };
  try {
    if (!window.claude || !window.claude.use) return out;
    const db = await within(window.claude.use('db'), 10000);
    if (!db) return out;
    const snaps = await within(Promise.all(SECTIONS.map(s => db.doc('live/' + s).get())), 10000);
    if (!snaps) return out;
    snaps.forEach((s, i) => { if (s.exists) { const d = { ...s.data() }; delete d.publishedAt; c[SECTIONS[i]] = { ...c[SECTIONS[i]], ...d }; } });
    out.live = true;
  } catch (e) {}
  return out;
})();

/* every page: lab name, email, hidden pages */
const common = c => {
  /* words on the page that are editable in Admin → Page words */
  const pt = c.pagetext || {};
  document.querySelectorAll('[data-t]').forEach(e => { const v = pt[e.dataset.t]; if (typeof v === 'string' && v.trim()) e.innerHTML = window.wordsHTML(v); });
  document.querySelectorAll('[data-lab]').forEach(e => { e.textContent = c.lab[e.dataset.lab] || ''; });
  document.querySelectorAll('a[data-mail]').forEach(a => { a.href = 'mailto:' + c.lab.email; a.textContent = c.lab.email; });
  document.querySelectorAll('a[data-ext]').forEach(a => { const u = c.lab[a.dataset.ext]; a.hidden = !/^https:\/\//.test(u || ''); if (!a.hidden) a.href = u; });
  document.querySelectorAll('[data-page]').forEach(e => { e.hidden = c.visibility[e.dataset.page] === false; });
  document.querySelectorAll('[data-lab-href]').forEach(a => { const u = c.lab[a.dataset.labHref]; a.hidden = !/^https:\/\//.test(u || ''); if (!a.hidden) a.href = u; });
  const pg = document.body.dataset.section;
  if (pg && c.visibility[pg] === false) {
    const m = document.querySelector('main');
    m.innerHTML = '<h1>Coming <em>soon</em></h1><p class="lead" style="margin-top:12px">This page isn\u2019t available right now. Please check back later.</p><p><a href="index.html">Back to the home page</a></p>';
  }
};
const run = (c, live) => { common(c); if (window.renderPage) window.renderPage(c, live); };
run(window.DEFAULTS, false);
window.siteContent.then(({ c, live }) => { if (live) run(c, true); });
}
