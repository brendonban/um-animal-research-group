/* Draws each page from the content (built-in first, then what is published). <body data-render="..."> picks the renderer. */
{
/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safe = u => /^https:\/\//.test(u || '') ? u : '';
const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
const pairs = t => lines(t).map(l => { const i = l.indexOf('|'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
window.wordsHTML = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
const W = (c, k) => window.wordsHTML((c.pagetext || {})[k] || (window.DEFAULTS.pagetext[k] || ''));
const monthName = v => { const m = /^(\d{4})-(\d{2})/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, 1).toLocaleString('en-GB', { month: 'short', year: 'numeric' }) : ''; };
const ageOf = (v, until) => { const m = /^(\d{4})-(\d{2})/.exec(v || ''); if (!m) return ''; const t = until || new Date(); let n = (t.getFullYear() - +m[1]) * 12 + t.getMonth() - (+m[2] - 1); if (n < 0) return '';
  return n < 12 ? `${Math.max(n, 1)} month${n === 1 ? '' : 's'}` : `${Math.floor(n / 12)} year${Math.floor(n / 12) === 1 ? '' : 's'}${n % 12 && n < 36 ? ` ${n % 12} month${n % 12 === 1 ? '' : 's'}` : ''}`; };
const petKind = s => /rabbit|bunn/i.test(s || '') ? 'bunny' : /tort|turtle/i.test(s || '') ? 'tort' : /guinea/i.test(s || '') ? 'guinea' : /hamster/i.test(s || '') ? 'hamster' : 'chick';
const petKey = a => String(a.name || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || a.id;
const petColor = a => /^#[0-9a-f]{3,8}$/i.test(a.color || '') ? a.color : '#fbe4e9';
const petPic = a => a.photo ? `<img src="${esc(blobURL(a.photo))}" alt="${esc(a.name)}">` : `<span class="head" data-head="${petKind(a.species)}"></span>`;
/* Role pill, then a status pill: Active (also for animals saved before Status existed), Retired or In loving memory. */
const petTags = a => (a.role ? `<span class="tag">${esc(a.role)}</span>` : '') + (a.status === 'Retired' ? '<span class="tag st-ret">Retired</span>' : a.status === 'In loving memory' ? '<span class="tag st-mem">In loving memory</span>' : '<span class="tag st-on">Active</span>');
const chips = (label, v) => { const xs = lines(String(v || '').replace(/,/g, '\n')); return xs.length ? `<p class="likes"><b>${label}</b> ${xs.map(x => `<span>${esc(x)}</span>`).join('')}</p>` : ''; };
/* The small facts on an animal card: how they came to us, from where, when they joined, and their age. */
const petFacts = a => {
  const rows = [];
  const came = [a.origin && a.origin !== 'Other' ? a.origin : '', a.from].filter(Boolean);
  if (came.length) rows.push(['From', came.length === 2 ? `${came[0]} by ${came[1].replace(/^(by|from)\s+/i, '')}`.replace(/^(Rescued|Adopted|Born with us) by /, '$1 from ').replace(/^Born with us from .*/, 'Born with us') : came[0]]);
  if (monthName(a.joined)) rows.push(['Joined', monthName(a.joined)]);
  if (a.status !== 'In loving memory' && ageOf(a.birthday)) rows.push(['Age', ageOf(a.birthday)]);
  else if (monthName(a.birthday)) rows.push(['Born', monthName(a.birthday)]);
  return rows.length ? `<dl class="pf">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '';
};
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>').replace(/_([^_]+)_/g, '<i>$1</i>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (m, t, u) => `<a href="${u.replace(/"/g, '%22')}">${t}</a>`);
const paras = t => String(t || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => /^##\s/.test(x) ? `<h2>${inline(x.replace(/^##\s+/, ''))}</h2>` : `<p>${inline(x).replace(/\n/g, '<br>')}</p>`).join('');
const shown = sec => (sec && sec.items || []).filter(x => x.show !== false);
const photo = m => m.photo ? blobURL(m.photo) : (m.builtin || '');
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugOf = x => x.slug || slugify(x.title) || x.id;
const href = h => { h = String(h || '').trim(); if (/^https:\/\//.test(h) || /^mailto:/.test(h)) return h; if (h.startsWith('#')) return h;
  if (h.startsWith('/')) { const [p, hash] = h.slice(1).split('#'); return (p ? (p.endsWith('.html') ? p : p + '.html') : 'index.html') + (hash ? '#' + hash : ''); } return h || '#'; };
const pageOf = h => (href(h).split('#')[0] || '').replace('.html', '');
const when = d => { const [y, m, day] = String(d || '').split('-').map(Number); return y ? new Date(y, (m || 1) - 1, day || 1).toLocaleDateString('en-GB', day ? { day: 'numeric', month: 'long', year: 'numeric' } : { month: 'short', year: 'numeric' }) : ''; };
window.U = { esc, safe, lines, pairs, paras, shown, photo };
const $ = id => document.getElementById(id);
const A = window.ANIMALS || {};
const head = k => k === 'tort' ? (A.tort || '') : `<svg viewBox="-30 -56 60 84" aria-hidden="true">${A[k] || A.bunny || ''}</svg>`;
const heads = root => (root || document).querySelectorAll('[data-head]').forEach(e => { e.innerHTML = head(e.dataset.head); });
const pill = (t, cls = '') => `<span class="pill2 ${cls}">${esc(t)}</span>`;

/* authors: "Lim, J. Y., Ban, B. R. J., & Lau, P. L." or an array */
const norm = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
const splitAuthors = a => {
  if (Array.isArray(a)) return a;
  const t = String(a || '').replace(/\s*,?\s*(&|\band\b)\s*/g, ', ').split(/,\s*/).map(x => x.trim()).filter(Boolean), out = [];
  t.forEach(x => { if (/^([A-Z][a-z]?\.?\s?-?)+$/.test(x) && out.length && !/,/.test(out[out.length - 1])) out[out.length - 1] += ', ' + x; else out.push(x); });
  return out;
};
let TEAM = [], ALUMNI = [];
const PKEY = new Map();
const pkeys = () => { PKEY.clear(); const used = new Set();
  for (const m of TEAM) { let k = /^p-/.test(m.id || '') || !m.id ? slugify(String(m.name || '').replace(/^(dr|prof|mr|ms|mrs|assoc\.? prof)\.?\s+/i, '')) || m.id : m.id;
    let kk = k, i = 2; while (used.has(kk)) kk = k + '-' + i++; used.add(kk); PKEY.set(m, kk); } };
const pkey = m => PKEY.get(m) || m.id;
const spellings = m => String(m.papers || '').split(';').map(norm).filter(Boolean).concat(norm(m.name));
const who = n => { const k = norm(n); const t = TEAM.find(m => spellings(m).includes(k)); if (t) return { kind: 'team', m: t }; const a = ALUMNI.find(m => spellings(m).includes(k)); return a ? { kind: 'alum', m: a } : { kind: 'collab' }; };
const authorHTML = p => { const a = splitAuthors(p.authors); return a.map((n, i) => { const w = who(n), s = w.kind === 'team' ? `<a href="person.html#${esc(pkey(w.m))}"><b>${esc(n)}</b></a>` : w.kind === 'alum' ? `<b>${esc(n)}</b>` : esc(n);
  return (i && i === a.length - 1 ? (a.length > 2 ? ', & ' : ' & ') : i ? ', ' : '') + s; }).join(''); };

/* ---------- publications ---------- */
const TAGC = ['t-sky', 't-green', 't-blue', 't-yel', 't-pink'];
const tagClass = t => TAGC[[...String(t).toLowerCase()].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % TAGC.length];
const tagList = p => lines(String(p.tags || '').replace(/,/g, '\n'));
const pubItem = p => {
  const link = safe(p.url) || (p.doi ? 'https://doi.org/' + String(p.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, '') : '');
  const badges = `<div class="badges">${p.type ? `<span class="bt">${esc(p.type)}</span>` : ''}${p.status && p.status !== 'Published' ? `<span class="bs">${esc(p.status)}</span>` : ''}${tagList(p).map(t => `<span class="tg2 ${tagClass(t)}">${esc(t)}</span>`).join('')}</div>`;
  return `<li class="pub">${badges}${link ? `<a class="pt" href="${esc(link)}">${esc(p.title)}</a>` : `<span class="pt">${esc(p.title)}</span>`}
<div class="pa">${authorHTML(p)}</div><div class="pv">${p.venue ? `<i>${esc(p.venue)}</i> ` : ''}${p.year ? `(${esc(p.year)})` : ''}${p.doi ? ` · <a href="https://doi.org/${esc(String(p.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, ''))}">doi:${esc(p.doi)}</a>` : ''}</div>
${p.abstract ? `<details class="abs"><summary>Abstract</summary><p>${esc(p.abstract)}</p></details>` : ''}</li>`;
};
const pubList = (el, pubs, filter) => {
  const list = pubs.filter(filter || (() => true)).sort((a, b) => (b.year || 0) - (a.year || 0) || String(a.title).localeCompare(String(b.title)));
  el.innerHTML = list.length ? `<ol class="pubs">${list.map(pubItem).join('')}</ol>` : '<p class="soft">Nothing listed yet.</p>';
  return list.length;
};
const byYear = (el, pubs) => {
  const years = [...new Set(pubs.map(p => p.year))].sort((a, b) => b - a);
  el.innerHTML = years.length ? years.map(y => `<h3 class="grp">${esc(y)}</h3><ol class="pubs">${pubs.filter(p => p.year === y).map(pubItem).join('')}</ol>`).join('') : '<p class="soft">No publications listed yet.</p>';
};

/* ---------- collaborator network ---------- */
const network = (wrap, pubs, intro, compact) => {
  const lead = TEAM.find(m => m.lead) || TEAM[0];
  const key = n => { const w = who(n); return w.m ? 'm:' + w.m.id : 'c:' + norm(n); };
  const nodes = new Map(), links = new Map();
  const add = (k, label, kind, m) => { if (!nodes.has(k)) nodes.set(k, { k, label, kind, m, papers: 0, withTeam: 0 }); return nodes.get(k); };
  TEAM.forEach(m => add('m:' + m.id, m.name, 'team', m));
  pubs.forEach(p => {
    const ks = [...new Set(splitAuthors(p.authors).map(n => { const w = who(n), k = key(n); add(k, w.m ? w.m.name : n, w.kind, w.m); return k; }))];
    const hasTeam = ks.some(k => nodes.get(k).kind === 'team');
    ks.forEach(k => { nodes.get(k).papers++; if (hasTeam) nodes.get(k).withTeam++; });
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const lk = [ks[i], ks[j]].sort().join('|'); links.set(lk, (links.get(lk) || 0) + 1); }
  });
  const N = [...nodes.values()], L = [...links].map(([lk, w]) => { const [s, t] = lk.split('|'); return { s: nodes.get(s), t: nodes.get(t), w }; });
  const center = lead && nodes.get('m:' + lead.id);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  N.forEach((n, i) => { const a = i / N.length * Math.PI * 2; n.x = Math.cos(a) * 200 + rnd() * 20; n.y = Math.sin(a) * 200 + rnd() * 20; n.vx = n.vy = 0; });
  for (let it = 0; it < 400; it++) {
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const a = N[i], b = N[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + .01, f = 5200 / d2, d = Math.sqrt(d2);
      a.vx -= dx / d * f; a.vy -= dy / d * f; b.vx += dx / d * f; b.vy += dy / d * f; }
    L.forEach(l => { const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.hypot(dx, dy) || 1, f = (d - 120) * .02 * Math.min(3, l.w);
      l.s.vx += dx / d * f; l.s.vy += dy / d * f; l.t.vx -= dx / d * f; l.t.vy -= dy / d * f; });
    N.forEach(n => { if (n === center) { n.x = n.y = n.vx = n.vy = 0; return; } const pull = .004 + .01 * n.withTeam; n.vx -= n.x * pull; n.vy -= n.y * pull;
      n.x += Math.max(-20, Math.min(20, n.vx *= .55)); n.y += Math.max(-20, Math.min(20, n.vy *= .55)); });
  }
  const r = n => n === center ? 15 : 6 + 3 * Math.sqrt(n.withTeam);
  const cnt = k => N.filter(n => n.kind === k).length;
  const col = n => n === center ? 'var(--ink)' : n.kind === 'team' ? 'var(--accent)' : n.kind === 'alum' ? 'var(--clay)' : '#9aa3ad';
  wrap.innerHTML = `<p style="margin-top:8px">${esc(intro)}</p><svg class="net" role="img" aria-label="Network of everyone who has written a paper with the group"></svg>
<div class="legend"><span><i style="background:var(--accent)"></i>Team (${cnt('team')})</span><span><i style="background:var(--clay)"></i>Alumni (${cnt('alum')})</span><span><i style="background:#9aa3ad"></i>Collaborators (${cnt('collab')})</span></div>
<p class="soft netnote"${compact ? ' hidden' : ''}>The closer to the middle and the larger the circle, the more papers with us; a line joins two people who wrote a paper together. Names show for team members and anyone on two or more papers; point at a circle to see the rest.${cnt('collab') ? '' : ' Co-authors appear here as their papers are added.'}</p>
<details class="who"><summary>See everyone as a list</summary><ul>${[...N].sort((a, b) => b.withTeam - a.withTeam).map(n => `<li>${esc(n.label)} <span class="soft">· ${n.kind === 'team' ? 'team' : n.kind === 'alum' ? 'alumni' : 'collaborator'} · ${n.withTeam} paper${n.withTeam === 1 ? '' : 's'} with us</span></li>`).join('')}</ul></details>`;
  const svg = wrap.querySelector('svg');
  const draw = () => {
    const W = svg.clientWidth || 600, H = N.length < 6 ? (compact ? 130 : 200) : compact ? Math.max(240, Math.min(360, W * .45)) : Math.max(300, Math.min(520, W * .62));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
    const span = Math.max(1, ...N.map(n => Math.abs(n.x)), ...N.map(n => Math.abs(n.y)));
    const s = Math.min((W / 2 - 110) / span, (H / 2 - 40) / span, 1.4), P = n => [W / 2 + n.x * s, H / 2 + n.y * s];
    svg.innerHTML = L.map(l => { const [a, b] = P(l.s), [c, d] = P(l.t); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--line)" stroke-width="${1 + l.w * .6}"/>`; }).join('')
      + N.map(n => { const [x, y] = P(n), left = x < W / 2 - 1;
        const g = `<circle cx="${x}" cy="${y}" r="${r(n)}" fill="${col(n)}"><title>${esc(n.label)} · ${n.withTeam} paper${n.withTeam === 1 ? '' : 's'} with us</title></circle>`
          + (n.kind !== 'collab' || n.withTeam >= 2 ? `<text x="${left ? x - r(n) - 6 : x + r(n) + 6}" text-anchor="${left ? 'end' : 'start'}" y="${y + 5}" font-size="${n === center ? 16 : 14}" font-weight="${n.kind === 'team' ? 600 : 400}" fill="var(--ink)">${esc(n.label)}</text>` : '');
        return n.kind === 'team' ? `<a href="person.html#${esc(pkey(n.m))}">${g}</a>` : g; }).join('');
  };
  const netObs = new ResizeObserver(draw); netObs.observe(svg);
};

/* ---------- shared bits ---------- */
const tile = (m, big) => `<${big ? 'div' : 'a href="person.html#' + esc(pkey(m)) + '"'} class="tile" style="background:${esc(/^#[0-9a-f]{3,8}$/i.test(m.color || '') ? m.color : '#8cbbe2')}"${big ? '' : ` aria-label="${esc(m.name)}, open profile"`}>${photo(m) ? `<img src="${esc(photo(m))}" alt="${big ? esc(m.name) : ''}">` : `<span class="head" data-head="bear" style="height:45%;margin:auto"></span>`}</${big ? 'div' : 'a'}>`;
const themeOf = (c, id) => shown(c.themes).find(t => t.id === id);
const dates = p => [when(p.start), p.end ? when(p.end) : p.start ? 'present' : ''].filter(Boolean).join(' \u2013 ');
const projCard = (c, p) => { const t = themeOf(c, p.theme);
  return `<a class="proj" href="project.html#${esc(slugOf(p))}"><div class="pic">${p.picture ? `<img src="${esc(blobURL(p.picture))}" alt="">` : `<span class="head" data-head="${esc(t ? t.animal : 'bunny')}"></span>`}</div>
<div><div class="pm">${pill(p.status || 'Ongoing', /complet/i.test(p.status) ? 'done' : '')}${t ? `<span class="soft">${esc(t.title)}</span>` : ''}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="soft dt">${esc(dates(p))}</span></div></a>`; };
const subnav = html => { const s = document.querySelector('.sub'); if (s) s.innerHTML = html; };
const researchSub = (c, current) => subnav(`<a href="research.html"${current === 'o' ? ' aria-current="page"' : ''}>Overview</a>` + shown(c.themes).map(t => `<a href="theme.html#${esc(slugOf(t))}"${current === t.id ? ' aria-current="page"' : ''}>${esc(t.title)}</a>`).join('') + (c.visibility.projects !== false ? `<a href="projects.html"${current === 'p' ? ' aria-current="page"' : ''}>Projects</a>` : ''));
const peopleSub = (c, current) => subnav(`<a href="people.html"${current === 'The team' ? ' aria-current="page"' : ''}>The team</a>` + TEAM.slice(0, 2).map(m => `<a href="person.html#${esc(pkey(m))}"${m.name === current ? ' aria-current="page"' : ''}>${esc(m.name)}</a>`).join('')
  + (c.visibility.animals !== false ? '<a href="people.html#animals">Animal team</a>' : '') + '<a href="people.html#collaborators">Collaborators</a>');
const intro = (id, t) => { const e = $(id); if (e) e.innerHTML = paras(t); };
const hashRoute = fn => { window.onhashchange = fn; fn(); };

const R = {
  index(c) {
    $('mission').textContent = c.pagetext.home;
    /* Menus saved before the blog existed have no blog link: put one after news. */
    const menu = shown(c.menu).map(col => ({ ...col, links: [...(col.links || [])] }));
    if (!menu.some(col => col.links.some(l => /^\/?blog(\.html)?(#|$)/.test(l.href || '')))) {
      const col = menu.find(col => col.links.some(l => /^\/?news(\.html)?(#|$)/.test(l.href || ''))) || menu[menu.length - 1];
      if (col) { const i = col.links.findIndex(l => /^\/?news/.test(l.href || '')); col.links.splice(i + 1, 0, { id: 'blog-auto', text: 'blog', href: '/blog', badge: 'new', show: true }); }
    }
    $('dir').innerHTML = menu.map((col, i) => `<section><h2><span class="head" data-head="${['bunny', 'tort', 'bear', 'chick', 'guinea', 'cat'][i % 6]}"></span>${esc(col.title)}</h2>
${(col.links || []).filter(l => l.show !== false && c.visibility[pageOf(l.href)] !== false).map(l => `<a href="${esc(href(l.href))}">${esc(l.text)}${l.badge ? ` <span class="new">${esc(l.badge)}</span>` : ''}${l.lock ? ' <svg width="12" height="14" viewBox="0 0 13 15" aria-hidden="true"><rect x="1" y="6.5" width="11" height="8" rx="2" fill="currentColor"/><path d="M3.5 6.5V4.5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' : ''}</a>`).join('')}</section>`).join('');
    heads($('dir'));
  },
  research(c) {
    const t = shown(c.themes), pubs = shown(c.pubs), feat = shown(c.projects).filter(p => p.featured);
    const old = t.find(x => slugOf(x) === location.hash.slice(1)); if (old) { location.replace('theme.html#' + slugOf(old)); return; }
    intro('r-intro', c.pagetext.research);
    const tints = ['#fbe4e9', '#fce7db', '#fcf2d6', '#eaf1df', '#e3eef8', '#f1e6fa'];
    $('themes').innerHTML = t.map((x, i) => `<a class="tcard" href="theme.html#${esc(slugOf(x))}" style="--tc:${tints[i % tints.length]}"><span class="tnum">Theme ${i + 1}</span>
<span class="tpic">${x.picture ? `<img src="${esc(blobURL(x.picture))}" alt="">` : `<span class="head" data-head="${esc(x.animal)}"></span>`}</span>
<b>${esc(x.title)}</b><span class="tsum">${esc(x.summary)}</span><span class="tgo">Explore →</span></a>`).join('');
    /* topics: keywords (tags) over time and together */
    const kw = {}; pubs.forEach(p => tagList(p).forEach(k => { const key = k.toLowerCase(); (kw[key] = kw[key] || { name: k, pubs: [] }).pubs.push(p); }));
    const keys = Object.values(kw).sort((a, b) => b.pubs.length - a.pubs.length || a.name.localeCompare(b.name)).slice(0, 14);
    const yrs = pubs.map(p => +p.year).filter(Boolean), y0 = Math.min(...yrs), y1 = Math.max(...yrs);
    const shade = n => n ? `background:color-mix(in srgb,var(--accent) ${Math.min(100, 18 + n * 18)}%,transparent)` : '';
    const over = () => { if (!keys.length || !yrs.length) return '<p class="soft">Topics appear here once papers have tags.</p>';
      const years = []; for (let y = y0; y <= y1; y++) years.push(y);
      return `<div class="hm" style="grid-template-columns:auto repeat(${years.length},28px)"><span></span>${years.map(y => `<span class="hy">\u2019${String(y).slice(2)}</span>`).join('')}
${keys.map(k => `<span class="hk">${esc(k.name)}</span>${years.map(y => { const n = k.pubs.filter(p => +p.year === y).length; return `<span class="hc" style="${shade(n)}" title="${esc(k.name)}, ${y}: ${n} paper${n === 1 ? '' : 's'}"></span>`; }).join('')}`).join('')}</div>`; };
    const together = () => { if (keys.length < 2) return '<p class="soft">This view appears once papers have two or more tags.</p>';
      return `<div class="hm" style="grid-template-columns:auto repeat(${keys.length},28px)"><span></span>${keys.map(k => `<span class="hy vert">${esc(k.name)}</span>`).join('')}
${keys.map(a => `<span class="hk">${esc(a.name)}</span>${keys.map(b => { const n = a === b ? 0 : a.pubs.filter(p => b.pubs.includes(p)).length; return `<span class="hc${a === b ? ' self' : ''}" style="${shade(n)}" title="${esc(a.name)} + ${esc(b.name)}: ${n} paper${n === 1 ? '' : 's'}"></span>`; }).join('')}`).join('')}</div>`; };
    const view = v => { $('tv-over').setAttribute('aria-selected', v === 'over'); $('tv-tog').setAttribute('aria-selected', v === 'tog');
      $('topic-note').textContent = v === 'over' ? 'Papers per keyword, by year.' : 'Papers that share two keywords.';
      $('topic-chart').innerHTML = (v === 'over' ? over() : together()) + `<div class="hl soft">Papers: ${[1, 2, 3, 4].map(n => `<i style="${shade(n)}"></i>${n}${n === 4 ? '+' : ''}`).join(' ')}</div>`; };
    $('tv-over').onclick = () => view('over'); $('tv-tog').onclick = () => view('tog'); view('over');
    network($('net'), pubs, 'Everyone who has written a paper with us. A line joins two people who wrote a paper together.', true);
    const pc = shown(c.projects);
    $('featured').innerHTML = c.visibility.projects !== false && pc.length ? `<h2>${W(c, 's_featured')}</h2><p>${W(c, 's_featured_sub')}</p><ul class="plist">${(feat.length ? feat : pc.slice(0, 3)).map(p => { const th = themeOf(c, p.theme), n = pubs.filter(x => (x.projects || []).includes(p.id)).length;
      return `<li><a class="pico" href="project.html#${esc(slugOf(p))}">${p.picture ? `<img src="${esc(blobURL(p.picture))}" alt="">` : `<span class="head" data-head="${esc(th ? th.animal : 'bunny')}"></span>`}</a><div><a href="project.html#${esc(slugOf(p))}" class="plt">${esc(p.title)}</a>${p.featured ? ' <span class="bs">featured</span>' : ''}
<div class="soft pmeta">${[p.status, th && th.title, dates(p), n ? `${n} publication${n === 1 ? '' : 's'}` : ''].filter(Boolean).map(esc).join(' \u00b7 ')}</div><p>${esc(p.summary)}</p></div></li>`; }).join('')}</ul><p><a href="projects.html">All projects →</a></p>` : '';
    $('featured').hidden = !$('featured').innerHTML;
    const allk = Object.values(kw).sort((a, b) => b.pubs.length - a.pubs.length);
    $('kw').innerHTML = allk.length ? `<div class="badges">${allk.map(k => `<a class="tg2 ${tagClass(k.name)}" href="publications.html#kw-${esc(slugify(k.name))}">${esc(k.name)}</a>`).join('')}</div>` : '';
    $('kw').hidden = !allk.length;
    $('involved').hidden = c.visibility.join === false;
    $('next').innerHTML = t[0] ? `<a href="theme.html#${esc(slugOf(t[0]))}">${esc(t[0].title)} →</a>` : '';
    researchSub(c, 'o'); heads();
    const m = $('meadow'); if (m && !m.dataset.on && window.hoppers) { m.dataset.on = 1; const w = Math.max(44, Math.min(70, m.clientWidth / 6)); window.hoppers(m, [['bunny', w], ['hamster', w * .95], ['guinea', w], ['tort', w * 1.3], ['chick', w * .8]], { y0: .72, y1: .95, reach: .3, depth: true }); }
  },
  theme(c) {
    hashRoute(() => {
      const t = shown(c.themes), i = Math.max(0, t.findIndex(x => slugOf(x) === location.hash.slice(1))), x = t[i], el = $('th');
      if (!x) { el.innerHTML = '<p class="soft">This theme isn\u2019t available.</p>'; return; }
      const pubs = shown(c.pubs).filter(p => (p.themes || []).includes(x.id)), projs = shown(c.projects).filter(p => p.theme === x.id);
      document.title = `${x.title} · ${c.lab.name}`; $('crumb').textContent = x.title;
      el.innerHTML = `<div class="thh"><div><p class="soft">Theme ${i + 1}</p><h1>${esc(x.title)}</h1>${x.summary ? `<p class="lead">${esc(x.summary)}</p>` : ''}</div>
<div class="thpic">${x.picture ? `<img src="${esc(blobURL(x.picture))}" alt="">` : `<span class="head" data-head="${esc(x.animal)}"></span>`}</div></div>
<div class="thb">${paras(x.body)}</div>
${lines(x.refs).length ? `<h2>References</h2><ul class="refl">${lines(x.refs).map(r => `<li>${inline(r)}</li>`).join('')}</ul>` : ''}
${projs.length && c.visibility.projects !== false ? `<h2>Projects</h2><div class="projs">${projs.map(p => projCard(c, p)).join('')}</div>` : ''}
${pubs.length ? `<h2>Publications</h2><ol class="pubs">${pubs.sort((a, b) => (b.year || 0) - (a.year || 0)).map(pubItem).join('')}</ol>` : ''}
<nav class="pn">${i > 0 ? `<a href="theme.html#${esc(slugOf(t[i - 1]))}">← ${esc(t[i - 1].title)}</a>` : '<a href="research.html">← Overview</a>'}${t[i + 1] ? `<a href="theme.html#${esc(slugOf(t[i + 1]))}">${esc(t[i + 1].title)} →</a>` : ''}</nav>`;
      heads(el); scrollTo(0, 0);
      researchSub(c, x.id);
    });
  },
  projects(c) {
    intro('p-intro', c.pagetext.projects);
    const ps = shown(c.projects).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    const groups = [['Ongoing', p => !/complet/i.test(p.status)], ['Completed', p => /complet/i.test(p.status)]];
    $('plist').innerHTML = ps.length ? groups.map(([g, f]) => { const l = ps.filter(f); return l.length ? `<h2 class="pg">${g}</h2><div class="projs">${l.map(p => projCard(c, p)).join('')}</div>` : ''; }).join('')
      : `<div class="empty"><span class="head" data-head="tort"></span><h2 style="margin-top:10px">Projects coming soon</h2><p class="soft" style="margin:8px auto 0;max-width:30em">Our first projects are on their way.</p></div>`;
    researchSub(c, 'p'); heads();
  },
  project(c) {
    hashRoute(() => {
      const ps = shown(c.projects), p = ps.find(x => slugOf(x) === location.hash.slice(1)) || ps[0], el = $('proj');
      if (!p) { el.innerHTML = '<p class="soft">This project isn\u2019t available.</p><p><a href="projects.html">All projects</a></p>'; return; }
      const t = themeOf(c, p.theme), rel = shown(c.pubs).filter(x => (x.projects || []).includes(p.id));
      document.title = `${p.title} · ${c.lab.name}`; $('crumb').textContent = p.title;
      el.innerHTML = `<div class="ph"><div><div class="pm">${pill(p.status || 'Ongoing', /complet/i.test(p.status) ? 'done' : '')}${t ? `<a href="theme.html#${esc(slugOf(t))}" class="soft">${esc(t.title)}</a>` : ''}</div><h1>${esc(p.title)}</h1>${p.summary ? `<p class="lead">${esc(p.summary)}</p>` : ''}
<dl class="facts">${[['When', dates(p)], ['Funding', p.funding], ['Collaborators', p.collaborators]].filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}${safe(p.website) ? `<dt>Website</dt><dd><a href="${esc(p.website)}">${esc(p.website.replace(/^https:\/\//, ''))}</a></dd>` : ''}</dl></div>
<div class="pic big">${p.picture ? `<img src="${esc(blobURL(p.picture))}" alt="">` : `<span class="head" data-head="${esc(t ? t.animal : 'bunny')}"></span>`}</div></div>
<div class="pbody">${paras(p.body)}</div>
${rel.length || lines(p.otherpubs).length ? `<h2 style="margin-top:30px">Publications</h2>${rel.length ? `<ol class="pubs">${rel.map(pubItem).join('')}</ol>` : ''}${lines(p.otherpubs).length ? `<ul class="other">${lines(p.otherpubs).map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : ''}` : ''}
<p style="margin-top:26px"><a href="projects.html">← All projects</a></p>`;
      heads(el); scrollTo(0, 0);
    });
    researchSub(c, 'p');
  },
  people(c) {
    intro('pe-intro', c.pagetext.people);
    $('grid').innerHTML = TEAM.map(m => `<article class="mem">${tile(m)}<div class="cap"><div class="nmrow"><span class="nm1"><h2><a href="person.html#${esc(pkey(m))}">${esc(m.name)}</a></h2>${m.badge ? `<span class="tag">${esc(m.badge)}</span>` : ''}</span>
<span class="pills">${m.email ? `<a href="mailto:${esc(m.email)}">✉ email</a>` : ''}<a href="person.html#${esc(pkey(m))}">profile →</a></span></div><p class="rl2">${esc(m.role)}</p></div></article>`).join('');
    const al = c.visibility.alumni !== false ? ALUMNI : [];
    $('alumni').innerHTML = al.length ? `<h2>${W(c, 's_alumni')}</h2><ul class="alum">${al.map(a => `<li><b>${safe(a.link) ? `<a href="${esc(a.link)}">${esc(a.name)}</a>` : esc(a.name)}</b><span>${esc([a.role, a.years].filter(Boolean).join(', '))}</span>${a.now ? `<span class="soft">Now: ${esc(a.now)}</span>` : ''}</li>`).join('')}</ul>` : '';
    $('alumni').hidden = !al.length;
    const pets = c.visibility.animals !== false ? shown(c.animals) : [], kind = s => /rabbit/i.test(s) ? 'bunny' : /tort/i.test(s) ? 'tort' : /guinea/i.test(s) ? 'guinea' : /hamster/i.test(s) ? 'hamster' : 'chick';
    $('animals').hidden = c.visibility.animals === false;
    $('critters').innerHTML = pets.length ? pets.map((a, i) => `<a class="pet" href="animal.html#${esc(petKey(a))}" style="--tilt:${[-2, 1.5, -1, 2][i % 4]}deg;--pc:${esc(petColor(a))}">
<div class="snap">${petPic(a)}<span class="nm">${esc(a.name)}</span></div>
<div class="pb"><div class="pills">${petTags(a)}</div><p class="sp">${esc([a.species, a.breed].filter(Boolean).join(' · '))}</p><span class="meet">Meet ${esc(a.name)} <span aria-hidden="true">\u2192</span></span></div></a>`).join('')
      : `<div class="pets-empty"><span class="head" data-head="guinea"></span><span class="head" data-head="bunny"></span><span class="head" data-head="tort"></span><p><b>Our furry and shelled therapists are moving in soon.</b><br><span class="soft">Their profiles will appear here.</span></p></div>`;
    network($('net'), shown(c.pubs), c.collab.intro);
    peopleSub(c, 'The team'); heads();
  },
  animal(c) {
    const pets = c.visibility.animals !== false ? shown(c.animals) : [];
    hashRoute(() => {
      const k = decodeURIComponent(location.hash.slice(1)), a = pets.find(x => petKey(x) === k || x.id === k) || pets[0];
      if (!a) { $('ani').innerHTML = '<p>Our animal team is moving in soon. <a href="people.html#animals">Back to the team</a></p>'; return; }
      document.title = `${a.name} · ${c.lab.name}`; $('crumb').textContent = a.name;
      $('ani').style.setProperty('--pc', petColor(a));
      $('ani').innerHTML = `<div class="snap big">${petPic(a)}</div>
<div><div class="tags">${petTags(a)}</div><h1>${esc(a.name)}</h1><p class="sp">${esc([a.species, a.breed, a.sex !== 'Not sure' ? a.sex : ''].filter(Boolean).join(' · '))}</p>${petFacts(a)}
${chips('Personality', a.traits)}${chips('Loves', a.likes)}</div>`;
      $('ani-more').innerHTML = (a.bio ? `<section><h2>About ${esc(a.name)}</h2>${paras(a.bio)}</section>` : '') + (a.fact ? `<section class="fact"><b>Fun fact</b><p>${esc(a.fact)}</p></section>` : '');
      const others = pets.filter(x => x !== a);
      $('ani-others').innerHTML = others.length ? `<h2>More friends</h2><div class="mini">${others.map(x => `<a href="animal.html#${esc(petKey(x))}" style="--pc:${esc(petColor(x))}"><span class="snap">${petPic(x)}</span><b>${esc(x.name)}</b><span class="soft">${esc(x.role || x.species || '')}</span></a>`).join('')}</div>` : '';
      peopleSub(c, ''); heads(); scrollTo(0, 0);
    });
  },
  person(c, live) {
    hashRoute(() => {
      const h = decodeURIComponent(location.hash.slice(1)), hit = TEAM.find(m => pkey(m) === h) || TEAM.find(m => m.id === h), m = hit || TEAM[0];
      if (!hit && h && !live) return;
      if (hit && h !== pkey(hit)) history.replaceState(null, '', '#' + pkey(hit));
      if (!m) return;
      document.title = `${m.name} · ${c.lab.name}`; $('crumb').textContent = m.name;
      const L = [['Website', m.website], ['LinkedIn', m.linkedin], ['GitHub', m.github], ['Google Scholar', m.scholar], ['ORCID', m.orcid], ['ResearchGate', m.researchgate], ['Bluesky / X', m.social], ['OSF', m.osf], ['CV', m.cv], [m.otherLabel || 'Link', m.otherUrl]];
      const pills = (m.email ? `<a href="mailto:${esc(m.email)}">✉ ${esc(m.email)}</a>` : '') + L.filter(([, u]) => safe(u)).map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join('');
      $('prof').innerHTML = `${tile(m, true)}<div>${m.badge ? `<span class="tag">${esc(m.badge)}</span>` : ''}<h1>${esc(m.name)}</h1>${m.role ? `<p class="s">${esc(m.role)}</p>` : ''}<div class="pills">${pills}</div></div>`;
      $('bio').innerHTML = paras(m.bio) || '<p class="soft">Bio coming soon.</p>';
      pubList($('mypubs'), shown(c.pubs), p => splitAuthors(p.authors).some(n => spellings(m).includes(norm(n))));
      peopleSub(c, m.name); heads();
    });
  },
  publications(c) {
    const pubs = shown(c.pubs), themes = shown(c.themes);
    intro('pu-intro', c.pagetext.publications);
    const types = [...new Set(pubs.map(p => p.type).filter(Boolean))].sort();
    const plural = t => /s$/.test(t) ? t : t.replace(/y$/, 'ie') + 's';
    const limits = [['all', 'Everything'], ['selected', 'Selected publications']].concat(types.map(t => ['type:' + t, plural(t)]), themes.map(t => ['theme:' + t.id, t.title]));
    const sorts = [['year', 'Year'], ['title', 'Title'], ['type', 'Type'], ['theme', 'Research theme'], ['status', 'Status']];
    const hashPreset = () => { const h = location.hash.slice(1); if (h === 'preprints') return { limit: 'type:Preprint' }; if (h === 'by-topic') return { sort: 'theme' };
      if (h.startsWith('kw-')) { const k = pubs.flatMap(tagList).find(x => slugify(x) === h.slice(3)); if (k) return { q: k }; } return {}; };
    let st = { sort: 'year', limit: 'all', q: '', ...hashPreset() };
    try { const sv = JSON.parse(sessionStorage.getItem('pub-filters') || 'null'); if (sv && !location.hash) st = { ...st, ...sv }; } catch (e) {}
    $('pf-sort').innerHTML = sorts.map(([v, t]) => `<option value="${v}"${st.sort === v ? ' selected' : ''}>${t}</option>`).join('');
    $('pf-limit').innerHTML = limits.map(([v, t]) => `<option value="${esc(v)}"${st.limit === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
    $('pf-q').value = st.q;
    const draw = () => {
      try { sessionStorage.setItem('pub-filters', JSON.stringify(st)); } catch (e) {}
      const q = st.q.trim().toLowerCase();
      let l = pubs.filter(p => st.limit === 'all' || (st.limit === 'selected' ? p.selected : st.limit.startsWith('type:') ? p.type === st.limit.slice(5) : (p.themes || []).includes(st.limit.slice(6))));
      if (q) l = l.filter(p => [p.title, p.abstract, Array.isArray(p.authors) ? p.authors.join(' ') : p.authors, p.tags, p.venue, p.type].join(' ').toLowerCase().includes(q));
      const byTitle = (a, b) => String(a.title).localeCompare(String(b.title)), byYr = (a, b) => (b.year || 0) - (a.year || 0) || byTitle(a, b);
      let groups;
      if (st.sort === 'title') groups = [['', l.sort(byTitle)]];
      else if (st.sort === 'theme') groups = themes.map(t => [t.title, l.filter(p => (p.themes || []).includes(t.id)).sort(byYr)]).concat([['Other', l.filter(p => !(p.themes || []).some(id => themes.some(t => t.id === id))).sort(byYr)]]);
      else { const key = { year: p => p.year || 'No year', type: p => p.type || 'Other', status: p => p.status || 'Published' }[st.sort];
        const ks = [...new Set(l.map(key))]; if (st.sort === 'year') ks.sort((a, b) => b - a); else ks.sort();
        groups = ks.map(k => [k, l.filter(p => key(p) === k).sort(byYr)]); }
      groups = groups.filter(([, g]) => g.length);
      $('pf-count').textContent = `${l.length} of ${pubs.length} shown`;
      $('pf-list').innerHTML = groups.length ? groups.map(([k, g]) => `${k !== '' ? `<h2 class="yrh">${esc(k)}</h2>` : ''}<ol class="pubs">${g.map(pubItem).join('')}</ol>`).join('')
        : `<p class="soft" style="margin-top:20px">Nothing matches. <button type="button" class="linkbtn" id="pf-clear">Show everything</button></p>`;
      const cl = $('pf-clear'); if (cl) cl.onclick = () => { st = { sort: 'year', limit: 'all', q: '' }; $('pf-sort').value = 'year'; $('pf-limit').value = 'all'; $('pf-q').value = ''; draw(); };
    };
    $('pf-sort').onchange = e => { st.sort = e.target.value; draw(); };
    $('pf-limit').onchange = e => { st.limit = e.target.value; draw(); };
    $('pf-q').oninput = e => { st.q = e.target.value; draw(); };
    window.onhashchange = () => { const h = hashPreset(); if (h.sort || h.limit || h.q) { st = { sort: 'year', limit: 'all', q: '', ...h }; $('pf-sort').value = st.sort; $('pf-limit').value = st.limit; $('pf-q').value = st.q; draw(); } };
    draw();
  },
  news(c) { posts(c, 'news'); },
  blog(c) { posts(c, 'blog'); },
  join(c) {
    intro('j-intro', c.pagetext.join);
    const cols = ['var(--pink)', 'var(--peach)', 'var(--yel)', 'var(--paw)'], pos = shown(c.positions);
    const ul = t => `<ul>${lines(t).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    $('jobs').innerHTML = pos.length ? pos.map((j, i) => `<article class="job" id="job-${esc(j.id)}"><h2>${esc(j.title)}</h2>${j.meta ? `<p class="meta">${esc(j.meta)}</p>` : ''}${paras(j.text)}
${lines(j.needs).length || lines(j.nice).length ? `<div class="row needs">${lines(j.needs).length ? `<div><h3>You will need</h3>${ul(j.needs)}</div>` : ''}${lines(j.nice).length ? `<div><h3>Nice to have</h3>${ul(j.nice)}</div>` : ''}</div>` : ''}
<div class="apply">${window.renderApplyForm ? `<a class="btn fill" href="#apply-form" data-apply="${esc(j.title)}">Apply for this job ↓</a>` : `<h3>How to apply</h3>${safe(j.formUrl) ? `<p><a class="btn fill" href="${esc(j.formUrl)}">Apply for this job →</a></p>` : `<p>Send one email to <a href="mailto:${esc(c.lab.email)}">${esc(c.lab.email)}</a>.</p>`}
${lines(j.steps).length ? `<ol class="steps">${lines(j.steps).map((s, k) => `<li><i style="background:${cols[k % 4]}">${k + 1}</i><span>${esc(s)}</span></li>`).join('')}</ol>` : ''}
${j.subject ? `<div class="subj"><span class="soft" style="font-size:14px">Subject line</span><code id="subj${i}">${esc(j.subject)}</code><button class="btn" type="button" data-copy="subj${i}">Copy</button></div>` : ''}`}</div></article>`).join('')
      : '<div class="card"><p style="margin:0">We have no open positions right now. You\u2019re welcome to email us anyway.</p></div>';
    const faq = shown(c.faq);
    $('faq').innerHTML = faq.length ? `<h2>${W(c, 's_faq')}</h2>${faq.map(f => `<details class="qa"><summary>${esc(f.q)}</summary>${paras(f.a)}</details>`).join('')}` : '';
    if (window.renderApplyForm && $('apply-form')) window.renderApplyForm($('apply-form'), pos, c.lab);
    if (window.bindCopy) window.bindCopy();
  },
  donate(c) {
    const icons = ['guinea', 'bunny', 'tort', 'cat', 'bear', 'chick'];
    $('d-intro').textContent = c.donate.intro;
    $('d-roles').innerHTML = pairs(c.donate.animals).map(([h, p], i) => `<div class="rl"><span class="head" data-head="${/rabbit|bunn/i.test(h) ? 'bunny' : /tort|turtle/i.test(h) ? 'tort' : /guinea/i.test(h) ? 'guinea' : /hamster/i.test(h) ? 'hamster' : icons[i % 6]}"></span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></div>`).join('');
    $('d-promise').innerHTML = lines(c.donate.promises).map(x => `<li>${esc(x)}</li>`).join('');
    heads();
    if (window.renderDonateForm && $('donate-form')) window.renderDonateForm($('donate-form'), c.lab);
  }
};
/* news and blog: list, then one post at #its-address; photos placed with [photo N] or shown at the end */
function posts(c, kind) {
  const box = $('posts'), list = shown(c[kind]).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  intro('n-intro', c.pagetext[kind]);
  const pics = ['bunny', 'guinea', 'hamster', 'tort', 'bear', 'cat', 'chick'];
  const cover = p => p.cover ? `<img src="${esc(blobURL(p.cover))}" alt="">` : (p.photos && p.photos[0] ? `<img src="${esc(blobURL(p.photos[0].id))}" alt="">` : `<span class="head" data-head="${pics[(p.title || '').length % pics.length]}"></span>`);
  const sum = p => p.summary || String(p.body || '').replace(/\[photo \d+\]/gi, '').split(/\n\s*\n/).find(x => x.trim()) || '';
  const fig = ph => `<figure class="ph1"><img src="${esc(blobURL(ph.id))}" alt="${esc(ph.caption || '')}" loading="lazy">${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ''}</figure>`;
  const bodyHTML = p => { const ph = p.photos || [], used = new Set();
    const html = String(p.body || '').split(/\n\s*\n/).map(x => { const m = x.trim().match(/^\[photo (\d+)\]$/i); if (m) { const i = +m[1] - 1; if (ph[i]) { used.add(i); return fig(ph[i]); } return ''; } return paras(x); }).join('');
    const rest = ph.filter((_, i) => !used.has(i));
    return html + (rest.length ? `<div class="gal2">${rest.map(fig).join('')}</div>` : ''); };
  hashRoute(() => {
    const h = location.hash.slice(1), p = h && list.find(p => slugOf(p) === h || 'p-' + p.id === h);
    $('news-intro').hidden = !!p;
    if (!p) {
      box.innerHTML = list.length ? `<div class="posts">${list.map(p => `<a class="post" href="#${esc(slugOf(p))}"><div class="cv">${cover(p)}</div><div><div class="meta">${esc(when(p.date))}${p.author ? ' · ' + esc(p.author) : ''}</div><h2>${esc(p.title)}</h2><p class="soft" style="margin:0">${esc(sum(p).replace(/[#*_]/g, '').slice(0, 220))}</p></div></a>`).join('')}</div>`
        : `<div class="empty"><span class="head" data-head="${kind === 'blog' ? 'hamster' : 'guinea'}"></span><h2 style="margin-top:10px">Nothing here yet</h2><p class="soft" style="margin:8px auto 0;max-width:30em">Our first ${kind === 'blog' ? 'blog post' : 'story'} is on its way. Check back soon.</p></div>`;
      heads(box); return; }
    document.title = `${p.title} · ${c.lab.name}`;
    const author = TEAM.find(m => m.name === p.author);
    box.innerHTML = `<article class="full"><p style="margin-top:6px"><a href="#">← All ${kind === 'blog' ? 'blog posts' : 'news'}</a></p><h1 style="margin-top:6px">${esc(p.title)}</h1>
<div class="meta">${esc(when(p.date))}${p.author ? ' · ' + (author ? `<a href="person.html#${esc(pkey(author))}">${esc(p.author)}</a>` : esc(p.author)) : ''}</div>${p.cover ? `<div class="cv">${cover(p)}</div>` : ''}<div class="body" style="margin-top:16px">${bodyHTML(p)}</div></article>`;
    scrollTo(0, 0);
  });
}
const which = document.body.dataset.render;
window.renderPage = (c, live) => { TEAM = shown(c.team); ALUMNI = shown(c.alumni); pkeys(); if (R[which]) R[which](c, live); };
}
