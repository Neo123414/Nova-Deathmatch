/* The drive through the gang garage: sharp pictures that follow the scroll, no video. The nearest finished
   picture is always shown, so it works from the first one on. The Chiron's paint is a picture of its own and is dyed here. */
window.NovaGarage = ({ tall, frames, dir, size: [w, h], onFrame }) => {
  const n = frames.length, blobs = [], bits = new Map(), busy = new Set(), coats = new Map(), wet = new Set(), PAINT = { ballas: '#7a24cc', families: '#129a3c', bloods: '#d8161a', vagos: '#ffb20f', marabunta: '#1c50f0' };
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = cv.getContext('2d', { alpha: false }), dye = document.createElement('canvas'), dx = dye.getContext('2d'), px = Object.assign(document.createElement('canvas'), { width: 9, height: 9 }).getContext('2d', { willReadFrequently: true });
  let want = 0, shown = -1, worn = null, gang = null, begun = false;
  const get = f => fetch(`${dir}/${f}.webp`).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); });
  const load = async i => { if (!blobs[i]) blobs[i] = await get(i).catch(() => null); if (blobs[i]) near(); };
  // unpacked pictures are big, so only the ones around you are kept
  const near = () => { for (const [i, b] of bits) if (Math.abs(i - want) > 7) { b.close(); bits.delete(i); }
    for (const [i, b] of coats) if (Math.abs(i - want) > 7) { b.close(); coats.delete(i); }
    for (let d = 0; d < 6; d++) for (const i of d ? [want + d, want - d] : [want]) if (blobs[i] && !bits.has(i) && !busy.has(i) && busy.size < 4) { busy.add(i); createImageBitmap(blobs[i]).then(b => { bits.set(i, b); }).catch(() => { blobs[i] = null; }).finally(() => { busy.delete(i); paint(); near(); }); }
    // the paint is only fetched once somebody picks a gang
    if (gang) for (let d = 0; d < 6; d++) for (const i of d ? [want + d, want - d] : [want]) if (frames[i] && !coats.has(i) && !wet.has(i) && wet.size < 6) { wet.add(i); get(i + 'p').then(b => createImageBitmap(b)).then(b => { coats.set(i, b); wet.delete(i); paint(); near(); }).catch(() => setTimeout(() => wet.delete(i), 3000)); } };
  const closest = keys => { let r = -1; for (const i of keys) if (r < 0 || Math.abs(i - want) < Math.abs(r - want)) r = i; return r; };
  const paint = () => { const i = closest(bits.keys()); const coat = gang && coats.get(i), look = coat ? gang : null; if (i < 0 || (i === shown && look === worn)) return; const pic = bits.get(i); x.globalCompositeOperation = 'source-over'; x.drawImage(pic, 0, 0, w, h);
    if (coat) { const [a, b, c, d] = frames[i].p; dye.width = coat.width; dye.height = coat.height; dx.drawImage(coat, 0, 0); dx.globalCompositeOperation = 'multiply'; dx.fillStyle = PAINT[gang]; dx.fillRect(0, 0, dye.width, dye.height); x.globalCompositeOperation = 'lighter'; x.drawImage(dye, a * w, b * h, c * w, d * h); }
    shown = i; worn = look; onFrame(cv); };
  // first a few pictures across the whole drive, then the ones between them
  const start = async () => { if (begun) return; begun = true; const order = [0, n - 1]; for (let s = 16; s >= 1; s >>= 1) for (let i = 0; i < n; i += s) if (!order.includes(i)) order.push(i); const next = async () => { while (order.length) await load(order.shift()); }; await load(0); for (let k = 0; k < 5; k++) next(); };
  return {
    start, at(u) { const i = Math.round(Math.min(1, Math.max(0, u)) * (n - 1)); if (i === want) return; want = i; paint(); near(); }, wear(g) { gang = g; paint(); near(); },
    // which car is at this point. Where two overlap, the colour under the finger decides, else the nearer one
    car(u, v) { const c = Object.entries(frames[Math.max(0, shown)].c).filter(([, b]) => u > b[0] && u < b[2] && v > b[1] && v < b[3]).sort((a, b) => b[1][3] - a[1][3]).map(k => k[0]); if (c.length < 2 || !bits.has(shown)) return c[0] || null;
      const pic = bits.get(shown), k = w / 60; px.drawImage(pic, u * pic.width - k / 2, v * pic.height - k / 2, k, k, 0, 0, 9, 9); const d = px.getImageData(0, 0, 9, 9).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) m[i % 4] += d[i] / 81;
      const lo = Math.min(...m), hi = Math.max(...m); if (hi - lo < 14) return c[0]; const flat = q => { const a = Math.min(...q), b = Math.max(...q); return q.map(x => (x - a) / (b - a)); }, f = flat(m), far = g => flat([1, 3, 5].map(i => parseInt(PAINT[g].slice(i, i + 2), 16))).reduce((s, x, i) => s + (x - f[i]) ** 2, 0); return c.reduce((a, g) => far(g) < far(a) - .15 ? g : a); },
    box: g => frames[Math.max(0, shown)].c[g],
    state: () => ({ want, shown, gang, loaded: blobs.filter(Boolean).length, open: bits.size }),
  };
};
