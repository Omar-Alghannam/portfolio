(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG = 'http://www.w3.org/2000/svg';

  /* ---------- Nav: scrolled state + mobile menu ---------- */
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = (open) => {
    links.classList.toggle('is-open', open);
    nav.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Media panels: tabs ---------- */
  document.querySelectorAll('[data-media]').forEach((media) => {
    const panes = [...media.querySelectorAll('.media-pane')];
    const stage = document.createElement('div');
    stage.className = 'media-stage';
    panes[0].before(stage);
    panes.forEach((p) => stage.appendChild(p));

    // stagger index for flow nodes
    media.querySelectorAll('.flow').forEach((flow) => {
      [...flow.querySelectorAll(':scope > li, .flow-loop > ol > li')].forEach((li, i) => li.style.setProperty('--i', i));
    });

    const tabs = [...media.querySelectorAll('[data-tab]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        panes.forEach((p) => p.classList.toggle('is-active', p.dataset.pane === tab.dataset.tab));
      });
    });
  });

  /* ---------- Galleries ---------- */
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.innerHTML = '<img alt="" /><button type="button" aria-label="Close">×</button>';
  document.body.appendChild(lightbox);
  const lbImg = lightbox.querySelector('img');
  const closeLb = () => lightbox.classList.remove('is-open');
  lightbox.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  const arrow = (d) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d}"/></svg>`;

  document.querySelectorAll('[data-gallery]').forEach((gal) => {
    const imgs = [...gal.querySelectorAll('img')];
    const frame = document.createElement('div');
    frame.className = 'gallery-frame';
    imgs.forEach((img) => frame.appendChild(img));
    gal.appendChild(frame);

    const ctrl = document.createElement('div');
    ctrl.className = 'gallery-ctrl';
    ctrl.innerHTML = `<span class="gallery-cap"></span>${imgs.length > 1 ? `<span class="gallery-nav"><span class="gallery-count"></span><button type="button" data-dir="-1" aria-label="Previous image">${arrow('M15 18l-6-6 6-6')}</button><button type="button" data-dir="1" aria-label="Next image">${arrow('M9 18l6-6-6-6')}</button></span>` : ''}`;
    gal.appendChild(ctrl);

    const cap = ctrl.querySelector('.gallery-cap');
    const count = ctrl.querySelector('.gallery-count');
    let idx = 0;
    const show = (i) => {
      idx = (i + imgs.length) % imgs.length;
      imgs.forEach((im, k) => im.classList.toggle('is-active', k === idx));
      cap.textContent = imgs[idx].alt;
      if (count) count.textContent = `${idx + 1} / ${imgs.length}`;
    };
    ctrl.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => show(idx + Number(b.dataset.dir))));
    frame.addEventListener('click', () => {
      lbImg.src = imgs[idx].currentSrc || imgs[idx].src;
      lbImg.alt = imgs[idx].alt;
      lightbox.classList.add('is-open');
    });
    show(0);
  });

  /* ---------- Hero graph ---------- */
  const svg = document.getElementById('hero-graph');
  if (svg) {
    const cols = [
      { x: 64, label: 'sources', nodes: [['docs', 96], ['crm', 160], ['records', 224], ['logs', 288]] },
      { x: 196, label: 'pipelines', nodes: [['embed', 112], ['etl', 192], ['features', 272]] },
      { x: 328, label: 'models', nodes: [['retriever', 112], ['llm', 192], ['xgboost', 272]] },
      { x: 456, label: 'serving', nodes: [['agent', 128], ['api', 200], ['dashboard', 272]] },
    ];
    const pos = {};
    cols.forEach((c) => c.nodes.forEach(([n, y]) => { pos[n] = [c.x, y]; }));

    const edges = [
      ['docs', 'embed'], ['docs', 'etl'], ['crm', 'features'], ['records', 'etl'], ['records', 'features'], ['logs', 'etl'],
      ['embed', 'retriever'], ['embed', 'llm'], ['etl', 'retriever'], ['etl', 'xgboost'], ['features', 'xgboost'],
      ['retriever', 'agent'], ['llm', 'agent'], ['llm', 'api'], ['xgboost', 'api'], ['xgboost', 'dashboard'],
    ];
    const hotRoute = ['docs', 'embed', 'retriever', 'agent'];
    const coolRoute = ['records', 'features', 'xgboost', 'dashboard'];
    const hotSet = new Set(hotRoute.slice(1).map((n, i) => `${hotRoute[i]}>${n}`).concat(['llm>agent']));
    const hotNodes = new Set([...hotRoute, 'llm']);

    const seg = (a, b) => {
      const [x1, y1] = pos[a]; const [x2, y2] = pos[b]; const mx = (x1 + x2) / 2;
      return `C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
    };
    const routePath = (r) => `M ${pos[r[0]][0]} ${pos[r[0]][1]} ` + r.slice(1).map((n, i) => seg(r[i], n)).join(' ');
    const el = (tag, attrs, parent = svg) => {
      const e = document.createElementNS(SVG, tag);
      Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
      parent.appendChild(e);
      return e;
    };

    const defs = el('defs', {});
    const grad = el('linearGradient', { id: 'edgeGrad', x1: '0', x2: '1', y1: '0', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#7b8cff', 'stop-opacity': '0.25' }, grad);
    el('stop', { offset: '1', 'stop-color': '#a68bff', 'stop-opacity': '0.9' }, grad);

    cols.forEach((c) => {
      const t = el('text', { x: c.x, y: 44, 'text-anchor': 'middle', class: 'col-label' });
      t.textContent = c.label;
    });
    el('line', { x1: 24, x2: 496, y1: 60, y2: 60, stroke: 'rgba(255,255,255,0.06)' });

    edges.forEach(([a, b]) => {
      const hot = hotSet.has(`${a}>${b}`);
      el('path', { d: `M ${pos[a][0]} ${pos[a][1]} ${seg(a, b)}`, class: hot ? 'edge hot' : 'edge' });
    });

    Object.entries(pos).forEach(([n, [x, y]]) => {
      const hot = hotNodes.has(n);
      el('circle', { cx: x, cy: y, r: hot ? 6 : 5, class: hot ? 'node hot' : 'node' });
      if (hot) el('circle', { cx: x, cy: y, r: 2.2, class: 'node-core' });
      const t = el('text', { x, y: y + 22, 'text-anchor': 'middle', class: 'node-label' });
      t.textContent = n;
    });


    if (!reduceMotion) {
      [[hotRoute, 4.8, 0, 3.2], [coolRoute, 6, 2.2, 2.4]].forEach(([route, dur, begin, r]) => {
        const id = `route-${route[0]}`;
        el('path', { id, d: routePath(route), fill: 'none', stroke: 'none' });
        const dot = el('circle', { r, class: 'pulse', opacity: '0' });
        const motion = el('animateMotion', { dur: `${dur}s`, begin: `${begin}s`, repeatCount: 'indefinite', rotate: 'auto' }, dot);
        el('mpath', { href: `#${id}` }, motion);
        el('animate', { attributeName: 'opacity', values: '0;1;1;0', keyTimes: '0;0.1;0.85;1', dur: `${dur}s`, begin: `${begin}s`, repeatCount: 'indefinite' }, dot);
      });
    }
  }
})();
