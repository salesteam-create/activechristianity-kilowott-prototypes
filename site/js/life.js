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

/* Search bar: shows a short saying of Jesus or a verse (NKJV) that changes every few seconds.
   It stops while the visitor types, and changes without motion under reduced motion. */
{
  const SAYINGS = [
    ['I am the light of the world.', 'John 8:12'],
    ['Come to Me, and I will give you rest.', 'Matthew 11:28'],
    ['Let not your heart be troubled.', 'John 14:1'],
    ['I am the way, the truth, and the life.', 'John 14:6'],
    ['Ask, and it will be given to you.', 'Matthew 7:7'],
    ['My peace I give to you.', 'John 14:27'],
    ['Love one another; as I have loved you.', 'John 13:34'],
    ['With God all things are possible.', 'Matthew 19:26'],
    ['Seek first the kingdom of God.', 'Matthew 6:33'],
    ['Be still, and know that I am God.', 'Psalm 46:10'],
    ['The Lord is my shepherd.', 'Psalm 23:1'],
    ['Your word is a lamp to my feet.', 'Psalm 119:105']
  ];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const input = document.getElementById('hero-q'), ph = document.getElementById('hs-ph');
  if (input && ph) {
    const field = ph.parentElement;
    field.classList.add('hs-on');
    let i = Math.floor(Math.random() * SAYINGS.length), timer = null;
    const show = () => {
      const [q, r] = SAYINGS[i];
      ph.textContent = '“' + q + '”';
      const b = document.createElement('b'); b.textContent = r; ph.append(b);
    };
    const next = () => {
      i = (i + 1) % SAYINGS.length;
      if (reduce) { show(); return; }
      ph.classList.add('out');
      setTimeout(() => { show(); ph.classList.remove('out'); }, 500);
    };
    const sync = () => field.classList.toggle('typed', input.value.length > 0);
    const start = () => { if (!timer) timer = setInterval(() => { if (!input.value && !document.hidden) next(); }, 4500); };
    show(); start();
    input.addEventListener('input', sync);
    input.addEventListener('search', sync);
  }
}
