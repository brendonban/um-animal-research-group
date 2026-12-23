/* Built-in content. The website shows this until something is published from the admin console,
   and to visitors who can't reach the published content (for example, not signed in). */
window.DEFAULTS = {
  lab: {
    name: 'UM Animal Research Group', field: 'Counseling & Psychology', place: 'Universiti Malaya',
    tagline: 'Where people and animals help each other.',
    description: 'A research group at Universiti Malaya studying human-animal interaction in counseling and psychology, with a focus on animal-assisted therapy.',
    email: 'animalresearch.um@gmail.com', address: '', github: 'https://github.com/brendonban', osf: 'https://osf.io/pwk25/', website: ''
  },
  pagetext: {
    home: 'We study human-animal interaction in counseling and psychology, with a focus on animal-assisted therapy.',
    research: 'The UM Animal Research Group studies **human-animal interaction** as it relates to counseling and psychology, and what it means for wellbeing.\n\nMuch of our work is in **animal-assisted therapy**: guided sessions where a calm, well-cared-for animal is part of the counseling. Our therapy animals are **guinea pigs**, **rabbits**, **Syrian hamsters** and **tortoises**, and we work with **children with special needs**, **neurotypical children** and **the elderly**.\n\nAbove all, every animal\u2019s welfare comes first.',
    projects: 'What we are working on now, and what we have finished.',
    people: 'Meet the people behind the group. Click a photo to see their full profile. We also do fun things together, with a few furry friends.',
    publications: 'Papers from the group. Use the menus to sort or narrow the list, or search titles, abstracts, co-authors and keywords.',
    news: 'Stories, updates and announcements from the group.',
    blog: 'Thoughts, stories and behind-the-scenes notes written by our team.',
    join: 'Curious about how animals and people help each other? Join us, or help by donating an animal to our therapy programme.',
    h_research: 'Our *research*',
    s_themes: 'Research *themes*',
    s_featured: 'Featured *projects*',
    s_featured_sub: 'Some of our current and recent work.',
    s_topics: 'Our *topics*',
    s_network: 'Who we *work with*',
    s_cta: 'Want to join *us*?',
    s_cta_text: 'We welcome students who want to learn research, and animals that need a loving home.',
    s_cta_btn: 'Get involved',
    h_projects: 'Our *projects*',
    h_people: 'Meet the *team*',
    s_animals: 'Our *animal team*',
    s_collab: 'Collaborators',
    s_alumni: 'Alumni',
    h_publications: 'Publications',
    h_news: 'Lab *news*',
    h_blog: 'Our *blog*',
    h_join: 'Work *with us*',
    s_faq: 'Questions & answers',
    h_donate: "We're hiring *tiny therapists*",
    s_stamp: 'Not for sale. Ever.',
    s_looking: "Who we're looking for",
    s_how: 'How to donate',
    s_step1: 'Email us to tell us about your animal.',
    s_step2: 'Fill in our donation registration form, with a photo of your animal.',
    s_step3: 'Hand over your animal. A member of our team signs the form with you.',
    s_talk: 'Talk to us'
  },
  visibility: { projects: true, publications: true, news: true, blog: true, join: true, donate: true, alumni: true, animals: true },
  menu: { items: [
    { id: 'm-research', title: 'research', show: true, links: [
      { id: 'l1', text: 'overview', href: '/research', badge: '', lock: false, show: true },
      { id: 'l2', text: 'projects', href: '/projects', badge: '', lock: false, show: true },
      { id: 'l3', text: 'animal-assisted therapy', href: '/theme#therapy', badge: '', lock: false, show: true },
      { id: 'l4', text: 'children', href: '/theme#children', badge: '', lock: false, show: true },
      { id: 'l5', text: 'older adults', href: '/theme#elderly', badge: '', lock: false, show: true },
      { id: 'l6', text: 'animal welfare', href: '/theme#welfare', badge: '', lock: false, show: true } ] },
    { id: 'm-pubs', title: 'publications', show: true, links: [
      { id: 'l7', text: 'by year', href: '/publications', badge: '', lock: false, show: true },
      { id: 'l8', text: 'by topic', href: '/publications#by-topic', badge: '', lock: false, show: true },
      { id: 'l9', text: 'preprints', href: '/publications#preprints', badge: '', lock: false, show: true },
      { id: 'l10', text: 'osf.io', href: 'https://osf.io/pwk25/', badge: '', lock: false, show: true },
      { id: 'l11', text: 'github', href: 'https://github.com/brendonban', badge: '', lock: false, show: true } ] },
    { id: 'm-people', title: 'people', show: true, links: [
      { id: 'l12', text: 'dr. yohan kurniawan (pi)', href: '/person#yohan', badge: '', lock: false, show: true },
      { id: 'l13', text: 'brendon ban', href: '/person#brendon', badge: '', lock: false, show: true },
      { id: 'l14', text: 'the team', href: '/people', badge: '', lock: false, show: true },
      { id: 'l15', text: 'animal team', href: '/people#animals', badge: '', lock: false, show: true },
      { id: 'l16', text: 'collaborators', href: '/people#collaborators', badge: '', lock: false, show: true } ] },
    { id: 'm-lab', title: 'lab', show: true, links: [
      { id: 'l17', text: 'news', href: '/news', badge: '', lock: false, show: true },
      { id: 'l17b', text: 'blog', href: '/blog', badge: 'new', lock: false, show: true },
      { id: 'l18', text: 'get involved', href: '/join', badge: '', lock: false, show: true },
      { id: 'l19', text: 'donate an animal', href: '/donate', badge: 'new', lock: false, show: true },
      { id: 'l20', text: 'admin', href: '/admin', badge: '', lock: true, show: true } ] }
  ] },
  themes: { items: [
    { id: 't1', slug: 'therapy', animal: 'bunny', title: 'Animal-assisted therapy', summary: 'How can an animal take part in counseling, safely and well?', body: 'We design and study sessions where a calm animal joins the counseling work.', refs: '', picture: '', show: true },
    { id: 't2', slug: 'children', animal: 'guinea', title: 'Children', summary: 'How children with special needs and neurotypical children respond to animals in guided sessions.', body: 'Children with special needs and neurotypical children meet our animals in guided sessions. We study how they respond.', refs: '', picture: '', show: true },
    { id: 't3', slug: 'elderly', animal: 'tort', title: 'Older adults', summary: 'How gentle animal visits feel to the elderly.', body: 'For the elderly, a gentle animal visit can start a conversation. We study how these visits feel to them.', refs: '', picture: '', show: true },
    { id: 't4', slug: 'welfare', animal: 'cat', title: 'Animal welfare', summary: 'Keeping every therapy animal safe, healthy and happy.', body: 'Every animal is cared for under strict protocols and ethical standards, with expert supervision. Their wellbeing comes first, in every study we run.', refs: '', picture: '', show: true }
  ] },
  projects: { items: [] },
  pubs: { items: [
    { id: 'small-paws-big-impact', title: 'Small Paws, Big Impact: Animal-Assisted Interaction with Guinea Pigs for Children with Autism', authors: 'Kurniawan, Y.', year: 2025, type: 'Book', status: 'Published', venue: 'GRIN Verlag', doi: '', url: 'https://www.grin.com/document/1607551', tags: 'autism, guinea pigs, children', abstract: '', themes: ['t2'], projects: [], selected: true, show: true },
    { id: 'the-silent-healers', title: 'The Silent Healers: How Animals Bring Joy and Hope to Autistic Children', authors: 'Kurniawan, Y.', year: 2025, type: 'Book', status: 'Published', venue: 'GRIN Verlag', doi: '', url: 'https://www.grin.com/document/1577211', tags: 'autism, animal-assisted therapy, children', abstract: '', themes: ['t1', 't2'], projects: [], selected: true, show: true }
  ] },
  team: { items: [
    { id: 'yohan', name: 'Dr. Yohan Kurniawan', badge: 'PI', role: 'Senior Lecturer, Department of Educational Psychology and Counselling, Faculty of Education, Universiti Malaya', papers: 'Kurniawan, Y.', lead: true, color: '#2f6c9f', photo: '', builtin: 'yohan-tile.webp',
      bio: 'Dr. Yohan Kurniawan leads the UM Animal Research Group. He is a senior lecturer in the Department of Educational Psychology and Counselling at Universiti Malaya, and holds a PhD in Psychology from Universiti Kebangsaan Malaysia.\n\nHis research areas include experimental psychology, animal-assisted interventions, autism and cognition. He is a member of the American Psychological Association.',
      website: 'https://umexpert.um.edu.my/yohan', linkedin: '', github: '', scholar: '', orcid: 'https://orcid.org/0000-0003-0817-856X', researchgate: '', social: '', osf: '', cv: '', email: 'yohan@um.edu.my',
      otherLabel: 'Scopus', otherUrl: 'https://www.scopus.com/authid/detail.uri?authorId=56913183200', show: true },
    { id: 'brendon', name: 'Brendon Ban', badge: 'RA', role: 'Master\u2019s Student, Universiti Malaya', papers: 'Ban, B. R. J.; Ban, B.', lead: false, color: '#e39a72', photo: '', builtin: 'brendon-tile.webp',
      bio: 'Brendon is a Master in Counseling student at Universiti Malaya and a researcher at Sunway University. He\u2019s fascinated by how people perceive each other, and how stigma and belonging shape wellbeing.\n\nHe also spent years helping young Malaysians grow as leaders with AIESEC.',
      website: 'https://www.brendonban.io', linkedin: 'https://linkedin.com/in/brendonban', github: 'https://github.com/brendonban', scholar: 'https://scholar.google.com/citations?user=MQlDVA0AAAAJ&hl=en', orcid: 'https://orcid.org/0000-0001-9555-1566', researchgate: 'https://researchgate.net/profile/Brendon-Ban', social: '', osf: 'https://osf.io/pwk25/', cv: '', email: '22059169@siswa.um.edu.my',
      otherLabel: '', otherUrl: '', show: true }
  ] },
  alumni: { items: [] },
  collab: { intro: 'There are many, but who is counting? Here is everyone who has written a paper with the group.' },
  animals: { items: [] },
  news: { items: [] },
  blog: { items: [] },
  positions: { items: [
    { id: 'intern', title: 'Research intern', meta: 'UM Animal Research Group · Universiti Malaya',
      text: 'We welcome students who want to learn research with us, in human-animal interaction and animal-assisted therapy.',
      steps: 'Write a short note in the email body on why you want to join us.\nAttach your CV.\nAttach your latest academic transcript.\nUse the subject line below, with your full name.',
      subject: 'Research Intern Application \u2013 Your Full Name', show: true }
  ] },
  faq: { items: [] },
  donate: {
    intro: 'Do you have a guinea pig, rabbit or tortoise that needs a new home? Donate them to our animal-assisted therapy programme, where they will help children with special needs, neurotypical children and the elderly.',
    animals: 'Guinea pigs | All breeds welcome.\nRabbits | Holland Lop, Mini Rex and Mini Lop.\nTortoises | Small to medium: Sulcata, Russian, Hermann\u2019s, Cherry Head and Red-Footed.',
    promises: 'Every animal is well cared for and never sold.\nTherapy work follows strict protocols and ethical standards.\nSessions run under expert supervision.'
  }
};
window.SECTIONS = Object.keys(window.DEFAULTS);
