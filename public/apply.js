/* Only used on Firebase hosting: the public application form on the Get involved page.
   The answers go to Firestore, with the CV either uploaded to Vercel Blob (when connected) or as a link to the applicant's own Drive, in "applications/<id>". */
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UP = () => typeof window.vercelUpload === 'function';
const MAX = 10 * 1024 * 1024;
const FILES = [['cv', 'CV / résumé', true], ['transcript', 'Academic transcript', false], ['other', 'Anything else (optional), e.g. a writing sample or certificate', false]];
/* With Vercel Blob connected, applicants upload PDFs. Without it, they paste links to files in their own Google Drive. */
const filesHTML = () => UP()
  ? FILES.map(([k, l, req]) => `<label class="w file">${l}${req ? ' *' : ''} <span class="soft">PDF, up to 10 MB</span><input id="a-${k}" type="file" accept="application/pdf"${req ? ' required' : ''}></label>`).join('\n')
  : `<p class="w soft" style="margin:0">Upload your files to your own Google Drive (or OneDrive or Dropbox), set sharing to <b>Anyone with the link can view</b>, and paste the links here.</p>\n`
    + FILES.map(([k, l, req]) => `<label class="w">Link to your ${l.charAt(0).toLowerCase() + l.slice(1)}${req ? ' *' : ''}<input id="a-${k}" type="url"${req ? ' required' : ''} placeholder="https://drive.google.com/\u2026"></label>`).join('\n');
window.renderApplyForm = async (el, jobs, lab) => {
  if (!jobs.length) { el.innerHTML = ''; return; }
  await FB.ready;
  const u = FB.user();
  if (!u) {
    el.innerHTML = `<div class="af gate"><h2>Application form</h2><p>Sign in with your Google account to apply. We\u2019ll use its name and email for your application, and only you and our hiring team can see what you send.</p><p class="err" id="a-err" role="alert"></p><button class="btn fill" type="button" id="a-in">Sign in with Google to apply</button></div>`;
    document.getElementById('a-in').onclick = async () => { try { await FB.signIn(); window.renderApplyForm(el, jobs, lab); } catch (e) { document.getElementById('a-err').textContent = 'Sign-in was cancelled or blocked. Allow pop-ups for this site and try again.'; } };
    document.querySelectorAll('[data-apply]').forEach(a => a.onclick = e => { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); });
    return;
  }
  el.innerHTML = `<form class="af" id="af" novalidate>
<h2>Application form</h2><p class="soft">Signed in as <b>${esc(u.email)}</b> \u00b7 <a href="#" id="a-out">not you?</a> Fields marked * are required. It takes about 10 minutes; have your CV and academic transcript ready${UP() ? ' as PDF files' : ' as links'}.</p>
<label class="w">Job *<select id="a-job" required><option value="">Choose a job\u2026</option>${jobs.map(j => `<option>${esc(j.title)}</option>`).join('')}</select></label>
<h3>About you</h3>
<label>Full name *<input id="a-name" required autocomplete="name" value="${esc(u.displayName || '')}"></label>
<label>Email<input id="a-email" type="email" value="${esc(u.email || '')}" readonly title="Your Google account email"></label>
<label>Phone<input id="a-phone" type="tel" autocomplete="tel"></label>
<label>Where you are based (city, country)<input id="a-location"></label>
<h3>Education</h3>
<label>Highest or current qualification *<input id="a-qual" required placeholder="e.g. BSc Psychology"></label>
<label>University / institution *<input id="a-uni" required></label>
<label>Graduation year (or expected)<input id="a-grad" inputmode="numeric"></label>
<label>CGPA / grades<input id="a-cgpa" placeholder="e.g. 3.6 / 4.0"></label>
<h3>Availability</h3>
<label>Full-time or part-time *<select id="a-time" required><option value="">Choose\u2026</option><option>Full-time</option><option>Part-time</option></select></label>
<label>Earliest start date<input id="a-start" type="date"></label>
<label>Hours per week you can commit<input id="a-hours" inputmode="numeric"></label>
<label>Are you eligible to work in Malaysia? *<select id="a-eligible" required><option value="">Choose\u2026</option><option>Yes</option><option>No</option><option>Not sure</option></select></label>
<h3>Your application</h3>
<label class="w">Cover letter *<textarea id="a-cover" required maxlength="3000" placeholder="A few short paragraphs: why this job and this group, and the experience that makes you a good fit."></textarea><span class="soft cnt" id="a-count">0 / 3000 characters</span></label>
${filesHTML()}
<label class="w">Links (optional): LinkedIn, ORCID, GitHub, portfolio<input id="a-links"></label>
<label class="w">How did you hear about this job?<input id="a-heard"></label>
<label class="w ck"><input type="checkbox" id="a-consent" required> <span>I agree that ${esc(lab.name)} may store and use the information and files in this application to consider me for this job. My information will be kept securely, seen only by the group\u2019s hiring team, and deleted when no longer needed. I can ask for it to be corrected or deleted by emailing ${esc(lab.email)}. *</span></label>
<p class="err" id="a-err" role="alert"></p>
<button class="btn fill" type="submit" id="a-send">Send application</button></form>`;
  const $ = id => document.getElementById(id);
  $('a-out').onclick = async e => { e.preventDefault(); await FB.signOut(); window.renderApplyForm(el, jobs, lab); };
  $('a-cover').oninput = () => { $('a-count').textContent = `${$('a-cover').value.length} / 3000 characters`; };
  document.querySelectorAll('[data-apply]').forEach(a => a.onclick = e => { e.preventDefault(); $('a-job').value = a.dataset.apply; el.scrollIntoView({ behavior: 'smooth' }); $('a-name').focus({ preventScroll: true }); });
  $('af').onsubmit = async e => {
    e.preventDefault();
    const err = $('a-err'), v = id => $(id).value.trim();
    const need = [['a-job', 'the job'], ['a-name', 'your full name'], ['a-email', 'your email'], ['a-qual', 'your qualification'], ['a-uni', 'your university'], ['a-time', 'full-time or part-time'], ['a-eligible', 'whether you can work in Malaysia'], ['a-cover', 'a cover letter']];
    const miss = need.find(([id]) => !v(id));
    if (miss) { err.textContent = `Please add ${miss[1]}.`; $(miss[0]).focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('a-email'))) { err.textContent = 'Please check your email address.'; $('a-email').focus(); return; }
    const files = {};
    if (UP()) {
      for (const [k, l] of FILES) { const f = $('a-' + k).files[0]; if (f) files[k] = f; }
      if (!files.cv) { err.textContent = 'Please attach your CV as a PDF.'; $('a-cv').focus(); return; }
      for (const [k, f] of Object.entries(files)) if (f.type !== 'application/pdf' || f.size > MAX) { err.textContent = `The ${k === 'cv' ? 'CV' : k} must be a PDF under 10 MB.`; return; }
    } else {
      for (const [k] of FILES) { const u = v('a-' + k); if (u) files[k] = u; }
      if (!files.cv) { err.textContent = 'Please add a link to your CV.'; $('a-cv').focus(); return; }
      for (const [k, u] of Object.entries(files)) if (!/^https:\/\/\S+$/.test(u)) { err.textContent = `The ${k === 'cv' ? 'CV' : k} link should start with https://`; $('a-' + k).focus(); return; }
    }
    if (!$('a-consent').checked) { err.textContent = 'Please tick the consent box.'; return; }
    err.textContent = ''; const btn = $('a-send'); btn.disabled = true; btn.textContent = 'Sending\u2026';
    try {
      const id = FB.newId(), paths = {};
      if (UP()) { const token = await FB.user().getIdToken();
        for (const [k, f] of Object.entries(files)) { btn.textContent = `Uploading ${k === 'cv' ? 'CV' : k}\u2026`; paths[k] = await window.vercelUpload(`applications/${id}/${k}.pdf`, f, token); }
        btn.textContent = 'Sending\u2026';
      } else for (const [k, u] of Object.entries(files)) paths[k] = u.slice(0, 500);
      await FB.fs.doc('applications/' + id).set({
        job: v('a-job'), name: v('a-name'), email: v('a-email'), phone: v('a-phone'), location: v('a-location'),
        qualification: v('a-qual'), university: v('a-uni'), graduation: v('a-grad'), cgpa: v('a-cgpa'),
        time: v('a-time'), start: v('a-start'), hours: v('a-hours'), eligible: v('a-eligible'),
        cover: $('a-cover').value.slice(0, 3000), uid: FB.user().uid, links: v('a-links'), heard: v('a-heard'), files: paths, consent: true, submittedAt: FB.serverTime()
      });
      el.innerHTML = `<div class="af done"><h2>Thank you, ${esc(v('a-name').split(' ')[0] || 'friend')}!</h2><p>We\u2019ve received your application for <b>${esc(v('a-job'))}</b>. We\u2019ll read it carefully and get back to you by email.</p></div>`;
    } catch (x) { btn.disabled = false; btn.textContent = 'Send application'; err.textContent = 'Sorry, something went wrong sending your application. Please try again, or email us at ' + lab.email + '.'; }
  };
};
}
