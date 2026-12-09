/* Calm motion and film: videos play only while on screen and never under reduced motion; staggered tile entrance. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAUSE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
  const PLAY = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11l9-5.5z" fill="currentColor"/></svg>';
  const hv = document.getElementById('hero-video'), hp = document.getElementById('hero-pause');
  let userPaused = reduce;
  const setBtn = () => { const p = hv.paused; hp.innerHTML = p ? PLAY : PAUSE; hp.setAttribute('aria-label', p ? 'Play background video' : 'Pause background video'); };
  hp.addEventListener('click', () => { if (hv.paused) { userPaused = false; hv.play().catch(() => {}); } else { userPaused = true; hv.pause(); } });
  hv.addEventListener('play', setBtn); hv.addEventListener('pause', setBtn);
  setBtn();
  const vids = [[hv, () => !userPaused], ...[...document.querySelectorAll('.qc-video')].map(v => [v, () => !reduce])];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const entry = vids.find(([v]) => v === e.target.closest('figure, button')?.querySelector('video') || v === e.target);
      if (!entry) return;
      const [v, ok] = entry;
      if (e.isIntersecting && ok()) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.25 });
    vids.forEach(([v]) => io.observe(v));
    const needs = document.querySelector('.needs');
    if (needs && !reduce) {
      needs.classList.add('reveal-kids');
      const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { needs.classList.add('in'); io2.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
      io2.observe(needs);
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(([v]) => v.pause()); });
}
