/* Only used with Firebase: the animal donation form on the Donate an animal page.
   Donors sign in with Google, then the answers and one shrunken photo are saved in Firestore "donations/<id>".
   Only admins can read them, in Admin → Donations. */
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KINDS = ['Guinea pig', 'Rabbit', 'Tortoise'];
/* The photo is shrunk in the browser (longest side 1200px) to under about 600 KB, so it fits in one Firestore document. */
const shrink = file => new Promise((ok, no) => {
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => { URL.revokeObjectURL(url);
    let max = 1200, q = 0.82, out = '';
    for (let i = 0; i < 8; i++) {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      out = c.toDataURL('image/webp', q); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
      if (out.length < 600000) return ok(out);
      q -= 0.12; if (q < 0.5) { q = 0.8; max = Math.round(max * 0.75); }
    }
    no(new Error('too large'));
  };
  im.onerror = () => { URL.revokeObjectURL(url); no(new Error('not a picture')); };
  im.src = url;
});
window.renderDonateForm = async (el, lab) => {
  await FB.ready;
  const u = FB.user();
  if (!u) {
    el.innerHTML = `<div class="af gate"><h2>Donation form</h2><p>Sign in with your Google account to tell us about your animal. Only our team can see what you send.</p><p class="err" id="d-err" role="alert"></p><button class="btn fill" type="button" id="d-in">Sign in with Google to continue</button></div>`;
    document.getElementById('d-in').onclick = async () => { try { await FB.signIn(); window.renderDonateForm(el, lab); } catch (e) { document.getElementById('d-err').textContent = FB.authError(e); } };
    return;
  }
  el.innerHTML = `<form class="af" id="df" novalidate>
<h2>Donation form</h2><p class="soft">Signed in as <b>${esc(u.email)}</b> \u00b7 <a href="#" id="d-out">not you?</a> Fields marked * are required. It takes about 5 minutes; have a photo of your animal ready.</p>
<h3>About you</h3>
<label>Full name *<input id="d-name" required autocomplete="name" value="${esc(u.displayName || '')}"></label>
<label>Email<input id="d-email" type="email" value="${esc(u.email || '')}" readonly title="Your Google account email"></label>
<label>WhatsApp or phone number *<input id="d-phone" type="tel" required autocomplete="tel" placeholder="e.g. +60 12-345 6789"></label>
<label>Where you are (city or area)<input id="d-location" placeholder="e.g. Petaling Jaya"></label>
<h3>About your animal</h3>
<label>Animal *<select id="d-kind" required><option value="">Choose\u2026</option>${KINDS.map(k => `<option>${k}</option>`).join('')}</select></label>
<label>Breed or species<input id="d-breed" placeholder="e.g. Holland Lop, Sulcata"></label>
<label>Its name<input id="d-pet"></label>
<label>Age (about)<input id="d-age" placeholder="e.g. 2 years"></label>
<label>Sex<select id="d-sex"><option value="">Choose\u2026</option><option>Male</option><option>Female</option><option>Not sure</option></select></label>
<label>How many animals?<input id="d-count" inputmode="numeric" value="1"></label>
<label class="w">Health and temperament<textarea id="d-health" class="short" maxlength="1500" placeholder="Any illness, vet visits or vaccinations? Is it calm and used to being handled?"></textarea></label>
<label class="w">Why are you rehoming it?<textarea id="d-why" class="short" maxlength="1500"></textarea></label>
<label class="w file">Photo of your animal * <span class="soft">JPG, PNG or WebP</span><input id="d-photo" type="file" accept="image/*" required></label>
<img id="d-prev" alt="" hidden style="max-width:220px;border-radius:14px;margin-top:-4px">
<label class="w ck"><input type="checkbox" id="d-consent" required> <span>I own this animal, and I agree that ${esc(lab.name)} may store this information and photo to consider my donation and contact me about it. It will be seen only by the group\u2019s team and deleted when no longer needed. I can ask for it to be corrected or deleted by emailing ${esc(lab.email)}. *</span></label>
<p class="err" id="d-err" role="alert"></p>
<button class="btn fill" type="submit" id="d-send">Send donation form</button></form>`;
  const $ = id => document.getElementById(id);
  let photo = '';
  $('d-out').onclick = async e => { e.preventDefault(); await FB.signOut(); window.renderDonateForm(el, lab); };
  $('d-photo').onchange = async () => {
    const f = $('d-photo').files[0]; photo = ''; $('d-prev').hidden = true; if (!f) return;
    try { photo = await shrink(f); $('d-prev').src = photo; $('d-prev').hidden = false; $('d-err').textContent = ''; }
    catch (e) { $('d-err').textContent = 'That file couldn\u2019t be read as a photo. Please try another one.'; }
  };
  $('df').onsubmit = async e => {
    e.preventDefault();
    const err = $('d-err'), v = id => $(id).value.trim();
    const need = [['d-name', 'your full name'], ['d-phone', 'a WhatsApp or phone number'], ['d-kind', 'which animal']];
    const miss = need.find(([id]) => !v(id));
    if (miss) { err.textContent = `Please add ${miss[1]}.`; $(miss[0]).focus(); return; }
    if (!photo) { err.textContent = 'Please add a photo of your animal.'; $('d-photo').focus(); return; }
    if (!$('d-consent').checked) { err.textContent = 'Please tick the consent box.'; return; }
    err.textContent = ''; const btn = $('d-send'); btn.disabled = true; btn.textContent = 'Sending\u2026';
    try {
      await FB.fs.collection('donations').doc().set({
        name: v('d-name').slice(0, 199), email: v('d-email'), phone: v('d-phone').slice(0, 60), location: v('d-location').slice(0, 120),
        kind: v('d-kind'), breed: v('d-breed').slice(0, 120), pet: v('d-pet').slice(0, 120), age: v('d-age').slice(0, 60), sex: v('d-sex'),
        count: v('d-count').slice(0, 10), health: $('d-health').value.slice(0, 1500), why: $('d-why').value.slice(0, 1500),
        photo, consent: true, status: 'New', uid: FB.user().uid, submittedAt: FB.serverTime()
      });
      el.innerHTML = `<div class="af done"><h2>Thank you, ${esc(v('d-name').split(' ')[0] || 'friend')}!</h2><p>We\u2019ve received your form about your ${esc(v('d-kind').toLowerCase())}. Our team will contact you by WhatsApp or email to talk about the next step.</p></div>`;
    } catch (x) { btn.disabled = false; btn.textContent = 'Send donation form'; err.textContent = 'Sorry, something went wrong sending your form. Please try again, or email us at ' + lab.email + '.'; }
  };
};
}
