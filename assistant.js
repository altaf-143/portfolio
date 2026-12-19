'use strict';
// A local portfolio concierge. Nothing leaves the page until the visitor chooses a link.
(() => {
  const bot = $('#assistant'),
    launcher = $('.float-chat'),
    floating = $('.floaters'),
    log = $('#messages'),
    field = $('#question'),
    chips = $('#suggestions');
  let brief = null,
    lastProject = null,
    lastMatches = [],
    step = null,
    returning = false;
  const options = [
    'Find projects',
    'Posters',
    'Case studies',
    'Skills & experience',
    'Get a quote',
    'Contact Altaf',
  ];
  function openBot(open) {
    bot.hidden = !open;
    floating.hidden = open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open) {
      toggleMenu(false);
      field.focus({ preventScroll: true });
      bottom();
    } else launcher.focus({ preventScroll: true });
  }
  $('#open-guide').onclick = () => openBot(true);
  launcher.onclick = () => openBot(true);
  $('#closebot').onclick = () => openBot(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !bot.hidden && !viewer.open) openBot(false);
  });
  function bottom() {
    requestAnimationFrame(() => {
      log.scrollTop = log.scrollHeight;
      chips.scrollTop = 0;
    });
  }
  function say(text, byUser = false) {
    const bubble = add(log, 'div', byUser ? 'message user' : 'message', text);
    bottom();
    return bubble;
  }
  function link(msg, label, url) {
    const a = add(msg, 'a', '', label);
    a.href = url;
    if (url.startsWith('#'))
      a.onclick = () => {
        openBot(false);
        if (url === '#experience-section') career(false);
      };
    else newTab(a);
  }
  function action(msg, label, fn) {
    const b = add(msg, 'button', '', label);
    b.type = 'button';
    b.onclick = fn;
  }
  function choose(...labels) {
    chips.replaceChildren();
    labels.forEach((label) => action(chips, label, () => answer(label)));
    bottom();
  }
  function home() {
    step = null;
    lastMatches = [];
    lastProject = null;
    brief = null;
    returning = false;
    say(
      'Hi! I’m Altaf’s portfolio assistant. I can find work like yours, explain his skills or help draft a project brief.',
    );
    choose(...options);
  }
  function oneProject(p) {
    lastProject = p;
    const m = say(p.name + '\n' + p.about + '\n\nBuilt with ' + p.stack + '.');
    action(m, 'View project details', () => showProject(p));
    if (projectNotes[p.id][2]) link(m, 'Read case study', projectNotes[p.id][2]);
    link(m, p.id === 'admin' ? 'Try original link' : 'Visit website', p.url);
    choose('Similar projects', 'Get a quote', 'Contact Altaf', 'Main menu');
  }
  function list(items, heading) {
    lastMatches = items;
    lastProject = items.length === 1 ? items[0] : null;
    if (items.length === 1) {
      oneProject(items[0]);
      return;
    }
    const m = say(heading || 'Choose a project to see its design and the tools Altaf used.');
    items.slice(0, 5).forEach((p) =>
      action(m, p.name, () => {
        say(p.name, true);
        oneProject(p);
      }),
    );
    if (items.length > 5) action(m, 'More matches', () => list(items.slice(5), 'More matching projects'));
    action(m, 'Browse full gallery', () => {
      filterWork('All', '', true);
      openBot(false);
      $('#project-section').scrollIntoView();
    });
    choose('Healthcare', 'WordPress sites', 'Custom code', 'Get a quote');
  }
  const groups = [
    [
      /\b(healthcare|health|clinic|clinics|hospital|hospitals|medical|doctors?|medicine|patient|physician|dental|dentist|health care)\b/,
      ['asclepion', 'excel', 'joint'],
    ],
    [/\b(hospitality|travel|hotel|resort|vacation|hotels|holiday)\b/, ['lonavala']],
    [
      /\b(marketing|agency|ads|advertising|events?|exhibition|expo|campaign|agencies)\b/,
      ['milan', 'admore', 'kunash', 'numaish'],
    ],
    [
      /\b(industrial|engineering|electrician|fabrication|electric|electrical|construction)\b/,
      ['udaan', 'status'],
    ],
    [/\b(school|education|institute|learning|training|courses?|college)\b/, ['alaska']],
    [/\b(app|apps|application|dashboard|login|admin|portal)\b/, ['admin']],
  ];
  function matches(q) {
    const names = [
      ['asclepion', 'unani', 'asclepions'],
      ['joint', 'orthopaedic', 'orthopedic', 'shekhar', 'chandrashekhar'],
      ['excel', 'gastro', 'gastroenterology', 'gynae'],
      ['numaish', 'numeish'],
      ['milan'],
      ['lonavala', 'kunash resort'],
      ['kunash', 'kunash media'],
      ['udaan', 'udan'],
      ['alaska'],
      ['admore'],
      ['status', 'status electricals'],
      ['admin', 'admin portal'],
    ];
    const named = names.find((tags) => tags.some((key) => (' ' + q + ' ').includes(' ' + key + ' ')));
    if (named) return projects.filter((p) => p.id === named[0]);
    const group = groups.find(([test]) => test.test(q));
    const key = [
      ['wordpress', /\b(word ?press|wp)\b/],
      ['custom code', /\b(custom|custom code|coded)\b/],
      ['site builder', /\b(builder|hostinger)\b/],
      ['javascript', /\b(js|javascript)\b/],
      ['bootstrap', /bootstrap/],
      ['figma', /figma/],
      ['html', /html/],
      ['photoshop', /photoshop/],
      ['css', /\bcss\b/],
    ].find(([, test]) => test.test(q));
    if (!group && !key) return [];
    return projects.filter(
      (p) =>
        (!group || group[1].includes(p.id)) && (!key || normalize(p.type + ' ' + p.stack).includes(key[0])),
    );
  }
  const prompts = {
    service: [
      'What are you planning? Choose a service or describe it in your own words.',
      ['Website', 'WordPress site', 'Graphic design', 'Web app'],
    ],
    scope: [
      'What should it include? Tell me the business, pages, features or artwork you need.',
      ['Help me decide'],
    ],
    deadline: ['When would you like it ready?', ['Within 2 weeks', 'This month', 'Flexible']],
    budget: [
      'What budget should I include in your request? You can type a range or leave it open.',
      ['Open to a quote', 'Skip'],
    ],
    name: ['What name should I put on the brief?', ['Skip']],
  };
  const steps = Object.keys(prompts);
  function ask(k) {
    step = k;
    const [prompt, choices] = prompts[k];
    say(prompt);
    choose(...choices, ...(k !== 'service' && !returning ? ['Back'] : []), 'Cancel');
  }
  function start(service) {
    returning = false;
    brief = { reference: lastProject?.name || '' };
    if (service) {
      brief.service = service;
      ask('scope');
    } else ask('service');
  }
  function review() {
    step = 'review';
    returning = false;
    const selected = window.workReferenceText(brief.reference);
    const body = [
      'Hi Altaf' + (brief.name ? ', I’m ' + brief.name : '') + '. I’d like to request a quote.',
      'Project — ' + brief.service,
      brief.reference ? 'Portfolio reference — ' + brief.reference : '',
      'Scope — ' + brief.scope,
      'Timing — ' + brief.deadline,
      brief.budget ? 'Budget — ' + brief.budget : '',
      brief.includeSelected ? selected : '',
    ]
      .filter(Boolean)
      .join('\n');
    const m = say('Your draft\n\n' + body + '\n\nReview it and choose where to send it.');
    link(m, 'Open WhatsApp draft', whatsapp(body));
    link(
      m,
      'Open email draft',
      'mailto:' + email + '?subject=Project%20enquiry&body=' + encodeURIComponent(body),
    );
    const extra = selected ? [brief.includeSelected ? 'Remove selected work' : 'Add selected work'] : [];
    choose(...extra, 'Edit brief', 'Start over', 'Main menu');
  }
  function advance(text, q) {
    if (step === 'review') {
      if (q === 'add selected work' || q === 'remove selected work') {
        brief.includeSelected = q === 'add selected work';
        review();
        return;
      }
      if (q === 'edit brief') {
        step = 'edit';
        say('Which part should I change?');
        choose('Service', 'Scope', 'Deadline', 'Budget', 'Name', 'Cancel');
        return;
      }
      if (q === 'start over') {
        lastProject = null;
        start();
        return;
      }
      if (/^(send|email|whatsapp|draft|review)/.test(q)) {
        review();
        return;
      }
      step = null;
      return answer(text, false);
    }
    if (step === 'edit') {
      if (steps.includes(q)) {
        returning = true;
        ask(q);
        return;
      }
      if (q === 'cancel') {
        review();
        return;
      }
      say('Select a field below, or choose Cancel to see your draft.');
      return;
    }
    if (returning && q === 'cancel') {
      review();
      return;
    }
    if (q === 'cancel' || q === 'stop') {
      step = null;
      brief = null;
      returning = false;
      say('Draft cancelled. Nothing was sent.');
      choose(...options);
      return;
    }
    if (q === 'back') {
      ask(steps[Math.max(0, steps.indexOf(step) - 1)]);
      return;
    }
    if (q === 'skip' && !['budget', 'name'].includes(step)) {
      say('Please choose an option or type a few words.');
      return;
    }
    if (text.length > (step === 'name' ? 70 : step === 'scope' ? 500 : 140)) {
      say('Please shorten that answer so it fits in the brief.');
      return;
    }
    brief[step] = q === 'skip' ? '' : text;
    if (returning || step === 'name') {
      review();
      return;
    }
    ask(steps[steps.indexOf(step) + 1]);
  }
  function answer(text, echo = true) {
    text = text.trim();
    if (!text) return;
    if (echo) say(text, true);
    const q = normalize(text),
      has = (re) => re.test(q);
    if (has(/^(main menu|menu|restart|reset|home)$/)) {
      home();
      return;
    }
    if (step) return advance(text, q);
    if (
      has(/\b(artwork|posters?|campaign designs?|print designs?|signage|social (posts?|graphics?))\b/) &&
      !has(/\b(need|want|quote|hire|pricing|price|budget|cost|rate|how much|fees?|estimate)\b/)
    ) {
      const m = say(
        'Browse 15 Admore posters. Seven cover digital marketing, websites, printing and signage. Eight show advertising at Numaish. Which would you like to see?',
      );
      const groups = ['All posters', 'Digital marketing', 'Website design', 'Print & signage', 'Numaish'];
      const preferred = has(/numaish|exhibition/)
        ? 4
        : has(/signage|print|outdoor/)
          ? 3
          : has(/web/)
            ? 2
            : has(/social|marketing/)
              ? 1
              : 0;
      const posterLink = (label) =>
        action(m, label, () => {
          openBot(false);
          document.dispatchEvent(new CustomEvent('portfolio:posters', { detail: label }));
          location.hash = 'campaign-section';
          $('#campaign-section').scrollIntoView({ block: 'start' });
        });
      posterLink(groups[preferred]);
      groups.forEach((label, i) => {
        if (i !== preferred) posterLink(label);
      });
      choose('Get a quote', 'Case studies', 'Main menu');
      return;
    }
    if (has(/\b(case stud(y|ies)|stories|showcase)\b/)) {
      const m = say(
        'See how Altaf designed a resort booking page, a clinic website, a fabrication gallery and an exhibition campaign.',
      );
      link(m, 'Kunash Resort', '#resort-story');
      link(m, 'Asclepion', '#clinic-story');
      link(m, 'Udaan Engineering', '#udaan-story');
      link(m, 'Numaish 2027', '#numaish-story');
      choose('Posters', 'Get a quote', 'Main menu');
      return;
    }
    if (has(/\b(process|how (do you|does he|does altaf|you) work|faq|frequently asked|how to start)\b/)) {
      const m = say(
        'Altaf starts with the visitor’s goal, sketches key screens, builds the pages and checks the contact routes before launch. A brief can start with your audience, required pages and target date.',
      );
      link(m, 'See how Altaf works', '#process-section');
      link(m, 'Read common questions', '#faq-section');
      choose('Case studies', 'Get a quote', 'Main menu');
      return;
    }

    if (
      has(
        /\b(whatsapp|whats app|email|e mail|call|phone|mobile|contact|number|reach|speak|talk|human|enquiry|inquiry|connect)\b/,
      )
    ) {
      const m = say('You can reach Altaf on WhatsApp or email.\n+91 89289 82312\n' + email);
      link(m, 'Chat on WhatsApp', whatsapp('Hi Altaf, I found your portfolio and would like to talk.'));
      link(m, 'Email Altaf', 'mailto:' + email);
      link(m, 'Enquiry form', $('#enquiry').href);
      choose('Get a quote', 'Main menu');
      return;
    }
    if (
      has(
        /\b(quote|pricing|budget|price|prices|fees?|cost|how much|rate|rates|charges?|hire|freelance|availability|available|book|start a project|estimate|how long|turnaround|timeline|deadline|proposal)\b/,
      ) ||
      has(/\b(i (need|want|am looking for)|can you (build|create|design)|looking to build)\b/)
    ) {
      say(
        'Altaf confirms pricing and timing after reviewing the scope. I can put together a short request. Your answers stay on this page until you open a draft.',
      );
      start(has(/\b(need|want|build|create|design)\b/) && text.length < 141 ? text : undefined);
      return;
    }
    if (
      has(/\b(resume|cv|r sum|curriculum|education|degree|qualification|diploma|college|studied)\b/) &&
      !has(/\b(project|website)\b/)
    ) {
      const m = say(
        'Altaf has a Bachelor of Arts from Swami Ramanand Teerth Marathwada University and a diploma in web and UI/UX design and development.',
      );
      link(m, 'View full CV', $('#cv').href);
      link(m, 'Career history', '#resume-section');
      choose('Experience', 'Contact Altaf');
      return;
    }
    if (q === 'skills experience') {
      const m = say(
        'Altaf has 3.5 years of experience and 30+ completed projects. He builds front ends with HTML, CSS, Bootstrap and JavaScript, works in WordPress and Wix, and designs in Figma, Photoshop, Illustrator and Canva.',
      );
      link(m, 'About Altaf', '#about-section');
      link(m, 'Skills & tools', '#skills-section');
      link(m, 'Work history', '#experience-section');
      choose('Find projects', 'View CV', 'Get a quote');
      return;
    }
    if (
      has(/\b(about|experience|years|background|who|worked|working|job|career|employer)\b/) &&
      !has(/\b(projects?|clinic|milan|numaish|asclepion|website)\b/)
    ) {
      const m = say(
        'Altaf is a senior front-end developer and graphic designer in Hyderabad. His portfolio lists 3.5 years of experience and 30+ completed projects. He works at Admore Promotions and previously worked with Tridhatri Infra and Kunash Media Solutions.',
      );
      link(m, 'About Altaf', '#about-section');
      link(m, 'View experience', '#experience-section');
      choose('Skills', 'View CV', 'Find projects', 'Get a quote');
      return;
    }
    if (has(/\b(where|city|location|based|languages?|speak)\b/)) {
      say('Altaf is based in Hyderabad, India, and speaks English, Hindi and Marathi.');
      choose('Contact Altaf', 'Main menu');
      return;
    }
    if (has(/\b(social|linkedin|github|behance|instagram|youtube|facebook)\b/)) {
      const m = say('Here are Altaf’s profiles.');
      $$('#profiles a').forEach((a) => link(m, a.textContent, a.href));
      choose('Main menu');
      return;
    }
    if (
      has(
        /\b(skills?|tools?|services?|what do you do|offer|technologies|stack|design|branding|logo|wix|ui|ux|seo|meta ads|graphics?)\b/,
      ) &&
      !has(/\b(projects?|examples?|similar|site|sites|websites?|this|that|it)\b/)
    ) {
      const m = say(
        'Altaf builds custom websites with HTML, CSS, Bootstrap and JavaScript, and also works with WordPress and Wix. His design work includes UI layouts, branding, print and social media graphics using Figma, Photoshop, Illustrator and Canva. He also has experience with basic SEO and Meta Ads.',
      );
      link(m, 'Explore skills', '#skills-section');
      choose('Custom code', 'WordPress sites', 'Get a quote');
      return;
    }
    if (lastProject && has(/\b(similar|like this|related)\b/)) {
      const similar = projects.filter(
        (p) => p.id !== lastProject.id && (p.type === lastProject.type || p.sector === lastProject.sector),
      );
      if (similar.length) {
        list(similar, 'You might also like these projects.');
        return;
      }
      say('That is the only example in its category. I can help you draft a brief for similar work.');
      choose('Get a quote', 'Find projects');
      return;
    }
    if (lastProject && has(/\b(that|this|it|more|link|details|tools|tech)\b/) && !matches(q).length) {
      oneProject(lastProject);
      return;
    }
    const nth = ['first', 'second', 'third', 'fourth', 'fifth'].findIndex(
      (word, i) => q.includes(word) || q === String(i + 1),
    );
    if (nth >= 0 && lastMatches[nth]) {
      oneProject(lastMatches[nth]);
      return;
    }
    const found = matches(q);
    if (found.length) {
      list(found);
      return;
    }
    if (has(/\b(projects?|portfolio|work|sites?|websites?|web design|examples?|showcase|gallery)\b/)) {
      const m = say(
        'There are 12 projects to explore. Choose an area below or type a client name, industry or technology.',
      );
      action(m, 'View all 12 projects', () => {
        filterWork('All', '', true);
        openBot(false);
        $('#project-section').scrollIntoView();
      });
      choose('Healthcare', 'Advertising', 'Engineering', 'Hospitality', 'WordPress sites', 'Web app');
      return;
    }
    if (has(/\b(hi|hello|hey|help|salam|namaste)\b/)) {
      home();
      return;
    }
    if (has(/\b(thanks|thank you|bye)\b/)) {
      say('You’re welcome!');
      choose('Main menu', 'Contact Altaf');
      return;
    }
    say(
      'I couldn’t match that to Altaf’s portfolio. Try “show me clinic sites” or “what’s his experience?” You can also ask Altaf directly.',
    );
    choose(...options);
  }
  $('#chat-form').onsubmit = (e) => {
    e.preventDefault();
    answer(field.value);
    field.value = '';
    field.focus({ preventScroll: true });
  };
  $('#restart').onclick = () => {
    log.replaceChildren();
    field.value = '';
    home();
    field.focus({ preventScroll: true });
  };
  home();
})();
