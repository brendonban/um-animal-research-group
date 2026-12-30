/* Admin → Donations: forms sent from the Donate an animal page ("donations" in Firestore). Admins only; never published. */
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STATUSES = ['New', 'Contacted', 'Meeting arranged', 'Accepted', 'Not suitable'];
const ROWS = [['phone', 'WhatsApp / phone'], ['email', 'Email'], ['location', 'Location'], ['breed', 'Breed'], ['pet', 'Name'], ['age', 'Age'], ['sex', 'Sex'], ['count', 'How many'], ['health', 'Health & temperament'], ['why', 'Why rehoming']];
let off = null, rows = [], filter = 'All', openId = null;
const when = t => t && t.toDate ? t.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const wa = p => { const d = String(p || '').replace(/\D/g, ''); return d.length >= 8 ? 'https://wa.me/' + (d.startsWith('0') ? '6' + d : d) : ''; };
window.renderDonations = root => {
  if (!window.FB) { root.innerHTML = '<div class="card2"><p>Donation forms only work on the Firebase version of the website.</p></div>'; return; }
  if (off) off();
  root.innerHTML = '<p class="hint">Loading\u2026</p>';
  off = FB.fs.collection('donations').orderBy('submittedAt', 'desc').onSnapshot(q => { rows = q.docs.map(d => ({ id: d.id, ...d.data() })); draw(root); },
    () => { root.innerHTML = '<div class="card2"><p>Couldn\u2019t read donation forms. Only admins, research coordinators and animal carers can see them, and the newest Firestore rules must be published.</p></div>'; });
};
function draw(root) {
  if (!document.body.contains(root)) { if (off) off(); off = null; return; }
  const count = s => s === 'All' ? rows.length : rows.filter(r => (r.status || 'New') === s).length;
  const list = rows.filter(r => filter === 'All' || (r.status || 'New') === filter);
  root.innerHTML = `<div class="card2 privnote"><b>Private.</b> Only admins, research coordinators and animal carers see donation forms. They are never published. <span id="dmsg" class="hint" role="status"></span></div>
<div class="flt">${['All'].concat(STATUSES).map(s => `<button type="button" class="chip${filter === s ? ' on' : ''}" data-f="${s}">${s} <span>${count(s)}</span></button>`).join('')}</div>
<div class="acc">${list.map(r => `<div class="arow${openId === r.id ? ' open' : ''}" data-id="${esc(r.id)}"><div class="rh">
<button type="button" class="tg"><span class="car">\u25B8</span><span class="tt">${esc(r.kind || 'Animal')}${r.pet ? ' \u00b7 ' + esc(r.pet) : ''}</span><span class="hint">${esc(r.name)} \u00b7 ${esc(when(r.submittedAt))}</span></button>
<span class="stp stp-${esc((r.status || 'New').replace(/\s/g, ''))}">${esc(r.status || 'New')}</span></div>
<div class="rb">${openId === r.id ? body(r) : ''}</div></div>`).join('') || '<p class="hint" style="padding:14px">No donation forms here yet.</p>'}</div>`;
  root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(root); });
  root.querySelectorAll('.arow').forEach(row => {
    const id = row.dataset.id, r = rows.find(x => x.id === id);
    row.querySelector('.tg').onclick = () => { openId = openId === id ? null : id; draw(root); };
    const st = row.querySelector('[data-status]');
    if (st) st.onchange = async () => { try { await FB.fs.doc('donations/' + id).update({ status: st.value }); } catch (e) { root.querySelector('#dmsg').textContent = 'Couldn\u2019t save. Your role can\u2019t change donation forms.'; } };
    const del = row.querySelector('[data-del]');
    if (del) del.onclick = async () => {
      if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'Click again to delete for good'; return; }
      try { await FB.fs.doc('donations/' + id).delete(); openId = null; } catch (e) { root.querySelector('#dmsg').textContent = 'Couldn\u2019t delete it.'; }
    };
    const nt = row.querySelector('[data-notes]');
    if (nt) { let t; nt.oninput = () => { clearTimeout(t); t = setTimeout(() => FB.fs.doc('donations/' + id).update({ notes: nt.value.slice(0, 3000) }).catch(() => {}), 600); }; }
  });
}
function body(r) {
  const link = wa(r.phone);
  return `<div style="display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:18px;align-items:start">
${r.photo ? `<a href="${esc(r.photo)}" target="_blank" rel="noopener"><img src="${esc(r.photo)}" alt="Photo of the ${esc((r.kind || 'animal').toLowerCase())}" style="width:100%;border-radius:14px"></a>` : '<span></span>'}
<div class="sub" style="margin:0"><dl>${ROWS.filter(([k]) => r[k]).map(([k, l]) => `<dt>${l}</dt><dd>${esc(r[k])}</dd>`).join('')}</dl>
<div class="acts">${link ? `<a class="mini" href="${esc(link)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${r.email ? `<a class="mini" href="mailto:${esc(r.email)}">Email</a>` : ''}</div></div></div>
<div class="fg" style="margin-top:14px"><label class="fl">Status<select data-status>${STATUSES.map(s => `<option${s === (r.status || 'New') ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
<label class="fl w">Notes (private)<textarea data-notes class="short">${esc(r.notes)}</textarea></label></div>
<div class="acts" style="margin-top:14px"><button type="button" class="mini danger" data-del>Delete form</button></div>`;
}
}
