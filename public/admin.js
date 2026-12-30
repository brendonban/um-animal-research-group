/* Admin console. Every edit is saved as a draft (database "draft/<section>") as you type.
   Nothing reaches visitors until "Publish site" copies the drafts to "live/<section>". Only editors can save or publish. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const strip = o => { const d = { ...(o || {}) }; delete d.savedAt; delete d.publishedAt; return d; };
/* Compare content, not field order: Firestore can return an item's fields in a different order than they were saved. */
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',')}}` : JSON.stringify(v ?? null);
const same = (a, b) => canon(strip(a)) === canon(strip(b));
const time = t => t ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const D = window.DEFAULTS;

/* field helper: F(key, label, type, options) */
const F = (k, l, t = 'text', o = {}) => ({ k, l, t, ...o });
const TYPES = ['Journal article', 'Review', 'Protocol', 'Preprint', 'Conference paper', 'Conference talk', 'Talk', 'Poster', 'Workshop', 'Symposium', 'Book', 'Book chapter', 'Thesis', 'Report', 'Policy brief', 'Dataset', 'Software', 'Media', 'Other'];
const STATUS = ['Published', 'In press', 'Accepted', 'Presented', 'Revise & resubmit', 'Under review', 'Submitted', 'In preparation', 'Planned'];
const BADGES = ['PI', 'Co-PI', 'Research Coordinator', 'Postdoc', 'PhD', 'Master\u2019s', 'RA', 'Intern', 'Volunteer', 'Collaborator'];
const ANIMALS = ['bunny', 'guinea', 'hamster', 'tort', 'cat', 'bear', 'chick'];
const opt = list => () => list.map(v => [v, v]);

const S = {
  lab: { label: 'Lab info', group: 'Site', kind: 'obj', note: 'Name, university, contact details and links used across the site.',
    fields: [F('name', 'Lab name'), F('field', 'Field'), F('place', 'University'), F('tagline', 'Tagline'), F('description', 'Short description (for search engines and link previews)', 'area', { wide: 1 }),
      F('email', 'Lab email', 'email'), F('address', 'Address'), F('github', 'GitHub link', 'url'), F('osf', 'OSF link', 'url'), F('website', 'Website address', 'url')] },
  visibility: { label: 'Show / hide', group: 'Site', kind: 'toggles', note: 'Hidden pages disappear from menus and show \u201ccoming soon\u201d.',
    fields: [F('projects', 'Projects page'), F('publications', 'Publications page'), F('news', 'News page'), F('blog', 'Blog page'), F('join', 'Get involved page'), F('donate', 'Donate an animal page'), F('alumni', 'Alumni on the team page'), F('animals', 'Animal team on the team page')] },
  menu: { label: 'Home menu', group: 'Site', kind: 'list', item: 'column', note: 'The columns of links on the home page. Links can go to pages on this site (/research, /people, /research#children) or other websites (https://\u2026).',
    title: x => x.title, blank: () => ({ id: newId(), title: 'new column', links: [], show: true }),
    fields: [F('title', 'Column title'), F('links', 'Links', 'list', { wide: 1, item: 'link', title: x => x.text, blank: () => ({ id: newId(), text: 'new link', href: '/', badge: '', lock: false, show: true }),
      fields: [F('text', 'Text'), F('href', 'Goes to', 'text', { hint: 'e.g. /people, /research#children or https://\u2026' }), F('badge', 'Badge (optional, e.g. new)'), F('lock', 'Show a lock icon', 'check')] })] },
  pagetext: { label: 'Page words', group: 'Site', kind: 'obj', note: 'Every heading and introduction on the website, page by page. Put *stars* around words to make them blue and italic, like *research*. Leave a blank line between paragraphs. Empty a box to go back to the original words.',
    fields: [F('_homep', 'Home page', 'head', { wide: 1 }), F('home', 'Introduction', 'area', { wide: 1 }), F('_resear', 'Research', 'head', { wide: 1 }), F('h_research', 'Page heading', 'text', { wide: 1 }), F('research', 'Introduction', 'area', { wide: 1 }), F('s_themes', 'Themes heading', 'text', { wide: 1 }), F('s_featured', 'Featured projects heading', 'text', { wide: 1 }), F('s_featured_sub', 'Featured projects line', 'text', { wide: 1 }), F('s_topics', 'Topics heading', 'text', { wide: 1 }), F('s_network', 'Network heading', 'text', { wide: 1 }), F('s_cta', 'Join box heading', 'text', { wide: 1 }), F('s_cta_text', 'Join box text', 'text', { wide: 1 }), F('s_cta_btn', 'Join box button', 'text', { wide: 1 }), F('_projec', 'Projects', 'head', { wide: 1 }), F('h_projects', 'Page heading', 'text', { wide: 1 }), F('projects', 'Introduction', 'area', { wide: 1 }), F('_team', 'Team', 'head', { wide: 1 }), F('h_people', 'Page heading', 'text', { wide: 1 }), F('people', 'Introduction', 'area', { wide: 1 }), F('s_animals', 'Animal team heading', 'text', { wide: 1 }), F('s_collab', 'Collaborators heading', 'text', { wide: 1 }), F('s_alumni', 'Alumni heading', 'text', { wide: 1 }), F('_public', 'Publications', 'head', { wide: 1 }), F('h_publications', 'Page heading', 'text', { wide: 1 }), F('publications', 'Introduction', 'area', { wide: 1 }), F('_news', 'News', 'head', { wide: 1 }), F('h_news', 'Page heading', 'text', { wide: 1 }), F('news', 'Introduction', 'area', { wide: 1 }), F('_blog', 'Blog', 'head', { wide: 1 }), F('h_blog', 'Page heading', 'text', { wide: 1 }), F('blog', 'Introduction', 'area', { wide: 1 }), F('_getin', 'Get involved', 'head', { wide: 1 }), F('h_join', 'Page heading', 'text', { wide: 1 }), F('join', 'Introduction', 'area', { wide: 1 }), F('s_faq', 'Questions heading', 'text', { wide: 1 }), F('_donate', 'Donate an animal', 'head', { wide: 1 }), F('h_donate', 'Page heading', 'text', { wide: 1 }), F('s_stamp', 'Stamp', 'text', { wide: 1 }), F('s_looking', 'Animals list label', 'text', { wide: 1 }), F('s_how', 'Steps heading', 'text', { wide: 1 }), F('s_step1', 'Step 1', 'text', { wide: 1 }), F('s_step2', 'Step 2', 'text', { wide: 1 }), F('s_step3', 'Step 3', 'text', { wide: 1 }), F('s_talk', 'Contact heading', 'text', { wide: 1 })] },
  themes: { label: 'Research themes', group: 'Research', kind: 'list', item: 'theme', note: 'Each theme gets its own section on the research page.',
    title: x => x.title, blank: () => ({ id: newId(), slug: '', animal: 'bunny', title: 'New theme', summary: '', body: '', refs: '', picture: '', show: true }),
    fields: [F('title', 'Title'), F('slug', 'Page address', 'slug', { hint: 'e.g. children \u2192 /research#children. Leave empty to make one from the title.' }), F('animal', 'Animal drawing', 'select', { opts: opt(ANIMALS) }),
      F('summary', 'One-sentence summary', 'area', { wide: 1 }), F('body', 'Paragraphs', 'area', { wide: 1, hint: 'Leave a blank line between paragraphs.' }),
      F('refs', 'References (APA style)', 'area', { wide: 1, hint: 'One per line. Put _underscores_ around journal or book titles for italics.' }), F('picture', 'Picture', 'image', { hint: 'Shown beside the theme. Without one, the animal drawing is used.' })] },
  projects: { label: 'Projects', group: 'Research', kind: 'list', item: 'project', note: 'Projects appear on the Projects page under Research, and each gets its own page. Tick \u201cFeatured\u201d to list it first and show it on the research overview.',
    title: x => x.title, blank: () => ({ id: newId(), title: 'New project', slug: '', theme: '', status: 'Ongoing', start: '', end: '', featured: false, summary: '', body: '', funding: '', collaborators: '', website: '', picture: '', otherpubs: '', show: true }),
    fields: [F('title', 'Title'), F('theme', 'Research theme', 'select', { opts: () => [['', '\u2014']].concat(items('themes').map(t => [t.id, t.title])) }), F('status', 'Status', 'select', { opts: opt(['Ongoing', 'Planned', 'Completed', 'Paused']) }),
      F('start', 'Start', 'month'), F('end', 'End', 'month'), F('slug', 'Page address', 'slug', { hint: 'Letters, numbers and hyphens, e.g. paws-and-minds' }), F('featured', 'Featured', 'check'),
      F('summary', 'Card summary', 'area', { wide: 1, hint: 'One or two sentences shown on the project card.' }), F('body', 'Project description', 'area', { wide: 1, hint: 'Leave a blank line between paragraphs.' }),
      F('funding', 'Funding agency'), F('collaborators', 'Collaborators'), F('website', 'Project website (optional)', 'url'), F('picture', 'Picture', 'image'),
      F('otherpubs', 'Other publications', 'area', { wide: 1, hint: 'Anything not in Publications, one per line. Papers in Publications that tick this project are listed automatically.' })] },
  pubs: { label: 'Publications', group: 'Research', kind: 'list', item: 'publication', note: 'Papers, talks, posters and preprints. The site sorts them, so the order here doesn\u2019t matter.',
    title: x => `${x.year || ''} \u00b7 ${x.title || 'Untitled'}`, blank: () => ({ id: newId(), title: '', authors: '', year: new Date().getFullYear(), type: 'Journal article', status: 'Published', venue: '', doi: '', url: '', tags: '', abstract: '', themes: [], projects: [], selected: false, show: true }),
    fields: [F('title', 'Title', 'area', { wide: 1, short: 1 }), F('authors', 'Authors', 'text', { hint: 'e.g. Ban, B., & Surname, A. Team members\u2019 names are bolded automatically.' }), F('year', 'Year', 'number'), F('type', 'Type', 'select', { opts: opt(TYPES) }),
      F('status', 'Status', 'select', { opts: opt(STATUS) }), F('venue', 'Venue', 'text', { ph: 'Journal, conference or place' }), F('doi', 'DOI', 'text', { ph: '10.1037/\u2026' }), F('url', 'Link URL', 'url', { ph: 'https://\u2026' }),
      F('tags', 'Tags', 'text', { hint: 'Comma separated' }), F('abstract', 'Abstract (optional)', 'area', { wide: 1 }),
      F('themes', 'Research themes', 'chips', { wide: 1, opts: () => items('themes').map(t => [t.id, t.title]) }), F('projects', 'Related projects', 'chips', { wide: 1, opts: () => items('projects').map(t => [t.id, t.title]) }),
      F('selected', 'Selected publication \u2014 shown on the research page under each of its themes', 'check', { wide: 1 })] },
  team: { label: 'Team', group: 'People', kind: 'list', item: 'person', note: 'Current members, in the order they appear.',
    title: x => x.name, blank: () => ({ id: 'p-' + newId(), name: 'New member', badge: 'RA', role: '', papers: '', lead: false, color: '#8cbbe2', photo: '', bio: '', website: '', linkedin: '', github: '', scholar: '', orcid: '', researchgate: '', social: '', osf: '', cv: '', email: '', otherLabel: '', otherUrl: '', show: true }),
    fields: [F('name', 'Name'), F('badge', 'Badge', 'select', { opts: opt(BADGES) }), F('role', 'Role (e.g. Master\u2019s student)'), F('papers', 'Name on papers', 'text', { hint: 'Exactly as in author lists, so only you are bolded. Separate several spellings with ;' }),
      F('bio', 'Bio', 'area', { wide: 1, hint: 'Leave a blank line between paragraphs.' }), F('photo', 'Photo', 'image', { hint: 'A cut-out on a plain background looks best. Without one, a cartoon is shown.' }), F('color', 'Tile colour', 'color'), F('lead', 'Group lead, shown in the middle of the network', 'check'),
      F('_links', 'Links', 'head', { wide: 1, hint: 'Fill in any that apply. Empty ones are hidden.' }),
      F('website', 'Website', 'url'), F('linkedin', 'LinkedIn', 'url'), F('github', 'GitHub', 'url'), F('scholar', 'Google Scholar', 'url'), F('orcid', 'ORCID', 'url'), F('researchgate', 'ResearchGate', 'url'),
      F('social', 'Bluesky / X', 'url', { ph: 'https://bsky.app/profile/\u2026' }), F('osf', 'OSF', 'url'), F('cv', 'CV', 'url', { ph: 'Link to a PDF or page' }), F('email', 'Email', 'email'), F('otherLabel', 'Other link label', 'text', { ph: 'e.g. lab page' }), F('otherUrl', 'Other link', 'url')] },
  alumni: { label: 'Alumni', group: 'People', kind: 'list', item: 'alum', note: 'Past members, shown under the team.',
    title: x => x.name, blank: () => ({ id: newId(), name: 'New alum', role: '', years: '', now: '', papers: '', link: '', show: true }),
    fields: [F('name', 'Name'), F('role', 'Role in the group'), F('years', 'Years', 'text', { ph: '2025\u20132026' }), F('now', 'Now at'), F('papers', 'Name on papers', 'text', { hint: 'So their papers count them as alumni in the network.' }), F('link', 'Link', 'url')] },
  collab: { label: 'Collaborators', group: 'People', kind: 'obj', note: 'The network is drawn from Publications. Here you set the text above it.',
    fields: [F('intro', 'Introduction', 'area', { wide: 1 })] },
  animals: { label: 'Animal team', group: 'People', kind: 'list', item: 'animal', note: 'Our furry and shelled colleagues.',
    title: x => x.name, blank: () => ({ id: 'a-' + newId(), name: 'New friend', species: 'Guinea pig', breed: '', sex: '', status: 'Active', origin: '', from: '', joined: '', birthday: '', role: '', bio: '', likes: '', traits: '', fact: '', photo: '', color: '#fbe4e9', show: true }),
    fields: [F('name', 'Name'), F('species', 'Species', 'select', { opts: opt(['Guinea pig', 'Rabbit', 'Syrian hamster', 'Campbell\u2019s dwarf hamster', 'Winter white dwarf hamster', 'Roborovski dwarf hamster', 'Chinese hamster', 'Tortoise', 'Other']) }), F('breed', 'Breed or coat', 'text', { ph: 'e.g. Abyssinian, teddy bear (long-haired), golden' }), F('sex', 'Boy or girl', 'select', { opts: () => [['', '\u2014'], ['Boy', 'Boy'], ['Girl', 'Girl'], ['Not sure', 'Not sure']] }),
      F('role', 'Role', 'text', { ph: 'e.g. Chief Cuddle Officer' }), F('status', 'Status', 'select', { opts: opt(['Active', 'Retired', 'In loving memory']), hint: 'Retired and remembered friends stay on the page with a small label.' }),
      F('origin', 'How they came to us', 'select', { opts: () => [['', '\u2014'], ['Donated', 'Donated'], ['Rescued', 'Rescued'], ['Adopted', 'Adopted'], ['Born with us', 'Born with us'], ['Other', 'Other']] }),
      F('from', 'Where they\u2019re from', 'text', { ph: 'e.g. a family in Petaling Jaya' }), F('joined', 'Date joined', 'month'), F('birthday', 'Birthday', 'month', { hint: 'Month and year, or a best guess. Shows their age.' }),
      F('bio', 'Biography', 'area', { wide: 1 }), F('likes', 'Favourite things', 'text', { hint: 'Comma separated, e.g. carrots, naps' }), F('traits', 'Personality', 'text', { hint: 'Comma separated, e.g. curious, gentle, chatty' }), F('fact', 'Fun fact', 'text', { wide: 1, ph: 'e.g. Popcorns every time she hears the fridge open' }), F('photo', 'Photo', 'image', { hint: 'Without a photo, a cartoon of the species is shown.' }), F('color', 'Card colour', 'color')] },
  news: { label: 'News', group: 'Posts', kind: 'list', item: 'post', note: 'Announcements from the group.',
    title: x => x.title, blank: () => ({ id: newId(), title: 'New post', slug: '', date: today(), author: '', summary: '', body: '', cover: '', photos: [], show: true }),
    fields: [F('title', 'Title'), F('date', 'Date', 'date'), F('author', 'Author', 'select', { opts: () => [['', '\u2014']].concat(items('team').map(t => [t.name, t.name]), [[draft.lab.name, draft.lab.name]]) }),
      F('slug', 'Web address', 'slug', { hint: 'Leave empty to make one from the title.' }),
      F('summary', 'Summary', 'area', { wide: 1, short: 1, hint: 'One or two sentences for the list.' }),
      F('body', 'Text', 'area', { wide: 1, tall: 1, hint: 'Blank lines start new paragraphs. ## heading, **bold**, *italics*, [link](https://\u2026). Type [photo 1] on its own line to place a photo there.' }),
      F('cover', 'Cover photo', 'image'), F('photos', 'Photos in the post', 'gallery', { wide: 1, hint: 'Add as many as you like. Photos not placed with [photo 1] appear at the end.' })] },
  blog: { label: 'Blog', group: 'Posts', kind: 'list', item: 'post', note: 'Stories and notes written by the team.',
    title: x => x.title, blank: () => ({ id: newId(), title: 'New post', slug: '', date: today(), author: '', summary: '', body: '', cover: '', photos: [], show: true }),
    fields: [F('title', 'Title'), F('date', 'Date', 'date'), F('author', 'Author', 'select', { opts: () => [['', '\u2014']].concat(items('team').map(t => [t.name, t.name]), [[draft.lab.name, draft.lab.name]]) }),
      F('slug', 'Web address', 'slug', { hint: 'Leave empty to make one from the title.' }),
      F('summary', 'Summary', 'area', { wide: 1, short: 1, hint: 'One or two sentences for the list.' }),
      F('body', 'Text', 'area', { wide: 1, tall: 1, hint: 'Blank lines start new paragraphs. ## heading, **bold**, *italics*, [link](https://\u2026). Type [photo 1] on its own line to place a photo there.' }),
      F('cover', 'Cover photo', 'image'), F('photos', 'Photos in the post', 'gallery', { wide: 1, hint: 'Add as many as you like. Photos not placed with [photo 1] appear at the end.' })] },
  positions: { label: 'Open positions', group: 'Get involved', kind: 'list', item: 'position', note: 'Shown on the Get involved page.',
    title: x => x.title, blank: () => ({ id: newId(), title: 'New position', meta: '', text: '', needs: '', nice: '', formUrl: '', steps: '', subject: '', show: true }),
    fields: [F('title', 'Title'), F('meta', 'Details line', 'text', { ph: 'e.g. Volunteer \u00b7 10 hours a week' }), F('text', 'Description', 'area', { wide: 1, hint: 'Leave a blank line between paragraphs.' }),
      F('needs', 'You will need', 'area', { hint: 'One per line.' }), F('nice', 'Nice to have', 'area', { hint: 'One per line.' }),
      F('formUrl', 'Application form link (optional)', 'url', { hint: 'For example a Google Form that takes CVs. If empty, people apply by email.' }), F('subject', 'Email subject line', 'text', { hint: 'Shown with a Copy button.' }),
      F('steps', 'How to apply', 'area', { wide: 1, hint: 'One step per line.' })] },
  faq: { label: 'Questions & answers', group: 'Get involved', kind: 'list', item: 'question', note: 'Shown at the bottom of the Get involved page.',
    title: x => x.q, blank: () => ({ id: newId(), q: 'New question', a: '', show: true }), fields: [F('q', 'Question', 'text', { wide: 1 }), F('a', 'Answer', 'area', { wide: 1 })] },
  donate: { label: 'Donation drive', group: 'Get involved', kind: 'obj', note: 'The Donate an animal page.',
    fields: [F('intro', 'Introduction', 'area', { wide: 1 }), F('animals', 'Animals we accept', 'area', { wide: 1, hint: 'One per line, as Animal | details' }), F('promises', 'Our promises', 'area', { wide: 1, hint: 'One per line.' })] },
  apps: { label: 'Applications', group: 'Private', kind: 'apps' },
  donations: { label: 'Donations', group: 'Private', kind: 'donations', note: 'Forms sent from the Donate an animal page.' },
  access: { label: 'People with access', group: 'Private', kind: 'info' }
};
const KEYS = Object.keys(S).filter(k => !['info', 'apps', 'donations'].includes(S[k].kind));

let db = null, assets = null, view = 'news', draft = {}, live = {}, saved = {}, timers = {}, openIds = new Set();
const fillIn = (k, d) => S[k] && S[k].kind === 'obj' && d ? { ...D[k], ...d } : d; /* new words keep their original text */
const base = k => fillIn(k, live[k]) || D[k];
const dirty = k => !same(draft[k], base(k));
const items = k => (draft[k] && draft[k].items) || [];

/* ---------- roles (Firebase only; on claude.ai everyone who can open this is an admin) ---------- */
const ROLES = {
  admin: { label: 'Admin', desc: 'Everything, including applications, donations and who has access.' },
  coordinator: { label: 'Research coordinator', desc: 'All content and publishing, plus applications and donation forms. Can\u2019t change who has access.' },
  editor: { label: 'Editor', desc: 'All content and publishing. No applications or donation forms.' },
  contributor: { label: 'Contributor', desc: 'Edits drafts of any content. Someone who can publish puts them live.' },
  writer: { label: 'Writer', desc: 'Drafts News and Blog posts only.' },
  carer: { label: 'Animal carer', desc: 'Drafts the Animal team and sees donation forms.' },
  viewer: { label: 'Viewer', desc: 'Can look at everything except private lists. Can\u2019t change anything.' }
};
const ME = () => window.FB ? (FB.me || 'viewer') : 'admin';
const CAN = {
  publish: () => ['admin', 'coordinator', 'editor'].includes(ME()),
  edit: k => ['admin', 'coordinator', 'editor', 'contributor'].includes(ME()) || (ME() === 'writer' && ['news', 'blog'].includes(k)) || (ME() === 'carer' && k === 'animals'),
  see: k => k === 'access' ? true : k === 'apps' ? ['admin', 'coordinator'].includes(ME()) : k === 'donations' ? ['admin', 'coordinator', 'carer'].includes(ME())
    : ME() === 'writer' ? ['news', 'blog'].includes(k) : ME() === 'carer' ? k === 'animals' : true
};
/* ---------- saving and publishing ---------- */
const status = t => { $('status').textContent = t; };
function touch(k) {
  if (!CAN.edit(k)) { status('You can\u2019t change this section.'); return; }
  clearTimeout(timers[k]); status('Saving draft\u2026'); marks();
  timers[k] = setTimeout(async () => {
    try { const at = Date.now(); await db.doc('draft/' + k).set({ ...strip(draft[k]), savedAt: at }); saved[k] = at; status('Draft saved ' + time(at)); marks(); }
    catch (e) { status('Couldn\u2019t save your draft. Only editors of this website can make changes.'); }
  }, 600);
}
async function publish() {
  if (!CAN.publish()) return;
  const ks = KEYS.filter(dirty); if (!ks.length) return;
  const b = $('publish'); b.disabled = true; b.textContent = 'Publishing\u2026';
  try {
    const at = Date.now();
    for (const k of ks) {
      clearTimeout(timers[k]);
      await db.doc('draft/' + k).set({ ...strip(draft[k]), savedAt: at });
      const d = { ...strip(draft[k]), publishedAt: at }; await db.doc('live/' + k).set(d); live[k] = d; saved[k] = at;
    }
    status(`Published ${time(at)}. Your changes are live.`);
  } catch (e) { status('Couldn\u2019t publish. Only editors of this website can publish.'); }
  b.textContent = 'Publish site'; marks(); openSection(view);
}

/* ---------- frame ---------- */
function marks() {
  const n = KEYS.filter(dirty).length;
  $('publish').disabled = !n || !CAN.publish();
  if (!CAN.publish()) { $('publish').hidden = true; $('publish').style.display = 'none'; }
  $('pending').textContent = (n ? `${n} unpublished change${n === 1 ? '' : 's'}` : 'All published') + (CAN.publish() ? '' : ` \u00b7 ${ROLES[ME()].label}: ${ME() === 'viewer' ? 'view only' : 'your drafts go live when an admin, coordinator or editor publishes'}`);
  document.querySelectorAll('#side a').forEach(a => { a.classList.toggle('dot', !!a.dataset.k && KEYS.includes(a.dataset.k) && dirty(a.dataset.k)); a.toggleAttribute('aria-current', (a.dataset.k || 'overview') === view); });
}
const GROUPS = ['Posts', 'Site', 'Research', 'People', 'Get involved', 'Private'];
/* Firebase only: who can sign in to Admin, and with which role (ROLES). Only admins change the list; others see the roles and their own. */
async function people(el) {
  const me = FB.email(), ROLE = Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, v.label]));
  const intro = `<div class="card2"><p style="margin-top:0"><b>Roles</b></p><dl class="roles">${Object.entries(ROLES).map(([k, v]) => `<dt>${v.label}</dt><dd>${v.desc}</dd>`).join('')}</dl><p class="hint" style="margin:12px 0 0">You\u2019re signed in as <b>${esc(me)}</b> (${ROLE[FB.me] || FB.me}). People sign in at this page with <b>Sign in with Google</b>, using the exact email you add.</p></div>`;
  if (FB.me !== 'admin') { el.innerHTML = intro + '<p class="hint">Ask an admin if you need to add someone.</p>'; return; }
  el.innerHTML = intro + '<p class="hint">Loading\u2026</p>';
  let rows = [];
  try { rows = (await FB.fs.collection('admins').get()).docs.map(d => ({ email: d.id, ...(d.data() || {}) })); }
  catch (e) { el.innerHTML = intro + '<p class="hint">Couldn\u2019t load the list. Check that the newest Firestore rules are published in Firebase (Firestore Database \u2192 Rules).</p>'; return; }
  rows.sort((x, y) => (x.email === me ? -1 : y.email === me ? 1 : x.email.localeCompare(y.email)));
  const roleOf = r => r.role === undefined ? 'admin' : ROLES[r.role] ? r.role : 'viewer';
  el.innerHTML = intro + `<div class="card2"><h2 style="margin:0 0 12px;font-size:18px">Add someone</h2>
<div class="pf"><label>Google email<input id="pp-email" type="email" placeholder="name@gmail.com" autocomplete="off"></label><label>Name<input id="pp-name" placeholder="e.g. Dr Yohan Kurniawan"></label>
<label>Role<select id="pp-role">${Object.entries(ROLES).map(([v, x]) => `<option value="${v}"${v === 'editor' ? ' selected' : ''}>${x.label}</option>`).join('')}</select></label></div>
<p class="hint" id="pp-msg" role="status" style="min-height:1em;margin:10px 0"></p><button type="button" class="btn fill" id="pp-add">Add</button></div>
<div class="card2"><h2 style="margin:0 0 6px;font-size:18px">${rows.length} ${rows.length === 1 ? 'person' : 'people'} with access</h2>
${rows.map(r => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:12px 0;border-top:1px solid var(--line)"><div style="flex:1 1 220px;min-width:0"><b>${esc(r.name || r.email)}</b><div class="hint" style="overflow-wrap:anywhere">${esc(r.email)}</div></div>
${r.email === me ? `<span class="stp">${ROLE[roleOf(r)]} \u00b7 you</span>` : `<label class="hint" style="display:flex;align-items:center;gap:8px">Role <select data-role="${esc(r.email)}">${Object.entries(ROLE).map(([v, l]) => `<option value="${v}"${roleOf(r) === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label><button type="button" class="mini" data-rm="${esc(r.email)}">Remove</button>`}</div>`).join('')}</div>`;
  const msg = t => { $('pp-msg').textContent = t; };
  const fail = e => (e && e.code === 'permission-denied') ? 'Not allowed. Check that the newest Firestore rules are published in Firebase.' : 'Couldn\u2019t save. ' + ((e && e.message) || '');
  $('pp-add').onclick = async () => {
    const em = $('pp-email').value.trim().toLowerCase(), name = $('pp-name').value.trim(), role = $('pp-role').value;
    if (!/^[^@\s\/]+@[^@\s\/]+\.[^@\s\/]+$/.test(em)) { msg('Please type a full email address, like name@gmail.com.'); $('pp-email').focus(); return; }
    if (em === me) { msg('That\u2019s you. You already have access.'); return; }
    if (rows.some(r => r.email === em)) { msg('This person already has access. Change their role in the list.'); return; }
    msg('Adding\u2026');
    try { await FB.fs.doc('admins/' + em).set({ name: name.slice(0, 100), role, addedBy: me, addedAt: FB.serverTimestamp() }); people(el); }
    catch (e) { msg(fail(e)); }
  };
  el.querySelectorAll('[data-role]').forEach(s => s.onchange = async () => {
    try { await FB.fs.doc('admins/' + s.dataset.role).update({ role: s.value }); people(el); } catch (e) { msg(fail(e)); }
  });
  el.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Click again to remove'; return; }
    try { await FB.fs.doc('admins/' + b.dataset.rm).delete(); people(el); } catch (e) { msg(fail(e)); }
  });
}
function side() {
  const groups = GROUPS;
  const allowed = k => CAN.see(k);
  $('side').innerHTML = groups.map(g => `<p>${g}</p>` + Object.keys(S).filter(k => S[k].group === g && allowed(k)).map(k => `<a href="#" data-k="${k}">${S[k].label}</a>`).join('')).join('');
  $('side').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); openSection(a.dataset.k); scrollTo(0, 0); };
}
const summary = k => {
  const s = S[k], x = draft[k], p = [];
  if (s.kind === 'list') { const a = x.items || [], on = a.filter(i => i.show !== false).length; p.push(`${on} shown`); if (a.length - on) p.push(`${a.length - on} hidden`); }
  if (s.kind === 'toggles') p.push(`${s.fields.filter(f => x[f.k] !== false).length} of ${s.fields.length} shown`);
  if (saved[k]) p.push('draft saved ' + time(saved[k]));
  if (live[k] && live[k].publishedAt) p.push('published ' + time(live[k].publishedAt));
  return p.join(' \u00b7 ') || 'built-in text';
};
function overview() {
  view = 'overview';
  const groups = [...new Set(Object.keys(S).map(k => S[k].group))].filter(g => g !== 'Private' && KEYS.some(k => S[k].group === g && CAN.see(k)));
  $('main').innerHTML = `<p class="gl">Admin</p><h1>Overview</h1><p class="note">Everything you can edit, at a glance. Click a section to open it.</p>
<div class="ov">${groups.map(g => `<section><p class="gl">${g}</p>${KEYS.filter(k => S[k].group === g && CAN.see(k)).map(k => `<a href="#" class="oc" data-k="${k}"><b>${S[k].label}${dirty(k) ? '<span class="badge">Unpublished</span>' : ''}</b><span>${esc(summary(k))}</span></a>`).join('')}</section>`).join('')}</div>`;
  $('main').querySelectorAll('.oc').forEach(a => a.onclick = e => { e.preventDefault(); openSection(a.dataset.k); scrollTo(0, 0); });
  marks();
}

/* ---------- fields ---------- */
const fid = (path, k) => 'f-' + path.join('-') + '-' + k;
function field(f, obj, path) {
  const id = fid(path, f.k), v = obj[f.k], cls = `fl${f.wide ? ' w' : ''}`, hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : '';
  const at = `id="${id}" data-k="${f.k}" data-t="${f.t}"`;
  switch (f.t) {
    case 'head': return `<div class="fl w sub2"><b>${f.l}</b>${hint}</div>`;
    case 'check': return `<label class="${cls} ck"><input type="checkbox" ${at}${v ? ' checked' : ''}> ${f.l}</label>`;
    case 'area': return `<label class="${cls}" for="${id}">${f.l}<textarea ${at} class="${f.short ? 'short' : f.tall ? 'tall' : ''}">${esc(v)}</textarea>${hint}</label>`;
    case 'select': { const o = f.opts(); if (v && !o.some(([x]) => x === v)) o.push([v, v]);
      return `<label class="${cls}" for="${id}">${f.l}<select ${at}>${o.map(([x, t]) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${hint}</label>`; }
    case 'chips': { const o = f.opts(), on = new Set(v || []);
      return `<div class="${cls}"><span class="lb">${f.l}</span><div class="chips2" ${at}>${o.length ? o.map(([x, t]) => `<button type="button" class="chip${on.has(x) ? ' on' : ''}" data-v="${esc(x)}" aria-pressed="${on.has(x)}">${esc(t)}</button>`).join('') : '<span class="hint">None yet.</span>'}</div></div>`; }
    case 'image': return `<div class="${cls} imgf"><span class="lb">${f.l}</span><div class="pv">${v ? `<img src="${esc(blobURL(v))}" alt="">` : obj.builtin && f.k === 'photo' ? `<img src="${esc(obj.builtin)}" alt="">` : '<span>No photo</span>'}</div>
<div class="acts">${assets ? `<label class="mini">${v ? 'Replace' : 'Upload'}<input type="file" accept="image/*" ${at} hidden></label>` : '<span class="hint">Uploads are for editors only.</span>'}${v ? `<button type="button" class="mini" data-clear="${f.k}">Remove</button>` : ''}</div>${hint}</div>`;
    case 'list': return `<fieldset class="fl w nest"><legend>${f.l}</legend><div data-nest="${f.k}"></div></fieldset>`;
    case 'gallery': { const g = v || [];
      return `<div class="${cls}"><span class="lb">${f.l}</span>${hint}<div class="gal">${g.map((ph, i) => `<div class="gi" data-gi="${i}"><img src="${esc(blobURL(ph.id))}" alt=""><span class="gn">photo ${i + 1}</span>
<input type="text" data-cap="${i}" value="${esc(ph.caption)}" placeholder="Caption (optional)" aria-label="Caption for photo ${i + 1}"><div class="acts"><button type="button" class="ico" data-gm="${i},-1" aria-label="Move left"${i ? '' : ' disabled'}>\u2190</button><button type="button" class="ico" data-gm="${i},1" aria-label="Move right"${i < g.length - 1 ? '' : ' disabled'}>\u2192</button><button type="button" class="mini" data-gdel="${i}">Remove</button></div></div>`).join('')}
${assets ? `<label class="gadd">+ Add photos<input type="file" accept="image/*" multiple data-k="${f.k}" data-t="gallery" hidden></label>` : '<span class="hint">Uploads are for editors only.</span>'}</div></div>`; }
    default: {
      const t = { number: 'number', email: 'email', url: 'url', date: 'date', month: 'month', color: 'color' }[f.t] || 'text';
      return `<label class="${cls}" for="${id}">${f.l}<input ${at} type="${t}" value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${t === 'number' ? ' inputmode="numeric"' : ''}>${hint}</label>`;
    }
  }
}
function form(el, fields, obj, path, k, onTitle) {
  el.innerHTML = `<div class="fg">${fields.map(f => field(f, obj, path)).join('')}</div>`;
  fields.filter(f => f.t === 'list').forEach(f => { obj[f.k] = obj[f.k] || []; list(el.querySelector(`[data-nest="${f.k}"]`), obj[f.k], f, path.concat(f.k), k); });
  const set = (f, val) => { obj[f] = val; touch(k); if (onTitle) onTitle(); };
  el.querySelector('.fg').addEventListener('input', e => {
    const x = e.target;
    if (x.dataset.cap !== undefined && x.closest('.fg') === el.querySelector('.fg')) { const g = obj[fields.find(f => f.t === 'gallery').k]; g[+x.dataset.cap].caption = x.value; touch(k); return; }
    const f = x.dataset.k; if (!f) return;
    if (x.closest('.fg') !== el.querySelector('.fg')) return;
    if (x.type === 'file') return;
    if (x.dataset.t === 'gallery') return;
    set(f, x.type === 'checkbox' ? x.checked : x.type === 'number' ? (x.value === '' ? '' : +x.value) : x.dataset.t === 'slug' ? slugify(x.value) : x.value);
    if (f === 'lead' && obj.lead && k === 'team') items('team').forEach(m => { if (m !== obj) m.lead = false; });
  });
  el.querySelector('.fg').addEventListener('change', async e => {
    const x = e.target; if (x.closest('.fg') !== el.querySelector('.fg')) return;
    if (x.type === 'file' && x.dataset.t === 'gallery' && x.files.length) {
      const g = obj[x.dataset.k] = obj[x.dataset.k] || [], files = [...x.files];
      for (let n = 0; n < files.length; n++) {
        status(`Uploading photo ${n + 1} of ${files.length}\u2026`);
        try { const up = await assets.upload(files[n]); g.push({ id: up.id, caption: '' }); }
        catch (err) { status(err && err.message ? err.message : 'Couldn\u2019t upload that photo.'); }
      }
      touch(k); form(el, fields, obj, path, k, onTitle); return;
    }
    if (x.type === 'file' && x.files[0]) {
      status('Uploading photo\u2026');
      try { const up = await assets.upload(x.files[0]); obj[x.dataset.k] = up.id; touch(k); form(el, fields, obj, path, k, onTitle); }
      catch (err) { status(err && err.message ? err.message : 'Couldn\u2019t upload that photo.'); }
    }
    if (x.dataset.t === 'slug') x.value = obj[x.dataset.k];
  });
  el.querySelector('.fg').addEventListener('click', e => {
    if (e.target.closest('.fg') !== el.querySelector('.fg')) return;
    const c = e.target.closest('.chip');
    if (c && c.closest('.fg') === el.querySelector('.fg')) { const box = c.parentElement, f = box.dataset.k, s = new Set(obj[f] || []); s.has(c.dataset.v) ? s.delete(c.dataset.v) : s.add(c.dataset.v); obj[f] = [...s]; c.classList.toggle('on'); c.setAttribute('aria-pressed', c.classList.contains('on')); touch(k); }
    const gf = fields.find(f => f.t === 'gallery'), gm = e.target.closest('[data-gm]'), gd = e.target.closest('[data-gdel]');
    if (gf && (gm || gd)) { const g = obj[gf.k];
      if (gm) { const [i, d] = gm.dataset.gm.split(',').map(Number); const [it] = g.splice(i, 1); g.splice(i + d, 0, it); }
      else g.splice(+gd.dataset.gdel, 1);
      touch(k); form(el, fields, obj, path, k, onTitle); return; }
    const r = e.target.closest('[data-clear]');
    if (r) { obj[r.dataset.clear] = ''; touch(k); form(el, fields, obj, path, k, onTitle); }
  });
}
function list(el, arr, s, path, k) {
  const draw = () => {
    el.innerHTML = `<div class="acc">${arr.map((it, n) => `<div class="arow${openIds.has(it.id) ? ' open' : ''}${it.show === false ? ' off' : ''}" data-id="${esc(it.id)}">
<div class="rh"><button type="button" class="tg" aria-expanded="${openIds.has(it.id)}"><span class="car">\u25B8</span><span class="tt">${esc(s.title(it) || 'Untitled')}</span></button>
<label class="sw"><input type="checkbox" data-show${it.show !== false ? ' checked' : ''}><i></i><span>${it.show !== false ? 'Shown' : 'Hidden'}</span></label>
<button type="button" class="ico" data-mv="-1" aria-label="Move up"${n ? '' : ' disabled'}>\u2191</button><button type="button" class="ico" data-mv="1" aria-label="Move down"${n < arr.length - 1 ? '' : ' disabled'}>\u2193</button>
<button type="button" class="mini del">Delete</button></div><div class="rb"></div></div>`).join('')}</div>
<button type="button" class="add">+ Add ${s.item}</button>`;
    el.querySelectorAll(':scope > .acc > .arow').forEach(row => {
      const it = arr.find(i => i.id === row.dataset.id), body = row.querySelector(':scope > .rb'), head = row.querySelector(':scope > .rh');
      const fill = () => form(body, s.fields, it, path.concat(it.id), k, () => { head.querySelector('.tt').textContent = s.title(it) || 'Untitled'; });
      if (openIds.has(it.id)) fill();
      head.querySelector('.tg').onclick = () => { openIds.has(it.id) ? openIds.delete(it.id) : openIds.add(it.id); row.classList.toggle('open'); head.querySelector('.tg').setAttribute('aria-expanded', openIds.has(it.id)); if (openIds.has(it.id) && !body.firstChild) fill(); };
      head.querySelector('[data-show]').onchange = e => { it.show = e.target.checked; row.classList.toggle('off', !it.show); head.querySelector('.sw span').textContent = it.show ? 'Shown' : 'Hidden'; touch(k); };
      head.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const i = arr.indexOf(it), j = i + +b.dataset.mv; arr.splice(i, 1); arr.splice(j, 0, it); touch(k); draw(); });
      head.querySelector('.del').onclick = e => { const b = e.target; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; setTimeout(() => { b.dataset.sure = ''; b.textContent = 'Delete'; }, 4000); return; } arr.splice(arr.indexOf(it), 1); touch(k); draw(); };
    });
    el.querySelector(':scope > .add').onclick = () => { const it = s.blank(); arr.push(it); openIds.add(it.id); touch(k); draw(); el.querySelector(`.arow[data-id="${CSS.escape(it.id)}"]`).scrollIntoView({ block: 'nearest' }); };
  };
  draw();
}

/* ---------- section pages ---------- */
function openSection(k) {
  if (!S[k] || !CAN.see(k)) k = Object.keys(S).find(x => CAN.see(x) && x !== 'access') || 'access';
  view = k; const s = S[k];
  const head = `<div class="eh"><div><h1>${s.label}${KEYS.includes(k) && dirty(k) ? '<span class="badge">Unpublished</span>' : ''}</h1>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}</div>${KEYS.includes(k) && dirty(k) ? '<button type="button" class="mini" id="revert">Undo changes</button>' : ''}</div>`;
  if (s.kind === 'donations') { $('main').innerHTML = head + '<div id="dons"></div>'; window.renderDonations($('dons')); marks(); return; }
  if (s.kind === 'apps') { $('main').innerHTML = head + '<div id="apps"></div>'; window.renderApps($('apps')); marks(); return; }
  if (s.kind === 'info') {
    if (window.FB) { $('main').innerHTML = head + '<div id="ppl"></div>'; people($('ppl')); marks(); return; }
    $('main').innerHTML = head + `<div class="card2"><p>Admins are the people who can <b>edit</b> this website on claude.ai. They can sign in here, change everything, and publish.</p>
<p>To add an admin, open the website on claude.ai, click <b>Share</b>, and invite them as an <b>Editor</b>. To remove one, change them to Viewer or remove them in the same place.</p>
<p class="hint" style="margin:0">Visitors who aren\u2019t editors can read the published website but can\u2019t see drafts or this console\u2019s saves.</p></div>`;
    marks(); return;
  }
  $('main').innerHTML = head + '<div id="ed"></div>';
  if (!CAN.edit(k)) setTimeout(() => { const ed = $('ed'); if (!ed) return; ed.insertAdjacentHTML('beforebegin', '<div class="card2 privnote"><b>View only.</b> Your role can\u2019t change this section.</div>'); ed.querySelectorAll('input, select, textarea, button').forEach(x => { x.disabled = true; }); ed.querySelectorAll('label.mini, .gadd').forEach(x => { x.style.pointerEvents = 'none'; x.style.opacity = '.5'; }); }, 0);
  if (s.kind === 'list') list($('ed'), draft[k].items = draft[k].items || [], s, [k], k);
  else if (s.kind === 'toggles') {
    $('ed').innerHTML = `<div class="card2 tgl">${s.fields.map(f => `<label class="sw big"><input type="checkbox" data-k="${f.k}"${draft[k][f.k] !== false ? ' checked' : ''}><i></i><span>${f.l}</span></label>`).join('')}</div>`;
    $('ed').oninput = e => { const x = e.target; draft[k][x.dataset.k] = x.checked; touch(k); };
  } else { $('ed').className = 'card2'; form($('ed'), s.fields, draft[k], [k], k); }
  if ($('revert')) $('revert').onclick = () => { draft[k] = clone(strip(base(k))); touch(k); openSection(k); };
  marks();
}

/* ---------- start ---------- */
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => ({ view, open: [...openIds] }));
async function start(st) {
  const gate = $('gate');
  const timer = setTimeout(() => { gate.innerHTML = '<p>Still connecting\u2026 Make sure you\u2019re signed in to claude.ai with editor access to this website.</p>'; }, 10000);
  if (window.FB) {
    clearTimeout(timer);
    await FB.ready;
    FB.me = await FB.myRole();
    if (!FB.me) {
      const who = FB.email();
      gate.innerHTML = who
        ? `<p><b>${esc(who)}</b> isn\u2019t an admin of this website yet. Ask the owner to add this email in Firebase (Firestore \u2192 admins).</p><p><button type="button" class="btn" id="fbout">Sign out</button></p>`
        : '<p><b>Sign in to edit the website.</b> Use the Google account that the owner added as an admin.</p><p><button type="button" class="btn fill" id="fbin">Sign in with Google</button></p>';
      const i = $('fbin'), o = $('fbout');
      if (i) i.insertAdjacentHTML('afterend', '<p class="hint" id="fberr" role="alert"></p>');
      if (i) i.onclick = async () => { $('fberr').textContent = ''; try { await FB.signIn(); location.reload(); } catch (e) { $('fberr').textContent = FB.authError(e); } };
      if (o) o.onclick = async () => { await FB.signOut(); location.reload(); };
      return;
    }
  }
  db = window.claude && window.claude.use ? await window.claude.use('db') : null;
  clearTimeout(timer);
  if (!db) { gate.innerHTML = '<p><b>The admin console needs you to sign in.</b> Open this website while signed in to claude.ai, with editor access. Ask the owner to invite you as an Editor.</p>'; return; }
  assets = await window.claude.use('assets');
  window.appsDb = db; window.appsLab = () => draft.lab; window.appsJobs = () => items('positions');
  try {
    const [l, d] = await Promise.all([Promise.all(KEYS.map(k => db.doc('live/' + k).get())), Promise.all(KEYS.map(k => db.doc('draft/' + k).get()))]);
    KEYS.forEach((k, i) => {
      if (l[i].exists) live[k] = l[i].data();
      if (d[i].exists) { draft[k] = clone(strip(fillIn(k, d[i].data()))); saved[k] = d[i].data().savedAt; } else draft[k] = clone(strip(base(k)));
    });
  } catch (e) { gate.innerHTML = '<p>Couldn\u2019t read the website\u2019s content. Try reloading the page.</p>'; return; }
  gate.hidden = true; $('app').hidden = false;
  side(); $('publish').onclick = publish;
  if (window.FB) $('publish').insertAdjacentHTML('beforebegin', `<button type="button" class="mini" id="fbout2" title="${esc(FB.email())}">Sign out</button>`), $('fbout2').onclick = async () => { await FB.signOut(); location.reload(); };
  status(ME() === 'viewer' ? 'View only' : 'Drafts save as you type');
  (st && st.open || []).forEach(i => openIds.add(i));
  openSection(st && st.view && S[st.view] ? st.view : 'news');
}
hot && hot.ready ? hot.ready(start) : start((hot && hot.data) || {});
}
