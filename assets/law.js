/* The list beside a long page follows you as you read. */
(() => {
  const { $, $$ } = Nova, links = $$('.law-nav a'), secs = links.map(a => $(a.getAttribute('href')));
  const mark = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .42) k = i; }); links.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
  addEventListener('scroll', mark, { passive: true }); mark();
})();
