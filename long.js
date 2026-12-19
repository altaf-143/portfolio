'use strict';
(() => {
  const moreButton = $('#more-menu'),
    extra = $('#extra-links');
  const openExtra = (value) => {
    moreButton.setAttribute('aria-expanded', String(value));
    extra.classList.toggle('show-extra', value);
  };
  moreButton.onclick = () => openExtra(moreButton.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', (e) => {
    if (!moreButton.contains(e.target)) openExtra(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && extra.classList.contains('show-extra')) {
      openExtra(false);
      moreButton.focus();
    }
  });
  $('.nav-more').addEventListener('focusout', (e) => {
    if (!$('.nav-more').contains(e.relatedTarget)) openExtra(false);
  });
  matchMedia('(max-width:1000px)').addEventListener('change', () => {
    openExtra(false);
    toggleMenu(false);
  });

  // Original posters are displayed intact, including square and portrait formats.
  const posters = [
    [
      'digital-launch',
      'Grow your business online',
      'Digital marketing',
      'A rocket lifts off from a smartphone with social media icons and a rising bar chart.',
    ],
    [
      'web-development',
      'Website development',
      'Website design',
      'A blue laptop and phone mockup promote responsive website development.',
    ],
    [
      'outdoor-branding',
      'Outdoor advertising',
      'Print & signage',
      'A billboard, van, standing banner and large printer show the range of print and signage work.',
    ],
    [
      'growth-partner',
      'Business growth partner',
      'Digital marketing',
      'A character on an orange beanbag sits between six illustrated advertising services.',
    ],
    [
      'business-growth',
      'Digital marketing services',
      'Digital marketing',
      'A woman working on a laptop alongside a blue and gold list of marketing services.',
    ],
    [
      'print-signs',
      'Branding & printing',
      'Print & signage',
      'A large-format printer produces a rainbow print above photographs of shop signage.',
    ],
    [
      'brand-bridge',
      'Connecting brands and customers',
      'Digital marketing',
      'A bridge links a brand to its customers in a blue and orange cityscape.',
    ],
    ['balloon', 'Sky balloons', 'Numaish'],
    ['led', 'LED screens', 'Numaish'],
    ['barricade', 'Roadside barricades', 'Numaish'],
    ['standee', 'LED standees', 'Numaish'],
    ['walker', 'Look walkers', 'Numaish'],
    ['mascot', 'Mascots', 'Numaish'],
    ['pole', 'Pole boards', 'Numaish'],
    ['lollipop', 'Lollipop boards', 'Numaish'],
  ];
  const posterDialog = $('#poster-view'),
    wall = $('#posters'),
    expandPosters = $('#expand-posters');
  const posterButtons = $('#poster-filters');
  let activePoster = 0,
    category = 'All posters',
    showAll = false,
    collection = posters;
  const posterPath = (key) => 'assets/stories/' + key + '.webp';
  const designNotes = {
    'digital-launch':
      'The rocket leads the eye up through a set of colourful icons. Six short labels keep the service list readable on a phone.',
    'web-development':
      'A laptop and phone show the same website at two sizes. The blue lighting ties the screens to the heading and keeps the call button visible.',
    'outdoor-branding':
      'A van, a standing banner and a billboard share a single baseline. Placing them side by side shows the range of sizes a campaign can use.',
    'growth-partner':
      'The central character gives six services a common focal point. Orange and purple separate the categories while the connecting lines guide the eye.',
    'business-growth':
      'A curved gold line divides a photograph from a dark blue checklist. The yellow call to action picks up the colour of the model’s shirt.',
    'print-signs':
      'A roll of vivid colour runs from the printer towards the service list. Smaller photographs show how the finished signs look above a storefront.',
    'brand-bridge':
      'The bridge connects two city streets, one for the business and one for its customers. The services sit in the open space beneath the arch.',
    balloon:
      'A view over the fairground gives the balloon a sense of scale. The evening sky leaves room for the headline and the branding above the crowd.',
    led: 'A bright screen at the centre of a night scene shows advertisers where a moving image can catch attention at the exhibition.',
    barricade:
      'The long row of panels shows how a short message can repeat along the approach road and remain recognisable to passing traffic.',
    standee:
      'The tall screen beside the walkway shows how a portrait advert sits at eye level among visitors.',
    walker:
      'The upright display moves with the person carrying it. The artwork keeps the advertising surface clear against a busy background.',
    mascot:
      'The character provides the focal point and shows how a brand can become part of a visitor’s photograph.',
    pole: 'The repeated vertical format shows how a campaign can follow visitors from one stretch of the exhibition to another.',
    lollipop:
      'The circular sign creates a clear outline over the crowd. A single large mark makes effective use of the limited space.',
  };
  const rail3 = $('.print-gallery'),
    track = $('.print-track'),
    stageBtn = $('#show-stage'),
    gridBtn = $('#show-grid');
  let position = 0,
    stageView = true,
    startX = 0,
    startY = 0,
    dragId = null,
    blockClick = 0;
  function stepPoster(n, quick = false) {
    const count = collection.length;
    position = (n + count) % count;
    const [id, title, category] = collection[position];
    const focused = track.contains(document.activeElement);
    Array.from(track.children).forEach((b, i) => {
      let delta = i - position;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      if (quick) b.classList.add('placed');
      b.dataset.dx = String(Math.max(-3, Math.min(3, delta)));
      b.style.zIndex = String(5 - Math.abs(delta));
      b.inert = Math.abs(delta) > 2;
      b.tabIndex = delta === 0 ? 0 : -1;
      b.setAttribute(
        'aria-label',
        delta === 0 ? 'Open ' + title + ' poster' : 'Show ' + collection[i][1] + ' poster',
      );
      b.setAttribute('aria-current', delta === 0 ? 'true' : 'false');
      if (Math.abs(delta) <= 2 && !b.firstChild.src) b.firstChild.src = posterPath(collection[i][0]);
      if (quick) requestAnimationFrame(() => b.classList.remove('placed'));
    });
    if (focused) track.children[position].focus({ preventScroll: true });
    $('#poster-status').textContent = position + 1 + ' of ' + count;
    $('#print-name').textContent = title;
    $('#poster-category').textContent = category;
    $('#print-copy').textContent = designNotes[id];
    $('#forward-art').disabled = $('#back-art').disabled = count === 1;
  }
  function drawRail() {
    track.replaceChildren();
    collection.forEach(([id, label], i) => {
      const panel = add(track, 'button', 'print-panel');
      panel.type = 'button';
      const pic = add(panel, 'img');
      pic.loading = 'lazy';
      pic.alt = '';
      pic.draggable = false;
      panel.classList.toggle('square', id === 'outdoor-branding');
      panel.onclick = (e) => {
        if (blockClick && performance.now() - blockClick < 380 && e.detail) return;
        if (position === i) poster(i);
        else stepPoster(i);
      };
    });
    stepPoster(position, true);
  }
  function setLayout(is3d) {
    stageView = is3d;
    stageBtn.setAttribute('aria-pressed', String(stageView));
    gridBtn.setAttribute('aria-pressed', String(!stageView));
    rail3.hidden = !stageView;
    wall.hidden = stageView;
    $('#grid-total').hidden = stageView;
    expandPosters.parentElement.hidden = stageView || collection.length <= 8;
    if (stageView) drawRail();
  }
  stageBtn.onclick = () => setLayout(true);
  gridBtn.onclick = () => setLayout(false);
  $('#back-art').onclick = () => stepPoster(position - 1);
  $('#forward-art').onclick = () => stepPoster(position + 1);
  $('#read-print').onclick = () => poster(position);
  function posterReference(i) {
    const [id, name, category] = collection[i];
    window.addWorkReference({
      id,
      type: 'Poster',
      name,
      photo: posterPath(id),
      service: 'Graphic design',
      description: category + ' / ' + name,
    });
  }
  $('#add-print').onclick = () => posterReference(position);
  $('#poster-reference').onclick = () => {
    posterDialog.close();
    posterReference(activePoster);
  };
  rail3.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    stepPoster(
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? collection.length - 1
          : position + (e.key === 'ArrowRight' ? 1 : -1),
    );
  });
  track.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    dragId = e.pointerId;
  });
  track.addEventListener('pointermove', (e) => {
    if (dragId !== e.pointerId) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) < 11 || Math.abs(dx) < Math.abs(e.clientY - startY)) return;
    if (!track.hasPointerCapture(e.pointerId)) track.setPointerCapture(e.pointerId);
    if (!paused) track.style.setProperty('--pull', Math.max(-42, Math.min(42, dx * 0.42)) + 'px');
  });
  function finishDrag(e) {
    if (dragId !== e.pointerId) return;
    dragId = null;
    track.style.removeProperty('--pull');
    const dx = e.clientX - startX;
    if (e.type === 'pointerup' && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
      blockClick = performance.now();
      stepPoster(position - Math.sign(dx));
    }
  }
  track.addEventListener('pointerup', finishDrag);
  track.addEventListener('pointercancel', finishDrag);
  track.addEventListener('lostpointercapture', finishDrag);

  function poster(index) {
    activePoster = (index + collection.length) % collection.length;
    const [id, label, group, text] = collection[activePoster];
    $('#poster-title').textContent = label;
    if (stageView && activePoster !== position) stepPoster(activePoster);
    const artwork = $('#poster-image');
    artwork.alt = text || 'Numaish 2027 advertising poster for ' + label.toLowerCase();
    artwork.src = posterPath(id);
    $('#poster-view').classList.toggle('square-poster', id === 'outdoor-branding');
    $('#poster-prev').disabled = $('#poster-next').disabled = collection.length === 1;
    $('#poster-count').textContent = activePoster + 1 + ' / ' + collection.length;
    $('#poster-zoom').href = artwork.src;
    $('#poster-zoom').setAttribute('aria-label', 'Open full-size ' + label + ' poster in a new tab');
    if (!posterDialog.open) posterDialog.showModal();
  }
  function displayPosters() {
    collection = category === 'All posters' ? posters : posters.filter(([, , group]) => group === category);
    for (const choice of posterButtons.children)
      choice.setAttribute('aria-pressed', String(choice.dataset.group === category));
    for (const child of wall.children) observer.unobserve(child);
    wall.replaceChildren();
    const shown = showAll ? collection : collection.slice(0, 8);
    $('#grid-total').textContent =
      (shown.length < collection.length ? shown.length + ' of ' : '') +
      collection.length +
      (collection.length === 1 ? ' poster' : ' posters');
    shown.forEach(([id, label, group], i) => {
      const b = add(wall, 'button', 'poster');
      b.type = 'button';
      b.setAttribute('aria-label', 'View ' + label + ' poster');
      const frame = add(b, 'span', 'poster-frame');
      const pic = add(frame, 'img');
      pic.loading = 'lazy';
      pic.decoding = 'async';
      pic.src = posterPath(id);
      pic.alt = '';
      pic.width = 1080;
      pic.height = group === 'Numaish' ? 1440 : id === 'outdoor-branding' ? 1080 : 1350;
      const caption = add(b, 'span', 'poster-label', label);
      caption.insertAdjacentHTML('beforeend', symbol('expand'));
      add(b, 'small', 'poster-tag', group);
      b.onclick = () => poster(i);
      reveal(b);
    });
    expandPosters.parentElement.hidden = stageView || collection.length <= 8;
    expandPosters.setAttribute('aria-expanded', String(showAll));
    expandPosters.innerHTML = showAll
      ? 'Show fewer posters'
      : 'Show all ' + collection.length + ' posters' + symbol('plus');
  }
  function selectPosters(label) {
    position = 0;
    category = label;
    showAll = false;
    displayPosters();
    setLayout(stageView);
  }
  for (const label of ['All posters', ...new Set(posters.map((item) => item[2]))]) {
    const button = add(posterButtons, 'button', '', label);
    button.type = 'button';
    button.dataset.group = label;
    button.setAttribute('aria-controls', 'posters poster-carousel');
    button.onclick = () => selectPosters(label);
  }
  expandPosters.onclick = () => {
    showAll = !showAll;
    displayPosters();
    if (showAll) wall.children[8]?.focus({ preventScroll: true });
    else posterButtons.children[0].focus({ preventScroll: true });
    const target = showAll ? wall.children[8] : posterButtons;
    target.scrollIntoView({ block: 'start', behavior: paused ? 'instant' : 'smooth' });
  };
  document.addEventListener('portfolio:posters', (e) => {
    if ([...posterButtons.children].some((b) => b.dataset.group === e.detail)) selectPosters(e.detail);
  });
  displayPosters();
  setLayout(true);
  $('#poster-next').onclick = () => poster(activePoster + 1);
  $('#poster-prev').onclick = () => poster(activePoster - 1);
  posterDialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') poster(activePoster + 1);
    if (e.key === 'ArrowLeft') poster(activePoster - 1);
  });
  let swipeStart;
  posterDialog.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) swipeStart = e.touches[0].clientX;
      else swipeStart = null;
    },
    { passive: true },
  );
  posterDialog.addEventListener(
    'touchend',
    (e) => {
      if (swipeStart == null) return;
      const x = e.changedTouches[0].clientX - swipeStart;
      if (Math.abs(x) > 55) poster(activePoster + Math.sign(-x));
      swipeStart = null;
    },
    { passive: true },
  );
  for (const dialog of [posterDialog, $('#brief')]) {
    $$('[data-close]', dialog).forEach((b) => (b.onclick = () => dialog.close()));
    dialog.addEventListener('click', (e) => {
      const r = dialog.getBoundingClientRect();
      if (
        e.target === dialog &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        dialog.close();
    });
  }
  const albums = {
    udaan: [
      ['stories/architectural', 'Black balcony railings following a curved facade'],
      ['stories/metal-gate', 'Dark sliding gate with gold detailing'],
      ['stories/canopy', 'Red steel canopy over an outdoor space'],
      ['stories/decorative', 'White gates with circular cut-out panels'],
    ],
    clinic: [
      ['stories/herbs', 'Herbal ingredients and a mortar from the Unani studio'],
      ['stories/consultation', 'Sunlit consultation room with a wooden desk'],
      ['projects/asclepion', 'The wide photograph used on the clinic homepage'],
    ],
    resort: [
      ['stories/resort-lobby', 'Resort lobby with a timber roof and an open seating area'],
      ['projects/lonavala', 'Palm-lined pool and outdoor seating'],
      ['stories/room', 'Warm wood finishes and green cushions in a guest room'],
      ['stories/room-blue', 'Modern suite with a blue bench and mustard armchair'],
    ],
  };
  for (const block of $$('.story-gallery')) {
    const data = albums[block.dataset.photos];
    const frame = add(block, 'div', 'photo-frame'),
      main = add(frame, 'img'),
      bar = add(block, 'div', 'miniatures');
    main.loading = 'lazy';
    const change = (i) => {
      const [file, alt] = data[i];
      main.src = 'assets/' + file + '.webp';
      main.alt = alt;
      $$('button', bar).forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      if (!paused)
        main.animate(
          [
            { opacity: 0.72, transform: 'scale(1.04)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 370, easing: 'ease-out' },
        );
    };
    data.forEach(([file, alt], i) => {
      const b = add(bar, 'button');
      b.setAttribute('aria-label', alt);
      b.title = alt;
      const thumb = add(b, 'img');
      thumb.src = 'assets/' + file + '.webp';
      thumb.loading = 'lazy';
      thumb.alt = '';
      b.onclick = () => change(i);
    });
    change(0);
  }
  const briefForm = $('#contact'),
    briefView = $('#brief');
  for (const cta of $$('[data-service]')) {
    cta.addEventListener('click', () => {
      const target = $$('input[name=work]').find((box) => box.value === cta.dataset.service);
      if (target && !target.checked) {
        target.checked = true;
        target.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }
  briefForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(briefForm);
    for (const name of ['client', 'message']) {
      if (!String(f.get(name)).trim()) {
        const input = briefForm.elements.namedItem(name);
        input.value = '';
        input.reportValidity();
        return;
      }
    }
    const services = f.getAll('work').join(', ');
    const message = [
      'Hi Altaf, I’m ' + f.get('client').trim() + '.',
      services
        ? 'I’d like to discuss a project.\nServices — ' + services
        : 'I’d like to discuss a project.',
      f.get('message').trim(),
      window.workReferenceText(),
      f.get('timing').trim() ? 'Target date — ' + f.get('timing').trim() : '',
      f.get('budget').trim() ? 'Budget — ' + f.get('budget').trim() : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    $('#brief-content').textContent = message;
    newTab($('#brief-wa')).href = whatsapp(message);
    $('#brief-email').href =
      'mailto:' +
      email +
      '?subject=' +
      encodeURIComponent(services || 'Project enquiry') +
      '&body=' +
      encodeURIComponent(message);
    briefView.showModal();
  });
  $('#service-options').addEventListener('change', () => {
    const first = $('input[name=work]:checked');
    const input = briefForm.elements.namedItem('message');
    input.placeholder =
      first?.value === 'Graphic design'
        ? 'Which formats and sizes do you need?'
        : 'What should visitors be able to do? Include any reference links.';
  });
  for (const it of $$(
    '.service,.night-scene,.story-text>div,.split-story,.method-steps article,.questions details',
  ))
    reveal(it);
  const method = $('.workflow'),
    pile = $('.pile');
  const stages = $$('.method-steps article');
  let pending = false,
    seen = false;
  function progress() {
    pending = false;
    if (!seen) return;
    const rect = method.getBoundingClientRect();
    const t = Math.min(
      1,
      Math.max(0, (innerHeight * 0.4 - rect.top) / Math.max(1, rect.height - innerHeight * 0.24)),
    );
    pile.style.setProperty('--gap', paused ? '0.62' : String(1 - t * 0.93));
    pile.style.setProperty('--rise', paused ? '0' : String(1 - t));
    let current = stages.filter((a) => a.getBoundingClientRect().top <= innerHeight * 0.52).length - 1;
    stages.forEach((el, i) => el.classList.toggle('active', i === Math.max(0, current)));
  }
  const onScroll = () => {
    if (!pending && seen) {
      pending = true;
      requestAnimationFrame(progress);
    }
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    onScroll();
  }).observe(method);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  motion.addEventListener('click', onScroll);
  reduced.addEventListener('change', onScroll);
})();
