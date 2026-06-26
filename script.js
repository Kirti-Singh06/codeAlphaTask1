 const IMAGES = [
    { id:1,  cat:'architecture', title:'Concrete Horizon',    desc:'Bold brutalist structure emerging from morning haze, framing the urban skyline with austere geometry.', w:800, h:1100, seed:10 },
    { id:2,  cat:'nature',       title:'Forest After Rain',   desc:'Mist woven between ancient beeches, soft light filtering through the canopy onto a mossy floor.', w:800, h:600,  seed:20 },
    { id:3,  cat:'urban',        title:'Midnight Pulse',      desc:'Long exposure captures the electric rhythm of a city intersection in perpetual motion.', w:800, h:800,  seed:30 },
    { id:4,  cat:'portrait',     title:'Golden Hour',         desc:'Warm afternoon light raking across a face turned upward, caught in a moment of quiet reverie.', w:800, h:1000, seed:40 },
    { id:5,  cat:'abstract',     title:'Chromatic Drift',     desc:'Layered pigment poured on glass, frozen mid-motion as colour bleeds into luminous form.', w:800, h:900,  seed:50 },
    { id:6,  cat:'minimal',      title:'Still Surface',       desc:'A lone ceramic cup on weathered white linen — the poetry of ordinary mornings.', w:800, h:600,  seed:60 },
    { id:7,  cat:'architecture', title:'Glass & Steel',       desc:'A contemporary tower reflected in the rain-slick plaza, doubling its own ordered complexity.', w:800, h:1050, seed:70 },
    { id:8,  cat:'nature',       title:'Volcanic Shore',      desc:'Black lava rock meeting a turquoise sea under a dramatic cloud formation at dusk.', w:800, h:700,  seed:80 },
    { id:9,  cat:'urban',        title:'Underpass Echo',      desc:'Graffiti-layered concrete columns carrying the weight of a city overhead in muffled silence.', w:800, h:850,  seed:90 },
    { id:10, cat:'portrait',     title:'Submerged',           desc:'A figure suspended just below still water, gaze upward, hair fanning like dark kelp.', w:800, h:950,  seed:100 },
    { id:11, cat:'abstract',     title:'Interference',        desc:'Two wave sources colliding in a shallow basin — physics made visible and unexpectedly beautiful.', w:800, h:750,  seed:110 },
    { id:12, cat:'minimal',      title:'Threshold',           desc:'A single open door at the end of a long white corridor. Narrative compressed to geometry.', w:800, h:800,  seed:120 },
    { id:13, cat:'architecture', title:'Stairwell Light',     desc:'A spiral staircase photographed from below, light pouring down each turn in luminous coils.', w:800, h:1100, seed:130 },
    { id:14, cat:'nature',       title:'High Alpine',         desc:'Cirque glaciers carved into granite under hard blue sky — the slow grammar of ice.', w:800, h:600,  seed:140 },
    { id:15, cat:'urban',        title:'Corner Store',        desc:'A weathered shopfront at 4 am, neon warming wet pavement in amber and magenta.', w:800, h:900,  seed:150 },
    { id:16, cat:'portrait',     title:'Silhouette Study',    desc:'Backlit profile against a bright window — form reduced to essential line and shadow.', w:800, h:1000, seed:160 },
    { id:17, cat:'abstract',     title:'Ferrofluid',          desc:'Magnetic fluid spiking into sharp organic towers under an invisible field, dark as obsidian.', w:800, h:850,  seed:170 },
    { id:18, cat:'minimal',      title:'Wabi',                desc:'A cracked ceramic tea bowl, its fractures repaired with gold — imperfection as philosophy.', w:800, h:700,  seed:180 },
    { id:19, cat:'architecture', title:'Vaulted Memory',      desc:'The ribbed vault of a 12th century chapel rendered in long exposure candlelight.', w:800, h:1050, seed:190 },
    { id:20, cat:'nature',       title:'Tide Pool',           desc:'A micro-ecosystem of anemones, sea stars and bladderwrack exposed by the retreating tide.', w:800, h:650,  seed:200 },
    { id:21, cat:'urban',        title:'Steam & Signal',      desc:'Geyser steam from a manhole cover rising past traffic lights: red, amber, green.', w:800, h:800,  seed:210 },
    { id:22, cat:'portrait',     title:'Dust & Light',        desc:'Fine mineral dust caught by a shaft of sunlight turns the air into a luminous medium.', w:800, h:900,  seed:220 },
    { id:23, cat:'abstract',     title:'Refraction',          desc:'Crystal prism deconstructing white light into a spectrum that burns across a white wall.', w:800, h:700,  seed:230 },
    { id:24, cat:'minimal',      title:'Last Hour',           desc:'Long shadows of bare winter branches on fresh snow — the last photograph before dark.', w:800, h:800,  seed:240 },
  ];

  const catPalette = {
    architecture: '4a4e69', nature: '2d6a4f', urban: '8d4925',
    portrait: '6d4c7d', abstract: '1d3461', minimal: '4a4a4a'
  };

  function imgUrl(item, small=false) {
    const sz = small ? '200/200' : `${item.w}/${item.h}`;
    return `https://picsum.photos/seed/${item.seed}/${sz}`;
  }

  let currentIndex = 0;
  let visibleItems = [...IMAGES];

  const grid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbCat = document.getElementById('lb-category');
  const lbDesc = document.getElementById('lb-desc');
  const lbCounter = document.getElementById('lb-counter');
  const lbThumbs = document.getElementById('lb-thumbnails');
  const countEl = document.getElementById('gallery-count');
  const emptyEl = document.getElementById('empty-state');

  function buildGallery(items) {
    grid.innerHTML = '';
    lbThumbs.innerHTML = '';
    visibleItems = items;

    if (items.length === 0) {
      emptyEl.classList.add('visible');
      countEl.textContent = 'No works found';
      return;
    }

    emptyEl.classList.remove('visible');
    countEl.textContent = `Showing ${items.length} ${items.length === 1 ? 'work' : 'works'}`;

    items.forEach((item, idx) => {
      // Grid item
      const el = document.createElement('div');
      el.className = 'gallery-item';
      el.dataset.index = idx;
      el.innerHTML = `
        <img src="${imgUrl(item)}" alt="${item.title}" loading="lazy">
        <div class="item-overlay">
          <div class="item-title">${item.title}</div>
          <div class="item-meta">${item.cat}</div>
        </div>
        <div class="item-actions">
          <button class="action-btn" title="View fullscreen" aria-label="View ${item.title}">⤢</button>
          <button class="action-btn fav-btn" title="Favourite" aria-label="Favourite ${item.title}">♡</button>
        </div>`;

      el.querySelector('.action-btn:first-child').addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox(idx);
      });

      el.querySelector('.fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        const btn = e.currentTarget;
        btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
        btn.style.color = btn.textContent === '♥' ? 'var(--accent)' : '';
      });

      el.addEventListener('click', () => openLightbox(idx));
      grid.appendChild(el);

      // Thumbnail
      const thumb = document.createElement('img');
      thumb.className = 'lb-thumb';
      thumb.src = imgUrl(item, true);
      thumb.alt = item.title;
      thumb.dataset.index = idx;
      thumb.addEventListener('click', () => navigateLightbox(idx));
      lbThumbs.appendChild(thumb);
    });
  }

  function openLightbox(idx) {
    currentIndex = idx;
    updateLightboxContent();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbImg.style.transform = 'scale(0.92)';
    requestAnimationFrame(() => { lbImg.style.transform = ''; });
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function navigateLightbox(idx) {
    currentIndex = idx;
    lbImg.style.opacity = '0';
    lbImg.style.transform = 'scale(0.96)';
    setTimeout(() => {
      updateLightboxContent();
      lbImg.style.opacity = '1';
      lbImg.style.transform = 'scale(1)';
    }, 180);
  }

  function updateLightboxContent() {
    const item = visibleItems[currentIndex];
    if (!item) return;
    lbImg.src = imgUrl(item);
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lbCat.textContent = item.cat;
    lbDesc.textContent = item.desc;
    lbCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;

    document.querySelectorAll('.lb-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === currentIndex);
    });

    const activeThumb = lbThumbs.children[currentIndex];
    if (activeThumb) activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  lbImg.style.transition = 'opacity 0.18s ease, transform 0.18s ease';

  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-backdrop').addEventListener('click', closeLightbox);
  document.getElementById('lb-prev').addEventListener('click', () => {
    navigateLightbox((currentIndex - 1 + visibleItems.length) % visibleItems.length);
  });
  document.getElementById('lb-next').addEventListener('click', () => {
    navigateLightbox((currentIndex + 1) % visibleItems.length);
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox((currentIndex - 1 + visibleItems.length) % visibleItems.length);
    if (e.key === 'ArrowRight') navigateLightbox((currentIndex + 1) % visibleItems.length);
  });

  // Touch/swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      navigateLightbox(dx < 0
        ? (currentIndex + 1) % visibleItems.length
        : (currentIndex - 1 + visibleItems.length) % visibleItems.length);
    }
  });

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      const filtered = f === 'all' ? IMAGES : IMAGES.filter(i => i.cat === f);
      buildGallery(filtered);
    });
  });

  buildGallery(IMAGES);