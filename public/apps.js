/* Admin → Applications: a private applicant tracker with ready-to-copy email replies.
   Saved straight away to "private/apps" and "private/templates" (editors only; never published). */
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const STATUSES = ['New', 'Reviewing', 'Interview', 'Offer', 'Accepted', 'Not selected', 'Withdrawn'];
const TEMPLATES = { sender: 'Brendon Ban', items: [
  { id: 'received', name: 'Application received', status: 'Reviewing', subject: 'Your application to {lab}: {position}',
    body: 'Dear {first},\n\nThank you for applying for the {position} position at {lab}. We have received your application and will review it carefully. We aim to get back to you within two weeks.\n\nBest regards,\n{sender}\n{lab}' },
  { id: 'interview', name: 'Interview invitation', status: 'Interview', subject: 'Interview invitation: {position} at {lab}',
    body: 'Dear {first},\n\nThank you for your interest in the {position} position. We enjoyed reading your application and would like to invite you to a short interview of about 20 to 30 minutes.\n\nCould you reply with two or three times that suit you over the next week? The interview can be online or on campus at Universiti Malaya.\n\nBest regards,\n{sender}\n{lab}' },
  { id: 'offer', name: 'Offer', status: 'Offer', subject: 'Offer: {position} at {lab}',
    body: 'Dear {first},\n\nWe are delighted to offer you the {position} position at {lab}. Thank you for taking the time to meet us.\n\nPlease let us know within one week whether you would like to accept. Once you confirm, we will send details about your start date and first meeting.\n\nWe look forward to working with you.\n\nBest regards,\n{sender}\n{lab}' },
  { id: 'reject', name: 'Not selected', status: 'Not selected', subject: 'Your application to {lab}',
    body: 'Dear {first},\n\nThank you for applying for the {position} position at {lab}, and for the time you put into your application.\n\nAfter careful consideration, we will not be moving forward with your application this time. We received many strong applications, and this was not an easy decision.\n\nWe encourage you to apply again for future openings, and we wish you all the best.\n\nBest regards,\n{sender}\n{lab}' }
] };

let subs = {}, db, apps = [], tpl = null, filter = 'All', openId = null, preview = null, timers = {}, root;
const save = (path, data) => { clearTimeout(timers[path]); msg('Saving\u2026'); timers[path] = setTimeout(async () => {
  try { await db.doc(path).set({ ...data, savedAt: Date.now() }); msg('Saved'); } catch (e) { msg('Couldn\u2019t save. Only editors can change applications.'); } }, 500); };
const saveApps = () => save('private/apps', { items: apps });
const saveTpl = () => save('private/templates', tpl);
const msg = t => { const m = root && root.querySelector('#amsg'); if (m) m.textContent = t; };
const fill = (t, a) => { const lab = (window.appsLab && window.appsLab().name) || 'our lab';
  const v = { name: a.name || '', first: (a.name || '').trim().split(/\s+/)[0] || 'there', position: a.position || 'research', lab, sender: tpl.sender || lab, email: a.email || '' };
  return String(t || '').replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m); };
const copy = async (text, btn) => { try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch (e) { btn.textContent = 'Select the text and copy'; } setTimeout(() => btn.textContent = btn.dataset.label, 1800); };

function draw() {
  const counts = s => s === 'All' ? apps.length : apps.filter(a => a.status === s).length;
  const list = apps.filter(a => filter === 'All' || a.status === filter).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const jobs = (window.appsJobs ? window.appsJobs() : []).map(j => j.title);
  root.innerHTML = `<div class="card2 privnote"><b>Private.</b> Only admins and research coordinators see this list. It is never published. <span id="amsg" class="hint" role="status"></span></div>
<div class="flt">${['All'].concat(STATUSES).map(s => `<button type="button" class="chip${filter === s ? ' on' : ''}" data-f="${s}">${s} <span>${counts(s)}</span></button>`).join('')}</div>
<button type="button" class="add" id="addapp">+ Add applicant</button>
<div class="acc">${list.map(a => `<div class="arow${openId === a.id ? ' open' : ''}" data-id="${esc(a.id)}"><div class="rh">
<button type="button" class="tg"><span class="car">\u25B8</span><span class="tt">${esc(a.name || 'New applicant')}</span><span class="hint">${esc(a.position || '')}</span></button>
<span class="stp stp-${esc((a.status || 'New').replace(/\s/g, ''))}">${esc(a.status || 'New')}</span></div>
<div class="rb">${openId === a.id ? body(a, jobs) : ''}</div></div>`).join('') || '<p class="hint" style="padding:14px">No applicants here yet.</p>'}</div>
<details class="tpl"><summary>Edit email templates</summary>${tplEditor()}</details>`;
  bind();
}
function body(a, jobs) {
  const opts = jobs.includes(a.position) || !a.position ? jobs : jobs.concat(a.position);
  return `<div class="fg">
<label class="fl">Name<input data-a="name" value="${esc(a.name)}"></label>
<label class="fl">Email<input data-a="email" type="email" value="${esc(a.email)}"></label>
<label class="fl">Position<select data-a="position"><option value="">\u2014</option>${opts.map(j => `<option${j === a.position ? ' selected' : ''}>${esc(j)}</option>`).join('')}</select></label>
<label class="fl">Received<input data-a="date" type="date" value="${esc(a.date)}"></label>
<label class="fl">Status<select data-a="status">${STATUSES.map(s => `<option${s === a.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
<label class="fl">Interview<input data-a="interview" type="datetime-local" value="${esc(a.interview)}"></label>
<label class="fl w">Notes<textarea data-a="notes" class="short">${esc(a.notes)}</textarea></label></div>
${subsHTML(a)}<div class="mail"><span class="lb">Reply with</span><div class="acts">${tpl.items.map(t => `<button type="button" class="mini${preview === t.id ? ' on' : ''}" data-tpl="${esc(t.id)}">${esc(t.name)}</button>`).join('')}</div>
<div class="pvw"></div></div>
<div class="acts" style="margin-top:14px"><button type="button" class="mini danger" data-del>Delete applicant</button></div>`;
}
const ROWS = [['phone', 'Phone'], ['location', 'Based in'], ['qualification', 'Qualification'], ['university', 'University'], ['graduation', 'Graduation'], ['cgpa', 'CGPA'], ['time', 'Full or part-time'], ['start', 'Earliest start'], ['hours', 'Hours a week'], ['eligible', 'Can work in Malaysia'], ['links', 'Links'], ['heard', 'Heard about it']];
const FILES = { cv: 'CV', transcript: 'Transcript', other: 'Other file' };
function subsHTML(a) {
  const s = subs[a.id]; if (!s) return '';
  return `<div class="sub"><span class="lb">Their application</span><dl>${ROWS.filter(([k]) => s[k]).map(([k, l]) => `<dt>${l}</dt><dd>${esc(s[k])}</dd>`).join('')}</dl>
${s.cover ? `<details><summary>Cover letter</summary><p class="cov">${esc(s.cover)}</p></details>` : ''}
<div class="acts">${Object.entries(s.files || {}).map(([k, path]) => `${/^https:\/\//.test(path) ? `<a class="mini" href="${esc(path)}" target="_blank" rel="noopener">Open ${FILES[k] || k}</a>` : ''}`).join('')}</div></div>`;
}
function pvHTML(a) {
  const t = preview && tpl.items.find(t => t.id === preview); if (!t) return '';
  const subj = fill(t.subject, a), bod = fill(t.body, a);
  return `<div class="draft"><div class="dl"><span class="hint">To</span><b>${esc(a.email || 'add an email above')}</b>${a.email ? `<button type="button" class="mini" data-cp="to" data-label="Copy">Copy</button>` : ''}</div>
<div class="dl"><span class="hint">Subject</span><b>${esc(subj)}</b><button type="button" class="mini" data-cp="subj" data-label="Copy">Copy</button></div>
<pre>${esc(bod)}</pre><div class="acts"><button type="button" class="btn fill" data-cp="body" data-label="Copy email text">Copy email text</button>
${t.status && t.status !== a.status ? `<button type="button" class="mini" data-mark="${esc(t.status)}">Mark as ${esc(t.status)}</button>` : ''}</div></div>`;
}
function tplEditor() {
  return `<div class="fg"><label class="fl">Signed by<input data-t="sender" value="${esc(tpl.sender)}"></label>
<p class="hint fl w" style="margin:0">Use {first}, {name}, {position}, {lab}, {sender} and {email}. They are filled in for each applicant.</p></div>
${tpl.items.map(t => `<div class="tplrow" data-tid="${esc(t.id)}"><div class="fg"><label class="fl">Template name<input data-tf="name" value="${esc(t.name)}"></label>
<label class="fl">Sets status to<select data-tf="status"><option value="">\u2014</option>${STATUSES.map(s => `<option${s === t.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
<label class="fl w">Subject<input data-tf="subject" value="${esc(t.subject)}"></label><label class="fl w">Email text<textarea data-tf="body">${esc(t.body)}</textarea></label></div>
<button type="button" class="mini danger" data-tdel>Delete template</button></div>`).join('')}<button type="button" class="add" id="addtpl">+ Add template</button>`;
}
function bind() {
  root.querySelectorAll('.flt .chip').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
  root.querySelector('#addapp').onclick = () => { const a = { id: newId(), name: '', email: '', position: '', date: today(), status: 'New', interview: '', notes: '' }; apps.push(a); openId = a.id; preview = null; filter = 'All'; saveApps(); draw(); };
  root.querySelectorAll('.acc > .arow').forEach(row => {
    const a = apps.find(x => x.id === row.dataset.id);
    row.querySelector('.tg').onclick = () => { openId = openId === a.id ? null : a.id; preview = null; draw(); };
    const b = row.querySelector('.rb'); if (!b.firstChild) return;
    const pv = b.querySelector('.pvw');
    const paint = () => { pv.innerHTML = pvHTML(a);
      pv.querySelectorAll('[data-cp]').forEach(x => x.onclick = () => { const t = tpl.items.find(t => t.id === preview); copy(x.dataset.cp === 'to' ? a.email : x.dataset.cp === 'subj' ? fill(t.subject, a) : fill(t.body, a), x); });
      const mk = pv.querySelector('[data-mark]'); if (mk) mk.onclick = () => { a.status = mk.dataset.mark; saveApps(); draw(); }; };
    paint();
    b.addEventListener('input', e => { const f = e.target.dataset.a; if (!f) return; a[f] = e.target.value; saveApps();
      if (f === 'name') row.querySelector('.tt').textContent = a.name || 'New applicant';
      if (f === 'position') row.querySelector('.tg .hint').textContent = a.position;
      if (f === 'status') { const s = row.querySelector('.stp'); s.textContent = a.status; s.className = 'stp stp-' + a.status.replace(/\s/g, ''); }
      paint(); });
    b.querySelectorAll('[data-tpl]').forEach(x => x.onclick = () => { preview = preview === x.dataset.tpl ? null : x.dataset.tpl; b.querySelectorAll('[data-tpl]').forEach(y => y.classList.toggle('on', y.dataset.tpl === preview)); paint(); });
    const del = b.querySelector('[data-del]'); del.onclick = () => { if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'Tap again to delete'; return; } apps.splice(apps.indexOf(a), 1); openId = null; saveApps();
      if (subs[a.id] && window.FB) { const s = subs[a.id]; delete subs[a.id];
        FB.fs.doc('applications/' + a.id).delete().catch(() => msg('Couldn\u2019t delete the submitted application.')); }
      draw(); };
  });
  const te = root.querySelector('.tpl');
  te.addEventListener('input', e => { const x = e.target;
    if (x.dataset.t) { tpl[x.dataset.t] = x.value; saveTpl(); return; }
    const r = x.closest('.tplrow'); if (r && x.dataset.tf) { const t = tpl.items.find(t => t.id === r.dataset.tid); t[x.dataset.tf] = x.value; saveTpl(); } });
  te.querySelectorAll('[data-tdel]').forEach(b => b.onclick = () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; return; } tpl.items = tpl.items.filter(t => t.id !== b.closest('.tplrow').dataset.tid); saveTpl(); draw(); root.querySelector('.tpl').open = true; });
  te.querySelector('#addtpl').onclick = () => { tpl.items.push({ id: newId(), name: 'New template', status: '', subject: '', body: 'Dear {first},\n\n\n\nBest regards,\n{sender}\n{lab}' }); saveTpl(); draw(); root.querySelector('.tpl').open = true; };
}
window.renderApps = async el => {
  root = el; db = window.appsDb;
  if (!tpl) {
    el.innerHTML = '<p class="hint">Loading applications\u2026</p>';
    try {
      const [a, t] = await Promise.all([db.doc('private/apps').get(), db.doc('private/templates').get()]);
      apps = a.exists ? (a.data().items || []).map(x => ({ ...x })) : [];
      tpl = t.exists ? JSON.parse(JSON.stringify(t.data())) : JSON.parse(JSON.stringify(TEMPLATES));
      delete tpl.savedAt;
      if (window.FB) {
        const q = await db.collection('applications').get();
        let added = 0;
        q.docs.forEach(d => { const s = d.data(); subs[d.id] = s;
          if (!apps.some(x => x.id === d.id)) { added++;
            const t = s.submittedAt && s.submittedAt.toDate ? s.submittedAt.toDate() : new Date();
            apps.push({ id: d.id, web: true, name: s.name || '', email: s.email || '', position: s.job || '', status: 'New', interview: '', notes: '',
              date: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` }); } });
        if (added) saveApps();
      }
    } catch (e) { el.innerHTML = '<p>Couldn\u2019t load applications. Only editors can see them.</p>'; return; }
  }
  draw();
};
}
