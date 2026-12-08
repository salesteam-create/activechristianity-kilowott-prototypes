/* Core page behaviour: reveals, search, menu, rails. Practical features live in features.js. */
{
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* gentle reveal on scroll */
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  $$('.reveal').forEach((el, i) => { if (io) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); } else el.classList.add('in'); });

  /* close any dialog when one of its in-page links is used */
  $$('dialog a[href^="#"]').forEach(a => a.addEventListener('click', () => a.closest('dialog')?.close()));
  const lightDismiss = d => d.addEventListener('click', e => { if (e.target === d) d.close(); });

  /* search */
  const C = window.AC_CONTENT || [], BASE = window.AC_BASE || '/';
  const INDEX = [
    ...C.map(c => ({ t: c.title, k: c.site ? c.site + ' · ' + c.type : c.type, u: c.href || BASE + c.path, x: (c.excerpt + ' ' + c.theme).toLowerCase() })),
    ...$$('.card h3 a, .pl-card a, .fmt-grid a').map(a => ({ t: a.textContent.trim().split('\n')[0], k: a.closest('.watch') ? 'Video' : a.closest('.listen') ? 'Playlist' : a.closest('.explore') ? 'Format' : 'Article', u: a.href, x: '' }))
  ];
  const seen = new Set(); const IDX = INDEX.filter(i => i.t && !seen.has(i.t) && seen.add(i.t));
  const sDlg = $('#search'), sInput = $('#search-input'), sList = $('#search-results'), sHint = $('#search-hint');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const renderSearch = () => {
    const q = sInput.value.trim().toLowerCase();
    const hits = q ? IDX.filter(i => (i.t.toLowerCase() + ' ' + i.x).includes(q)).slice(0, 8) : IDX.slice(0, 6);
    sHint.textContent = q ? (hits.length ? 'Results' : '') : 'Popular right now';
    sList.innerHTML = hits.length
      ? hits.map(h => `<li><a href="${esc(h.u)}"><span>${esc(h.t)}</span><em>${esc(h.k)}</em></a></li>`).join('')
      : `<li class="search-empty">No exact matches. Try the assistant below, or describe what you are going through.</li>`;
  };
  sInput.addEventListener('input', renderSearch);
  const openSearch = q => { sInput.value = q || ''; renderSearch(); sDlg.showModal(); sInput.focus(); if (q) sInput.dispatchEvent(new Event('input')); };
  $$('.search-open').forEach(b => b.addEventListener('click', () => openSearch()));
  $('#search-close').addEventListener('click', () => sDlg.close());
  lightDismiss(sDlg);
  $('#hero-search').addEventListener('submit', e => { e.preventDefault(); openSearch($('#hero-q').value.trim()); });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });

  /* menu */
  const menu = $('#menu');
  $('.menu-open').addEventListener('click', () => menu.showModal());
  $('#menu-close').addEventListener('click', () => menu.close());

  /* rails: arrow buttons */
  $$('[data-rail]').forEach(b => b.addEventListener('click', () => {
    const r = document.getElementById(b.dataset.rail);
    r.scrollBy({ left: +b.dataset.dir * r.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* verse of the day: share uses the share sheet from features.js */
  $('#votd-share').addEventListener('click', () => window.acShare && window.acShare({
    text: 'Count it all joy when you fall into various trials, knowing that the testing of your faith produces patience.',
    ref: 'James 1:2-3', label: 'Verse of the day', link: BASE + 'wallpaper'
  }));
}
