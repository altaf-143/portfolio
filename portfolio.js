'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const html = document.documentElement;
const phone = '918928982312';
const email = 'altafshaikh62083@gmail.com';
const whatsapp = (message) => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
const symbol = (id) => '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const icon = (name) => '<img src="assets/icons/' + name + '.svg" alt="">';
const local = (key, value) => {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {}
};
function newTab(a) {
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function add(parent, kind, cls, text) {
  const el = document.createElement(kind);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}
function theme(light) {
  html.dataset.theme = light ? 'light' : 'dark';
  $('#theme').setAttribute('aria-checked', String(!light));
  $('#theme').title = light ? 'Switch to dark mode' : 'Switch to light mode';
  $('meta[name=theme-color]').content = light ? '#fafaff' : '#090910';
}
theme(html.dataset.theme === 'light');
$('#theme').onclick = () => {
  theme(html.dataset.theme !== 'light');
  local('altaf-theme', html.dataset.theme);
  resetScene();
};
const hamburger = $('#hamburger'),
  menu = $('#menu');
function toggleMenu(open) {
  menu.classList.toggle('opened', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('use', hamburger).setAttribute('href', open ? '#i-close' : '#i-menu');
}
hamburger.onclick = () => toggleMenu(!menu.classList.contains('opened'));
document.addEventListener('click', (e) => {
  if (menu.classList.contains('opened') && !e.composedPath().includes(hamburger)) toggleMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('opened')) {
    toggleMenu(false);
    hamburger.focus();
  }
});
const wa = $('.float-wa'),
  mobileView = matchMedia('(max-width:1000px)');
function placeContact() {
  const contact = $('.floaters');
  if (mobileView.matches) $('#theme').before(contact, wa);
  else {
    $('#assistant').before(contact);
    contact.prepend(wa);
  }
}
mobileView.addEventListener('change', placeContact);
placeContact();
$('#year').textContent = new Date().getFullYear();
for (const a of $$('.socials a')) add($('#profiles'), 'a', '', a.title).href = a.href;
for (const [name, url] of Object.entries({
  YouTube: 'https://www.youtube.com/@shaikhaltaf5234/',
  X: 'https://x.com/AltafShaik69104/',
  Facebook: 'https://www.facebook.com/profile.php?id=100022524404831/',
}))
  add($('#profiles'), 'a', '', name).href = url;
$$('a[href^="https://"]').forEach(newTab);
const rail = $('.belt-rail');
const stackOrder = [
  'HTML5',
  'CSS3',
  'JavaScript',
  'Bootstrap',
  'WordPress',
  'Figma',
  'Photoshop',
  'Illustrator',
  'Canva',
];
const strip = add(rail, 'span');
stackOrder.forEach((label) => {
  const s = skills.flat().find((t) => t[0] === label);
  add(strip, 'b').innerHTML = icon(s[2]) + label;
});
for (let i = 0; i < 2; i++) {
  const track = strip.cloneNode(true);
  track.setAttribute('aria-hidden', 'true');
  rail.append(track);
}
for (const group of $$('.skill-set')) {
  for (const [name, value, logo] of skills[group.dataset.group]) {
    const skill = add(group, 'div', 'skill');
    skill.innerHTML =
      '<div class="skill-title"><span>' +
      (logo ? icon(logo) : '') +
      name +
      '</span><small>' +
      value +
      '%</small></div><meter max="100" value="' +
      value +
      '" aria-label="' +
      name +
      ' proficiency"></meter>';
  }
}
function career(school) {
  $('#school').hidden = !school;
  $('#jobs').hidden = school;
  $$('.tab').forEach((t, i) => t.setAttribute('aria-pressed', String(Boolean(i) === school)));
}
function visitHistory() {
  const id = location.hash;
  if (['#education-section', '#experience-section'].includes(id)) career(id === '#education-section');
}
visitHistory();
window.addEventListener('hashchange', visitHistory);
$$('.tab').forEach(
  (t, i) =>
    (t.onclick = () => {
      career(i === 1);
      try {
        history.replaceState(null, '', '#' + t.id);
      } catch {}
    }),
);
$$('a[href="#experience-section"]').forEach((a) => a.addEventListener('click', () => career(false)));
const sections = $$('nav a').map((link) => [
  link,
  $(link.hash === '#experience-section' ? '#resume-section' : link.hash),
]);
sections.sort((a, b) => (a[1].compareDocumentPosition(b[1]) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
let scheduled = false;
function updateScroll() {
  scheduled = false;
  const max = html.scrollHeight - innerHeight,
    frac = Math.max(0, Math.min(1, scrollY / Math.max(1, max)));
  $('#progress').style.transform = 'scaleX(' + frac + ')';
  const active =
    frac >= 0.995
      ? sections.at(-1)
      : sections
          .filter(([, s]) => s.getBoundingClientRect().top <= Math.max(innerHeight * 0.38, 126))
          .at(-1);
  $('#more-menu').classList.toggle('current', Boolean(active?.[0].closest('.nav-more')));
  for (const row of sections)
    if (row === active) row[0].setAttribute('aria-current', 'location');
    else row[0].removeAttribute('aria-current');
}
function scrollCheck() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateScroll);
  }
}
addEventListener('scroll', scrollCheck, { passive: true });
new ResizeObserver(scrollCheck).observe(document.body);
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    $('#copied').textContent = 'Email address copied.';
  } catch {
    const r = document.createRange();
    r.selectNodeContents($('.lines a'));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $('#copied').textContent = 'Address selected. Copy it from your browser menu.';
  }
  setTimeout(() => ($('#copied').textContent = ''), 3500);
};
// Gallery, shared by manual search, the assistant and project dialogs.
const gallery = $('#gallery'),
  search = $('#search'),
  viewer = $('#viewer'),
  more = $('#showmore');
let filter = 'All',
  expanded = true,
  results = [],
  current = 0;
const types = ['All', 'Custom code', 'WordPress', 'Websites', 'Site builder', 'Web app'];
for (const f of types) {
  const b = add($('#project-section .filters'), 'button', '', f);
  b.onclick = () => filterWork(f, search.value);
}
const projectText = (p) => [p.name, p.type, p.sector, p.stack, p.id, p.about].join(' ').toLowerCase();
const normalize = (q) =>
  q
    .toLowerCase()
    .replace(/front[- ]end/g, 'front-end')
    .replace(/html5/g, 'html')
    .replace(/css3/g, 'css')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
function cover(p) {
  const fig = document.createElement('span');
  fig.className = 'cover ' + p.id;
  const img = add(fig, 'img', 'bg');
  img.src = 'assets/projects/' + p.id + '.webp';
  img.alt = p.alt;
  img.loading = 'lazy';
  if (p.logo) {
    const logo = add(fig, 'img', 'logo');
    logo.src = 'assets/projects/' + p.id + '-logo.webp';
    logo.alt = '';
    logo.loading = 'lazy';
  }
  if (p.title) add(fig, 'b', '', p.title);
  if (p.caption) add(fig, 'em', '', p.caption);
  return fig;
}
function filterWork(type = 'All', q = '', full = true) {
  filter = type;
  search.value = q;
  expanded = full;
  render();
}
function render() {
  const words = normalize(search.value).split(' ');
  results = projects.filter(
    (p) =>
      (filter === 'All' || filter === p.type) &&
      words.every((word) => normalize(projectText(p)).includes(word)),
  );
  const collapsed = filter === 'All' && !search.value.trim() && !expanded;
  $$('#project-section .filters button').forEach((b) =>
    b.setAttribute('aria-pressed', String(filter === b.textContent)),
  );
  const show = collapsed ? results.slice(0, 6) : results;
  $('#count').textContent =
    (show.length < results.length ? show.length + ' of ' : '') +
    results.length +
    (results.length === 1 ? ' project' : ' projects');
  $('#empty').hidden = results.length !== 0;
  more.hidden = results.length <= 6 || filter !== 'All' || Boolean(search.value.trim());
  more.setAttribute('aria-expanded', String(expanded));
  more.innerHTML = expanded
    ? 'Show fewer projects'
    : 'Show all ' + results.length + ' projects' + symbol('plus');
  for (const card of gallery.children) observer.unobserve(card);
  gallery.replaceChildren();
  show.forEach((p) => {
    const card = add(gallery, 'button', 'project tilt');
    card.setAttribute('aria-label', 'View ' + p.name + ' project details');
    card.append(cover(p));
    const row = add(card, 'span', 'card-caption');
    add(row, 'b', '', p.name);
    row.insertAdjacentHTML('beforeend', symbol('plus'));
    add(card, 'small', '', p.sector + ' · ' + p.type);
    add(card, 'span', 'project-summary', projectNotes[p.id][0]);
    card.onclick = () => showProject(p);
    tilt(card);
    reveal(card);
  });
}
search.oninput = () => filterWork(filter, search.value);
$('#reset').onclick = () => {
  filterWork();
  search.focus();
};
more.onclick = () => {
  expanded = !expanded;
  render();
  if (expanded) {
    const card = gallery.children[6];
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: 'center' });
  } else $('#project-section').scrollIntoView();
};
function showProject(p) {
  if (!results.includes(p)) filterWork('All', '', true);
  current = results.indexOf(p);
  $('#project-title').textContent = p.name;
  $('#sector').textContent = p.sector + ' · ' + p.type;
  $('#description').textContent = p.about;
  $('#project-depth').replaceChildren();
  add($('#project-depth'), 'strong', '', p.id === 'admin' ? 'Preview access' : 'A detail to look for');
  add($('#project-depth'), 'p', '', projectNotes[p.id][1]);
  const story = $('#read-story');
  story.hidden = !projectNotes[p.id][2];
  if (!story.hidden) {
    story.href = projectNotes[p.id][2];
    story.onclick = () => viewer.close();
  }
  $('#stack').textContent = p.stack;
  $('#index').textContent = 'Project ' + (current + 1) + ' of ' + results.length;
  $('#artwork').replaceChildren();
  if (p.screenshot) {
    const img = add($('#artwork'), 'img');
    img.src = 'assets/projects/' + p.screenshot + '.webp';
    img.alt = 'Original ' + p.name + ' website preview';
  } else {
    const fig = cover(p);
    $$('img', fig).forEach((i) => (i.loading = 'eager'));
    $('#artwork').append(fig);
  }
  newTab($('#visit')).href = p.url;
  $('#visit').textContent = p.id === 'admin' ? 'Try original link' : 'Visit project';
  newTab($('#discuss')).href = whatsapp(
    'Hi Altaf, I saw ' + p.name + ' in your portfolio. I’d like to discuss a similar project.',
  );
  $('#prev').disabled = $('#next').disabled = results.length < 2;
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
  $('#close-project').focus({ preventScroll: true });
}
const step = (delta) => showProject(results[(current + delta + results.length) % results.length]);
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#close-project').onclick = () => viewer.close();
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});
viewer.addEventListener('click', (e) => {
  const r = viewer.getBoundingClientRect();
  if (
    e.target === viewer &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    viewer.close();
});
// Projected 3D elliptical paths with a moving light at varying depths.
const reduced = matchMedia('(prefers-reduced-motion: reduce)'),
  motion = $('#motion');
let paused = false,
  manualPause = local('portfolio-motion') === 'off',
  visible = true,
  frame = 0,
  time = 0,
  prev = 0,
  cw = 0,
  ch = 0,
  pixel = 1;
const canvas = $('#orbits'),
  ctx = canvas.getContext('2d'),
  art = $('.art'),
  stage = $('.stage');
let mx = 0,
  my = 0,
  tx = 0,
  ty = 0;
let seed = 913;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const dust = Array.from({ length: 88 }, () => [random(), random(), random(), random() * 6.28]);
const planes = [
  [0.376, 0.59, -0.48, 0.19],
  [0.37, 0.39, 0.31, 0.14],
];
const tau = Math.PI * 2;
function scene(now) {
  frame = 0;
  if (!ctx || !cw || !ch) return;
  if (!paused && prev && now - prev < 30) {
    frame = requestAnimationFrame(scene);
    return;
  }
  if (!paused && prev) time += Math.min(65, now - prev) / 1000;
  prev = now;
  mx += (tx - mx) * 0.15;
  my += (ty - my) * 0.15;
  art.style.setProperty('--mx', mx.toFixed(3));
  art.style.setProperty('--my', my.toFixed(3));
  ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const light = html.dataset.theme === 'light',
    rgb = light ? '103,66,199' : '183,152,255';
  function dot(x, y, r, c, alpha, glow = 0) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = 'rgba(' + c + ',' + alpha + ')';
    if (glow) {
      ctx.shadowColor = 'rgb(' + c + ')';
      ctx.shadowBlur = glow;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  const cx = cw * 0.502,
    cy = ch * 0.51;
  for (let i = 0; i < dust.length; i++) {
    const [x, y, z, a] = dust[i],
      fade = Math.max(0, 1 - ((x - 0.5) ** 2 + (y - 0.5) ** 2) * 3.45);
    dot(
      x * cw + mx * z * 20,
      y * ch + my * z * 14 + Math.sin(time * 0.32 + a) * 5,
      (0.35 + z ** 4 * 1.58) * Math.min(1, cw / 640),
      i % 5 ? rgb : light ? '69,123,221' : '215,225,255',
      fade * (0.52 + 0.31 * Math.sin(time * 1.3 + a)),
      z > 0.86 ? 7 : 0,
    );
  }
  planes.forEach(([r, flat, rot, opacity], i) => {
    const angle = rot + Math.cos(time * 0.15 + i) * 0.038 + mx * 0.07;
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      tilt = Math.acos(flat) + my * 0.13;
    function point(a) {
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r * Math.cos(tilt),
        z = Math.sin(a) * r * Math.sin(tilt);
      const s = cw / (1 - z * 0.24);
      return [cx + (x * cos - y * sin) * s, cy + (x * sin + y * cos) * s, z];
    }
    ctx.beginPath();
    for (let j = 0; j <= 140; j++) {
      const [x, y] = point((tau * j) / 140);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(' + rgb + ',' + (light ? opacity * 0.82 : opacity) + ')';
    ctx.lineWidth = 0.95;
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const a = time * (i % 2 ? 0.065 : -0.09) + (k * tau) / 3 + i * 1.31,
        [x, y, z] = point(a);
      const size = (k === 0 ? 2.8 : 1.6) * (1 + z) * Math.min(cw / 650, 1);
      dot(x, y, size * 2.9, rgb, 0.1);
      dot(x, y, size, i % 2 ? rgb : light ? '100,130,255' : '134,188,255', 0.96, 9);
      dot(x, y, size * 0.5, '255,255,255', 0.94);
    }
  });
  stage.dispatchEvent(new Event('studio-frame'));
  if (!paused && visible && !document.hidden) frame = requestAnimationFrame(scene);
}
function resetScene() {
  cancelAnimationFrame(frame);
  prev = 0;
  cw = canvas.clientWidth;
  ch = canvas.clientHeight;
  pixel = Math.min(1.65, window.devicePixelRatio || 1);
  canvas.width = Math.round(cw * pixel);
  canvas.height = Math.round(ch * pixel);
  if (visible && !document.hidden) frame = requestAnimationFrame(scene);
}
stage.onpointermove = (e) => {
  if (paused || e.pointerType !== 'mouse') return;
  const box = stage.getBoundingClientRect();
  tx = (2 * (e.clientX - box.left)) / box.width - 1;
  ty = (2 * (e.clientY - box.top)) / box.height - 1;
};
stage.onpointerleave = () => {
  tx = ty = 0;
};
new ResizeObserver(resetScene).observe(art);
new IntersectionObserver(([item]) => {
  visible = item.isIntersecting;
  resetScene();
}).observe(stage);
document.addEventListener('visibilitychange', resetScene);
function setMotion() {
  paused = reduced.matches || manualPause;
  html.classList.toggle('paused', paused);
  motion.hidden = reduced.matches;
  motion.setAttribute('aria-pressed', String(!paused));
  motion.innerHTML = symbol(paused ? 'play' : 'motion') + (paused ? 'Enable motion' : 'Pause motion');
  if (paused) {
    tx = ty = mx = my = 0;
    $$('.tilt').forEach((card) => card.onpointerleave?.());
  }
  resetScene();
}
motion.onclick = () => {
  manualPause = !manualPause;
  local('portfolio-motion', manualPause ? 'off' : 'on');
  setMotion();
};
reduced.addEventListener('change', setMotion);
setMotion();
function tilt(el) {
  const plane = $('.cover,.photo', el);
  el.onpointermove = (e) => {
    if (paused || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    plane.style.setProperty('--shine', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
    plane.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg');
    plane.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 11 + 'deg');
  };
  el.onpointerleave = () => {
    plane.style.removeProperty('--shine');
    plane.style.removeProperty('--rx');
    plane.style.removeProperty('--ry');
  };
}
tilt($('.portrait'));
const observer = new IntersectionObserver(
  (items) => {
    for (const item of items)
      if (item.isIntersecting) {
        if (!paused) item.target.classList.add('arrive');
        observer.unobserve(item.target);
      }
  },
  { threshold: 0.07 },
);
function reveal(el) {
  if (!paused) observer.observe(el);
}
$$('section h2:not(dialog h2),.portrait,.skill-blocks article,.timeline article,.panel').forEach(reveal);
render();
