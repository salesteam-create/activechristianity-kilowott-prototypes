/* Calm motion: staggered entrance for the help tiles, off under reduced motion. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const needs = document.querySelector('.needs');
  if (needs && !reduce && 'IntersectionObserver' in window) {
    needs.classList.add('reveal-kids');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { needs.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(needs);
  }
}
