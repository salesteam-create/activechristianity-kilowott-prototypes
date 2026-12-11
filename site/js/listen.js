/* Listen: mood chips, playlist cards, the Living the Gospel podcast, wallpaper of the day,
   and a mini player that keeps playing while you move around the page.
   Audio streams from the ActiveChristianity media server. Where a page cannot reach it
   (the claude.ai preview blocks other hosts), a few bundled preview tracks play instead. */
{
  const LISTS = window.AC_LISTEN || [], WALLS = window.AC_WALLS || [];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const byKey = k => LISTS.find(l => l.k === k);
  const art = a => a ? `assets/listen/${a}.webp` : 'assets/img/v-glow.webp';
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const hrs = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr ${m % 60} min`; };
  const total = l => l.tracks.reduce((t, x) => t + (x.d || 0), 0);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('ac-listen-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ac-listen-' + k, JSON.stringify(v)); } catch (e) {} } };
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICON = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    prev: '<path d="M7 6v12M18 6l-8 6 8 6z" fill="currentColor"/>',
    next: '<path d="M17 6v12M6 6l8 6-8 6z" fill="currentColor"/>',
    list: '<path d="M4 7h12M4 12h12M4 17h8M18 14v6l4-3z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const svg = d => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; return t.content.firstChild; };

  // tracks bundled with the preview (used only when the media server is unreachable)
  const BUNDLED = new Set(window.AC_LISTEN_LOCAL || []);
  let remoteOk = null; // null unknown, true works, false blocked

  /* ---------------- player ---------------- */
  const audio = new Audio(); audio.preload = 'none';
  const P = { list: null, i: 0, open: false };
  const bar = $('#player');
  const pArt = $('#pl-art'), pT = $('#pl-t'), pS = $('#pl-s'), pPlay = $('#pl-play'), pPrev = $('#pl-prev'), pNext = $('#pl-next'), pSeek = $('#pl-seek'), pCur = $('#pl-cur'), pDur = $('#pl-dur'), pQueue = $('#pl-queue'), pQ = $('#pl-q'), pMsg = $('#pl-msg');
  pPlay.append(svg(ICON.play)); pPrev.append(svg(ICON.prev)); pNext.append(svg(ICON.next)); $('#pl-qbtn').append(svg(ICON.list)); $('#pl-close').append(svg(ICON.close));

  const cur = () => P.list && P.list.tracks[P.i];
  const playable = t => !t.na && (remoteOk !== false || BUNDLED.has(t.id));
  const localSrc = t => `assets/audio/${t.id}.mp3`;
  const setPlayIcon = () => { pPlay.textContent = ''; pPlay.append(svg(audio.paused ? ICON.play : ICON.pause)); pPlay.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause'); bar.classList.toggle('playing', !audio.paused); syncCards(); };
  const render = () => {
    const t = cur(); if (!t) return;
    pArt.src = art(t.a); pT.textContent = t.t; pS.textContent = P.list.title + (P.list.kind === 'Podcast' ? ' · Podcast' : '');
    pDur.textContent = mmss(t.d); pSeek.max = String(t.d || 100);
    pQ.textContent = '';
    P.list.tracks.forEach((x, j) => {
      const li = el('li'); const b = el('button', 'q-item' + (j === P.i ? ' on' : '') + (playable(x) ? '' : ' off')); b.type = 'button';
      const im = el('img'); im.src = art(x.a); im.alt = ''; im.loading = 'lazy';
      const tx = el('span', 'q-t', x.t); const d = el('span', 'q-d', mmss(x.d));
      b.append(im, tx, d); b.disabled = !playable(x);
      b.addEventListener('click', () => { P.i = j; start(); });
      li.append(b); pQ.append(li);
    });
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: t.t, artist: 'ActiveChristianity', album: P.list.title, artwork: [{ src: new URL(art(t.a), location.href).href, sizes: '240x240', type: 'image/webp' }] }); } catch (e) {}
    }
  };
  const showBar = () => { if (!P.open) { P.open = true; bar.hidden = false; requestAnimationFrame(() => bar.classList.add('in')); document.body.classList.add('has-player'); } };
  const start = async (at = 0) => {
    const t = cur(); if (!t) return;
    window.ACX?.Voice?.stop?.();
    pMsg.textContent = '';
    if (!playable(t)) { const j = P.list.tracks.findIndex(playable); if (j < 0) { pMsg.textContent = 'This plays on the live site. The preview includes a few sample tracks.'; showBar(); render(); return; } P.i = j; }
    const tt = cur();
    audio.src = remoteOk === false ? localSrc(tt) : tt.s;
    audio.currentTime = 0; P.resume = at;
    render(); showBar();
    try { await audio.play(); } catch (e) { if (e && e.name === 'NotAllowedError') setPlayIcon(); }
  };
  audio.addEventListener('loadedmetadata', () => { if (P.resume) { try { audio.currentTime = P.resume; } catch (e) {} P.resume = 0; } if (isFinite(audio.duration)) { pSeek.max = String(audio.duration); pDur.textContent = mmss(audio.duration); } });
  audio.addEventListener('playing', () => { if (!audio.src.includes('assets/audio/')) remoteOk = true; });
  audio.addEventListener('error', () => {
    const t = cur(); if (!t) return;
    if (!audio.src.includes('assets/audio/')) {
      // the media server is out of reach here: switch to the bundled preview tracks
      remoteOk = false; renderAll();
      if (BUNDLED.has(t.id)) { audio.src = localSrc(t); audio.play().catch(() => {}); render(); return; }
      start(); return;
    }
    pMsg.textContent = 'This track could not be played right now.';
  });
  audio.addEventListener('play', setPlayIcon); audio.addEventListener('pause', setPlayIcon);
  let lastSave = 0;
  audio.addEventListener('timeupdate', () => {
    if (!pSeek.matches(':active')) pSeek.value = String(audio.currentTime);
    pCur.textContent = mmss(audio.currentTime);
    bar.style.setProperty('--p', ((audio.currentTime / (audio.duration || cur()?.d || 1)) * 100).toFixed(2) + '%');
    const t = cur();
    if (t && P.list.kind === 'Podcast' && Date.now() - lastSave > 4000) { lastSave = Date.now(); store.set('resume', { k: P.list.k, id: t.id, at: Math.floor(audio.currentTime) }); }
  });
  audio.addEventListener('ended', () => {
    if (P.list.kind === 'Podcast') store.set('resume', null);
    const n = P.list.tracks.findIndex((x, j) => j > P.i && playable(x));
    if (n > -1) { P.i = n; start(); } else setPlayIcon();
  });
  pSeek.addEventListener('input', () => { try { audio.currentTime = Number(pSeek.value); } catch (e) {} });
  pPlay.addEventListener('click', () => { if (!audio.src) return start(); audio.paused ? audio.play().catch(() => {}) : audio.pause(); });
  const step = d => { if (!P.list) return; if (d < 0 && audio.currentTime > 4) { audio.currentTime = 0; return; } let j = P.i; do { j += d; } while (j >= 0 && j < P.list.tracks.length && !playable(P.list.tracks[j])); if (j >= 0 && j < P.list.tracks.length) { P.i = j; start(); } };
  pPrev.addEventListener('click', () => step(-1)); pNext.addEventListener('click', () => step(1));
  $('#pl-qbtn').addEventListener('click', () => { const o = pQueue.hidden; pQueue.hidden = !o; $('#pl-qbtn').setAttribute('aria-expanded', String(o)); if (o) pQ.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); });
  $('#pl-close').addEventListener('click', () => { audio.pause(); bar.classList.remove('in'); document.body.classList.remove('has-player'); P.open = false; setTimeout(() => { if (!P.open) bar.hidden = true; }, 350); pQueue.hidden = true; });
  if ('mediaSession' in navigator) { try { navigator.mediaSession.setActionHandler('previoustrack', () => step(-1)); navigator.mediaSession.setActionHandler('nexttrack', () => step(1)); } catch (e) {} }

  const playList = (k, i = 0, at = 0) => { const l = byKey(k); if (!l) return; if (P.list === l && P.i === i && audio.src && !at) { audio.paused ? audio.play().catch(() => {}) : audio.pause(); return; } P.list = l; P.i = i; start(at); };
  window.ACPlayer = { playList, has: k => !!byKey(k) };
  // spoken prayers and reels pause the music
  const V = window.ACX?.Voice;
  if (V && !V._ls) { const orig = V.speak.bind(V); V.speak = (...a) => { audio.pause(); return orig(...a); }; V._ls = 1; }
  document.addEventListener('click', e => { if (e.target.closest('#quiet-card, .quiet-card, [data-reel]')) audio.pause(); }, true);

  /* ---------------- section ---------------- */
  const MOODS = [
    { k: 'just-today', label: 'When I\'m worried', img: 'img/t-anxiety' },
    { k: 'fight', label: 'When I want to give up', img: 'img/p-mist' },
    { k: 'new-start', label: 'For a new start', img: 'img/p-hill' },
    { k: 'praise', label: 'When I\'m thankful', img: 'img/s-sun' },
    { k: 'disciple', label: 'For everyday faith', img: 'img/p-bible' },
    { k: 'christmas', label: 'At Christmas', img: 'img/v-glow' }
  ];
  const isDec = new Date().getMonth() === 11;
  const moodRow = $('#ls-moods'), plRow = $('#ls-lists'), pod = $('#ls-pod'), wall = $('#ls-wall');

  const playBtn = (k, i, label) => { const b = el('button', 'ls-play'); b.type = 'button'; b.dataset.k = k; b.dataset.i = String(i); b.setAttribute('aria-label', label); b.append(svg(ICON.play)); b.addEventListener('click', e => { e.stopPropagation(); playList(k, i); }); return b; };
  const syncCards = () => {
    const on = !audio.paused && P.list;
    $$('.ls-play').forEach(b => { const me = on && P.list.k === b.dataset.k && (b.dataset.i === 'any' || Number(b.dataset.i) === P.i); b.classList.toggle('on', !!me); b.textContent = ''; b.append(svg(me ? ICON.pause : ICON.play)); });
    $$('[data-mood]').forEach(c => c.classList.toggle('on', !!(on && P.list.k === c.dataset.mood)));
    $$('.ls-card').forEach(c => c.classList.toggle('on', !!(P.list && P.list.k === c.dataset.k && on)));
  };

  const renderMoods = () => {
    moodRow.textContent = '';
    const ms = isDec ? [MOODS[5], ...MOODS.slice(0, 5)] : MOODS;
    ms.forEach(m => {
      const l = byKey(m.k); if (!l) return;
      const b = el('button', 'ls-mood'); b.type = 'button'; b.dataset.mood = m.k;
      const im = el('img'); im.src = `assets/${m.img}.webp`; im.alt = ''; im.loading = 'lazy';
      const tx = el('span', 'lm-t'); tx.append(el('strong', '', m.label), el('small', '', `${l.title} · ${l.tracks.length} songs`));
      const eq = el('span', 'eq'); eq.setAttribute('aria-hidden', 'true'); eq.append(el('i'), el('i'), el('i'));
      b.append(im, tx, eq);
      b.addEventListener('click', () => playList(m.k, 0));
      moodRow.append(b);
    });
  };

  const mosaic = l => { const m = el('span', 'ls-mosaic'); const arts = [...new Set(l.tracks.map(t => t.a).filter(Boolean))].slice(0, 4); while (arts.length < 4) arts.push(arts[arts.length % Math.max(1, arts.length)] || null); arts.forEach(a => { const i = el('img'); i.src = art(a); i.alt = ''; i.loading = 'lazy'; m.append(i); }); return m; };
  const renderLists = () => {
    plRow.textContent = '';
    const order = ['just-today', 'new-start', 'praise', 'fight', 'disciple', 'christmas'];
    if (isDec) order.unshift(order.pop());
    order.map(byKey).filter(Boolean).forEach(l => {
      const li = el('li');
      const c = el('article', 'ls-card'); c.dataset.k = l.k;
      const cov = el('div', 'ls-cover'); cov.append(mosaic(l), playBtn(l.k, 'any', `Play ${l.title}`));
      cov.querySelector('.ls-play').dataset.i = 'any';
      if (l.k === 'christmas' && isDec) cov.append(el('span', 'ls-tag', 'In season'));
      const open = el('button', 'ls-open'); open.type = 'button';
      open.append(el('strong', '', l.title), el('span', '', `${l.kind} · ${l.tracks.length} tracks · ${hrs(total(l))}`));
      open.addEventListener('click', () => openList(l.k));
      c.append(cov, open); li.append(c); plRow.append(li);
    });
    $$('.ls-card .ls-play').forEach(b => { b.replaceWith(b.cloneNode(true)); });
    $$('.ls-card .ls-play').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const k = b.dataset.k; if (P.list && P.list.k === k && audio.src) { audio.paused ? audio.play().catch(() => {}) : audio.pause(); } else playList(k, 0); }));
  };

  const epNum = t => (t.t.match(/^E(\d+)/) || [])[1];
  const renderPod = () => {
    const l = byKey('ltg'); if (!l) return;
    pod.textContent = '';
    const head = el('div', 'pod-head');
    const cov = el('img', 'pod-art'); cov.src = art(l.tracks[0].a); cov.alt = ''; cov.loading = 'lazy';
    const tx = el('div', 'pod-tx');
    tx.append(el('p', 'pod-k', 'Podcast'), el('h3', 'pod-h', 'Living the Gospel'), el('p', 'pod-b', l.blurb), el('p', 'pod-m', `${l.tracks.length} episodes · ${hrs(total(l))}`));
    cov.src = art((l.tracks.find(t => /^E66/.test(t.t)) || l.tracks[0]).a);
    const acts = el('div', 'pod-acts');
    const r = store.get('resume'), rl = r && byKey(r.k), ri = rl ? rl.tracks.findIndex(t => t.id === r.id) : -1;
    if (ri > -1) {
      const b = el('button', 'btn pod-go'); b.type = 'button'; b.append(svg(ICON.play), document.createTextNode(`Continue ${epNum(rl.tracks[ri]) ? 'E' + epNum(rl.tracks[ri]) : 'listening'} at ${mmss(r.at)}`));
      b.addEventListener('click', () => playList(rl.k, ri, r.at)); acts.append(b);
    } else {
      const first = Math.max(0, l.tracks.findIndex(t => !t.na && /^E66/.test(t.t))), ft = l.tracks[first];
      const b = el('button', 'btn pod-go'); b.type = 'button'; b.append(svg(ICON.play), document.createTextNode(isDec && /^E66/.test(ft.t) ? 'Play the Christmas episode' : 'Play the latest episode'));
      b.addEventListener('click', () => playList('ltg', first)); acts.append(b);
    }
    const all = el('button', 'pill-btn pod-all', 'All episodes'); all.type = 'button'; all.addEventListener('click', () => openList('ltg')); acts.append(all);
    tx.append(acts); head.append(cov, tx); pod.append(head);
    // a few episodes to start with
    const ul = el('ol', 'pod-eps');
    const pick = l.tracks.map((t, i) => [l, i]).filter(([, i]) => !l.tracks[i].na).reverse().slice(0, 4);
    pick.forEach(([pl, i]) => {
      const t = pl.tracks[i]; if (!t) return;
      const li = el('li');
      const b = el('button', 'pod-ep'); b.type = 'button';
      const im = el('img'); im.src = art(t.a); im.alt = ''; im.loading = 'lazy';
      const m = el('span', 'pe-t'); m.append(el('strong', '', t.t.replace(/^E\d+:\s*/, '')), el('small', '', `${epNum(t) ? 'Episode ' + epNum(t) + ' · ' : ''}${Math.round(t.d / 60)} min`));
      b.append(im, m, playBtn(pl.k, i, `Play ${t.t}`));
      b.addEventListener('click', () => playList(pl.k, i));
      li.append(b); ul.append(li);
    });
    pod.append(el('p', 'pod-sub', 'Latest episodes'), ul);
  };

  const renderWall = () => {
    if (!WALLS.length) return;
    const d = new Date(), idx = (Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5)) % WALLS.length, w = WALLS[idx];
    wall.textContent = '';
    const ph = el('div', 'wp-phone'); const im = el('img'); im.src = `assets/wall/${w.n}.webp`; im.alt = w.q; im.loading = 'lazy'; ph.append(im);
    const tx = el('div', 'wp-tx');
    tx.append(el('p', 'pod-k', 'Wallpaper of the day'), el('p', 'wp-q', w.q.length > 120 ? w.q.slice(0, 118).replace(/\s+\S*$/, '') + '...' : w.q));
    const save = el('a', 'pill-btn wp-save', 'Save for your phone'); save.href = `assets/wall/${w.n}.webp`; save.setAttribute('download', `activechristianity-wallpaper-${w.n}.webp`);
    save.addEventListener('click', async e => {
      const dl = window.ACX?.cap?.downloads; if (!dl) return;
      e.preventDefault();
      try { const blob = await (await fetch(save.href)).blob(); await dl.save({ filename: `activechristianity-wallpaper-${w.n}.webp`, data: blob }); save.textContent = 'Saved'; } catch (err) { save.textContent = 'Could not save'; }
    });
    const more = el('a', 'more', 'More wallpapers →'); more.href = 'https://activechristianity.org/wallpaper';
    tx.append(save, more);
    wall.append(ph, tx);
  };

  /* full track list in the page's bottom sheet */
  const openList = k => {
    const l = byKey(k); if (!l || !window.ACX?.openSheet) return;
    window.ACX.openSheet(b => {
      const top = el('div', 'tl-top');
      top.append(mosaic(l));
      const tx = el('div', 'tl-tx');
      const h = el('h2', 'sh-title', l.title); h.id = 'sheet-title';
      tx.append(el('p', 'eyebrow', l.kind === 'Podcast' ? 'Podcast' : 'Playlist'), h, el('p', 'sh-word', l.blurb), el('p', 'pod-m', `${l.tracks.length} tracks · ${hrs(total(l))}`));
      const go = el('button', 'btn btn-dark btn-sm'); go.type = 'button'; go.append(svg(ICON.play), document.createTextNode(l.kind === 'Podcast' ? 'Play from the start' : 'Play all'));
      go.addEventListener('click', () => playList(k, Math.max(0, l.tracks.findIndex(playable))));
      tx.append(go); top.append(tx); b.append(top);
      const naN = l.tracks.filter(t => t.na).length;
      if (naN) b.append(el('p', 'tl-note', `${naN} of ${l.tracks.length} episodes have no audio file on the media server yet, so only the others play.`));
      if (remoteOk === false) b.append(el('p', 'tl-note', 'In this preview a few sample tracks play. The full library plays on the live site.'));
      const ol = el('ol', 'tl');
      l.tracks.forEach((t, i) => {
        const li = el('li'); const r = el('button', 'tl-row' + (playable(t) ? '' : ' off')); r.type = 'button'; r.disabled = !playable(t);
        const im = el('img'); im.src = art(t.a); im.alt = ''; im.loading = 'lazy';
        r.append(el('span', 'tl-n', String(i + 1)), im, el('span', 'tl-t', t.t), el('span', 'tl-d', t.na ? 'Audio not available' : mmss(t.d)));
        r.addEventListener('click', () => playList(k, i));
        li.append(r); ol.append(li);
      });
      b.append(ol);
    }, l.title);
  };

  const renderAll = () => { renderMoods(); renderLists(); renderPod(); renderWall(); syncCards(); };
  if (moodRow) renderAll();

  // Find help sheets: "Songs for this"
  window.AC_NEED_SONGS = { anxiety: 'just-today', weary: 'fight', lonely: 'just-today', grief: 'just-today', distant: 'new-start', guilt: 'new-start', purpose: 'disciple', doubt: 'fight', temptation: 'fight', worth: 'praise', illness: 'just-today', family: 'disciple' };
}
