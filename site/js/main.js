{
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (hasGsap && !reduce) root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------------- sky palettes: one day from dawn to night ---------------- */
  const SKY = {
    dawn:    { top: '#f9dccb', mid: '#fde8dc', bot: '#fff5ec', sun: 'rgba(255,214,150,.75)', stars: 0 },
    morning: { top: '#cfe5f6', mid: '#e7f1fa', bot: '#fff7ee', sun: 'rgba(255,240,200,.65)', stars: 0 },
    day:     { top: '#afd6f4', mid: '#d9ecfa', bot: '#f8f3ea', sun: 'rgba(255,248,225,.7)',  stars: 0 },
    golden:  { top: '#ffd9a3', mid: '#ffe9cc', bot: '#fff3e1', sun: 'rgba(255,196,110,.8)',  stars: 0 },
    sunset:  { top: '#f5b593', mid: '#f9d1ba', bot: '#fde6d6', sun: 'rgba(255,170,120,.7)',  stars: 0 },
    dusk:    { top: '#262457', mid: '#4d3a7d', bot: '#8e5a86', sun: 'rgba(255,150,120,.32)', stars: .55 },
    night:   { top: '#060a24', mid: '#0d1338', bot: '#1a2050', sun: 'rgba(160,170,255,.14)', stars: 1 }
  };
  const header = $('.site-header');
  let currentSky = 'dawn';
  const setSky = (name, instant) => {
    const p = SKY[name]; if (!p) return;
    currentSky = name;
    header.classList.toggle('night', name === 'dusk' || name === 'night');
    const vars = { '--sky-top': p.top, '--sky-mid': p.mid, '--sky-bot': p.bot, '--sun': p.sun, '--stars': p.stars };
    if (hasGsap && !instant && !reduce) gsap.to(root, { ...vars, duration: 1.4, ease: 'power2.out', overwrite: true });
    else Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  };
  setSky('dawn', true);

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (hasGsap && !reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) { e.preventDefault(); return; }
    const t = $(id); if (!t) return;
    e.preventDefault();
    const dlg = a.closest('dialog'); if (dlg) dlg.close();
    if (lenis) lenis.scrollTo(t, { offset: id === '#top' ? 0 : -70, duration: 1.6 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (id !== '#top') { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });

  /* ---------------- header state ---------------- */
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const heroH = $('.hero').offsetHeight;
    header.classList.toggle('solid', y > heroH - 90);
    const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
    if (y > heroH && goingDown) header.classList.add('hide');
    else if (goingUp || y < heroH) header.classList.remove('hide');
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('hide'));
  onScroll();

  /* ---------------- media toggles (WCAG 2.2.2: pause moving content) ---------------- */
  const bindToggle = (btn, video) => {
    btn.addEventListener('click', () => {
      const paused = btn.getAttribute('aria-pressed') === 'true';
      if (paused) { video.play().catch(() => {}); btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Pause video'); video.dataset.user = ''; }
      else { video.pause(); btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Play video'); video.dataset.user = 'paused'; }
    });
  };
  const heroVideo = $('.hero-video'), lfVideo = $('.lf-video');
  bindToggle($('.hero-toggle'), heroVideo);
  bindToggle($('.lf-toggle'), lfVideo);
  if (reduce) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); $('.hero-toggle').setAttribute('aria-pressed', 'true'); }
  // play videos only while visible
  const vio = new IntersectionObserver(entries => entries.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && !reduce && v.dataset.user !== 'paused') v.play().catch(() => {});
    else if (!en.isIntersecting) v.pause();
  }), { threshold: 0.15 });
  [heroVideo, lfVideo].forEach(v => vio.observe(v));

  /* ---------------- statement word split ---------------- */
  const statement = $('[data-split]');
  if (statement && hasGsap && !reduce) {
    const words = statement.textContent.trim().split(/\s+/);
    statement.setAttribute('aria-label', statement.textContent.trim());
    statement.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`).join(' ');
  }

  /* ---------------- GSAP choreography ---------------- */
  if (hasGsap && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    // sky changes per section
    $$('[data-sky]').forEach(sec => {
      ScrollTrigger.create({
        trigger: sec, start: sec.classList.contains('is-night') ? 'top 80%' : 'top 55%', end: 'bottom 55%',
        onEnter: () => setSky(sec.dataset.sky), onEnterBack: () => setSky(sec.dataset.sky)
      });
    });

    // hero intro
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    intro.from('.hero-video', { scale: 1.25, duration: 2.6, ease: 'power3.out' }, 0)
      .to('.hero-title .line>span', { y: 0, duration: 1.6, stagger: 0.12 }, 0.25)
      .to('.hero .reveal-up', { opacity: 1, y: 0, duration: 1.4, stagger: 0.12 }, 0.6)
      .from('.site-header', { y: -30, opacity: 0, duration: 1.2 }, 0.5);

    // hero scroll: fly up into the light
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero-video', { scale: 1.18, yPercent: 8, ease: 'none' }, 0)
      .to('.hero-content', { yPercent: -28, opacity: 0, ease: 'none' }, 0)
      .to('.verse-card', { y: -120, opacity: 0, ease: 'none' }, 0)
      .to('.hero-bloom', { opacity: 0.9, ease: 'power1.in' }, 0)
      .to('.mist-hero', { yPercent: -35, ease: 'none' }, 0);

    // statement words light up as you read
    gsap.fromTo('.statement .w', { color: 'rgba(27,33,80,.16)' }, {
      color: '#1b2150', stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: '.statement', start: 'top 78%', end: 'bottom 45%', scrub: true }
    });

    // counters
    ScrollTrigger.create({
      trigger: '.stats', start: 'top 92%', once: true,
      onEnter: () => $$('[data-count]').forEach((el, i) => {
        const end = +el.dataset.count, obj = { v: 0 };
        gsap.to(obj, { v: end, duration: 2.2, delay: i * 0.06, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(obj.v); } });
      })
    });

    // generic reveals
    ScrollTrigger.batch('.reveal-up:not(.hero .reveal-up)', {
      start: 'top 88%', once: true,
      onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out' })
    });
    const pop = '.stats li, .chip, .finder-result, .theme-card';
    gsap.set(pop, { opacity: 0, y: 40 });
    ScrollTrigger.batch(pop, {
      start: 'top 92%', once: true,
      onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.06, ease: 'expo.out', overwrite: true })
    });
    gsap.utils.toArray('.h2').forEach(h => gsap.from(h, {
      opacity: 0, y: 40, filter: 'blur(8px)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 88%' }
    }));

    // theme cards drift gently
    gsap.utils.toArray('.theme-card img').forEach(img => gsap.fromTo(img, { xPercent: -4 }, {
      xPercent: 4, ease: 'none', scrollTrigger: { trigger: '.themes', start: 'top bottom', end: 'bottom top', scrub: true }
    }));

    // light film: the frame opens to full screen, then the words arrive
    gsap.timeline({ scrollTrigger: { trigger: '.light-film', start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
      .to('.lf-frame', { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 }, 0)
      .to('.lf-video', { scale: 1, ease: 'power2.out', duration: 1 }, 0)
      .to('.lf-text', { opacity: 1, duration: 0.01 }, 0.7)
      .from('.lf-line', { opacity: 0, y: 40, filter: 'blur(10px)', stagger: 0.12, duration: 0.5, ease: 'power2.out' }, 0.7)
      .to({}, { duration: 0.6 });

    // parallax on post images and testimony cards
    gsap.utils.toArray('.post-img img, .test-card img').forEach(img => gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
      yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('a'), start: 'top bottom', end: 'bottom top', scrub: true }
    }));

    window.addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    // still follow the day without animation
    const so = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setSky(e.target.dataset.sky, true)), { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-sky]').forEach(s => so.observe(s));
  }

  /* ---------------- need finder ---------------- */
  const NEEDS = {
    anxious:   { theme: 'Anxiety and worry', img: 't-anxiety', verse: 'Be anxious for nothing, but in everything by prayer and supplication, with thanksgiving, let your requests be made known to God.', ref: 'Philippians 4:6', extra: 'Listen: Do not worry songs', href: '#watch' },
    tempted:   { theme: 'Temptation and sin', img: 't-temptation', verse: 'God is faithful, who will not allow you to be tempted beyond what you are able, but with the temptation will also make the way of escape.', ref: '1 Corinthians 10:13', extra: 'Watch: Temptation and sin, how can you tell the difference?', href: '#watch' },
    worth:     { theme: 'Self-image', img: 't-self', verse: 'I will praise You, for I am fearfully and wonderfully made; marvelous are Your works.', ref: 'Psalm 139:14', extra: 'Read testimonies: Christianity in practice', href: '#testimonies' },
    searching: { theme: 'Relationship with Jesus', img: 't-jesus', verse: 'Come to Me, all you who labor and are heavy laden, and I will give you rest.', ref: 'Matthew 11:28', extra: 'Read: A Master in helping!', href: '#featured' },
    disciple:  { theme: 'Disciple life', img: 't-disciple', verse: 'If anyone desires to come after Me, let him deny himself, and take up his cross daily, and follow Me.', ref: 'Luke 9:23', extra: 'Read: What does it cost to be a disciple of Jesus?', href: '#featured' },
    prayer:    { theme: 'Prayer', img: 't-prayer', verse: 'Call to Me, and I will answer you, and show you great and mighty things, which you do not know.', ref: 'Jeremiah 33:3', extra: 'Watch: The Holy Spirit, our Helper', href: '#watch' }
  };
  const fr = $('.finder-result');
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    const n = NEEDS[chip.dataset.need]; if (!n) return;
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    const img = $('#fr-img');
    img.style.opacity = '0';
    setTimeout(() => { img.src = `assets/img/${n.img}.webp`; img.onload = () => { img.style.opacity = '1'; }; }, 220);
    $('#fr-theme').textContent = 'Theme: ' + n.theme;
    $('#fr-verse').textContent = `"${n.verse}"`;
    $('#fr-ref').textContent = n.ref;
    $('#fr-link').textContent = 'Open the theme';
    const ex = $('#fr-extra'); ex.textContent = n.extra + ' '; ex.insertAdjacentHTML('beforeend', arrow); ex.setAttribute('href', n.href);
    fr.classList.remove('swap'); void fr.offsetWidth; fr.classList.add('swap');
  }));

  /* ---------------- theme rail ---------------- */
  const rail = $('#themes-rail');
  const step = () => (rail.querySelector('.theme-card')?.offsetWidth || 300) + 20;
  $$('[data-rail]').forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: step() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' })));
  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); rail.scrollBy({ left: step(), behavior: 'smooth' }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); rail.scrollBy({ left: -step(), behavior: 'smooth' }); }
  });
  // drag to scroll on desktop
  let drag = null;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    drag = { x: e.clientX, left: rail.scrollLeft, moved: false };
    rail.style.scrollSnapType = 'none';
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    rail.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    rail.style.scrollSnapType = '';
    if (moved) rail.addEventListener('click', ev => ev.preventDefault(), { once: true, capture: true });
  });
  rail.addEventListener('dragstart', e => e.preventDefault());

  /* ---------------- tabs ---------------- */
  const tabs = $$('[role=tab]');
  const selectTab = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); tabs[j].focus(); selectTab(tabs[j]); }
    });
  });

  /* ---------------- search ---------------- */
  const INDEX = [
    ['Self-image', 'Theme', '#themes'], ['For young people', 'Theme', '#themes'], ['Anxiety and worry', 'Theme', '#themes'],
    ['Prayer', 'Theme', '#themes'], ['Temptation and sin', 'Theme', '#themes'], ['Disciple life', 'Theme', '#themes'],
    ['The cross', 'Theme', '#themes'], ['Relationship with Jesus', 'Theme', '#themes'],
    ['The power of the cross', 'Post', '#featured'], ['The obedience to the faith', 'Post', '#featured'],
    ['A Master in helping!', 'Post', '#featured'], ['What does it cost to be a disciple of Jesus?', 'Post', '#featured'],
    ['Bible words explained: Take up your cross', 'Video', '#watch'], ['Bible words explained: Overcome sin', 'Video', '#watch'],
    ['The Holy Spirit: Our Helper', 'Video', '#watch'], ['Hear the trumpet, my brother', 'Music', '#watch'],
    ['Victory over sin', 'Testimonies', '#testimonies'], ['Tough situations', 'Testimonies', '#testimonies'],
    ['Being a parent', 'Testimonies', '#testimonies'], ['Wallpapers', 'Download', '#wallpapers']
  ];
  const sDlg = $('#search'), sInput = $('#search-input'), sList = $('#search-results'), sHint = $('.search-hint');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const renderSearch = q => {
    const query = q.trim().toLowerCase();
    const hits = query ? INDEX.filter(([t, k]) => (t + ' ' + k).toLowerCase().includes(query)) : INDEX.filter(r => r[1] === 'Theme').slice(0, 6);
    sHint.textContent = query ? `${hits.length} result${hits.length === 1 ? '' : 's'}` : 'Popular themes';
    sList.innerHTML = hits.length
      ? hits.map(([t, k, h]) => `<li><a href="${h}"><span>${esc(t)}</span><em>${esc(k)}</em></a></li>`).join('')
      : '<li class="search-empty">Nothing found yet. Try "prayer", "cross" or "worry".</li>';
  };
  const openSearch = () => { renderSearch(''); sInput.value = ''; sDlg.showModal(); sInput.focus(); };
  $('.search-open').addEventListener('click', openSearch);
  sInput.addEventListener('input', () => renderSearch(sInput.value));
  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); sDlg.open ? sDlg.close() : openSearch(); }
  });
  sDlg.addEventListener('click', e => { if (e.target === sDlg) sDlg.close(); });

  /* ---------------- menu ---------------- */
  const mDlg = $('#menu');
  $('.menu-open').addEventListener('click', () => mDlg.showModal());

  /* ---------------- subscribe (prototype) ---------------- */
  $('.sub-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#sub-email'), msg = $('.sub-msg');
    if (!input.value || !input.checkValidity()) { msg.textContent = 'Please enter a valid email address.'; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    input.removeAttribute('aria-invalid');
    msg.textContent = 'Thank you. This prototype does not send emails yet.';
    input.value = '';
  });

  /* ---------------- floating light motes + cursor glow ---------------- */
  if (!reduce) {
    const cv = $('.motes'), ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, motes = [], mouse = { x: -999, y: -999 }, running = true;
    const sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
    const sc = sprite.getContext('2d'), g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(0.25, 'rgba(255,220,150,.75)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    sc.fillStyle = g; sc.fillRect(0, 0, 64, 64);
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, W / 22));
      motes = Array.from({ length: n }, () => ({ x: rnd() * W, y: rnd() * H, r: 4 + rnd() * 14, v: 0.15 + rnd() * 0.45, p: rnd() * 6.28, a: 0.25 + rnd() * 0.55, vx: 0, vy: 0 }));
    };
    const ro = new ResizeObserver(resize); ro.observe(cv);
    window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(tick); });
    let t = 0;
    function tick() {
      if (!running) return;
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      const night = currentSky === 'dusk' || currentSky === 'night';
      for (const m of motes) {
        m.y -= m.v; m.x += Math.sin(t * 0.8 + m.p) * 0.3;
        const dx = mouse.x - m.x, dy = mouse.y - m.y, d2 = dx * dx + dy * dy;
        if (d2 < 32000) { m.vx += dx * 0.00012; m.vy += dy * 0.00012; }
        m.vx *= 0.96; m.vy *= 0.96; m.x += m.vx * 16; m.y += m.vy * 16;
        if (m.y < -30) { m.y = H + 30; m.x = rnd() * W; }
        if (m.x < -30) m.x = W + 30; if (m.x > W + 30) m.x = -30;
        ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(t * 1.6 + m.p)) * (night ? 1 : 0.75);
        ctx.drawImage(sprite, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    const cl = $('.cursor-light');
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
      window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cl.classList.add('on'); }, { passive: true });
      document.addEventListener('pointerleave', () => cl.classList.remove('on'));
      const follow = () => { cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12; cl.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(follow); };
      follow();
    }
  }
}
