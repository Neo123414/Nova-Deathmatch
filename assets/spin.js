/* A car on a plain canvas that you can turn by hand: ray traced pictures from every side, blended by angle. */
window.NovaSpin = (canvas, { dir, n, start = 0 }) => {
  const x = canvas.getContext('2d'); let pics = []; const step = 360 / n; let a = start, v = 0, drag = null, shown = -1, on = false, id = 0, all = false;
  const get = i => pics[i] || (pics[i] = (() => { const p = new Image(); p.decoding = 'async'; p.onload = () => { p.ok = true; if (at() === i || shown < 0) paint(true); }; p.src = `${dir}/${i}.webp`; return p; })());
  const at = () => ((Math.round(a / step) % n) + n) % n;
  const paint = force => { const i = at(); if (i === shown && !force) return; const p = get(i); if (!p.ok) return; shown = i; x.clearRect(0, 0, canvas.width, canvas.height); x.drawImage(p, 0, 0, canvas.width, canvas.height); };
  const load = async () => { if (all || navigator.connection?.saveData) return; all = true; for (let i = 0; i < n; i++) { get((at() + (i % 2 ? -1 : 1) * Math.ceil(i / 2) + n) % n); if (i % 6 === 5) await new Promise(r => setTimeout(r, 90)); } };
  const tick = () => { id = 0; if (Math.abs(v) > .02 && !drag) { a += v; v *= .95; } paint(); if (on) id = requestAnimationFrame(tick); };
  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; v = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; load(); });
  canvas.addEventListener('pointermove', e => { if (drag == null) return; const d = (e.clientX - drag) * .42; drag = e.clientX; a += d; v = d; });
  const up = () => { drag = null; canvas.style.cursor = 'grab'; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on) { get(at()); (window.requestIdleCallback || setTimeout)(load); if (!id) id = requestAnimationFrame(tick); } }, { rootMargin: '300px' }).observe(canvas);
  return { set(d) { if (drag == null && Math.abs(v) < .05) a = d; }, push(d) { v += d; }, wear(d) { if (d === dir) return; dir = d; pics = []; all = false; shown = -1; get(at()); if (on) load(); }, get turned() { return drag != null; } };
};
