/* What every page shares: live numbers, your side, invites, the header, small motions. */
(() => {
  const CFG = window.NOVA, root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const store = { get(k) { try { return localStorage.getItem('nova.' + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('nova.' + k) : localStorage.setItem('nova.' + k, v); } catch { } } };
  const GANGS = {
    ballas: { name: 'Ballas', the: 'the Ballas', color: '#9b59b6', line: 'Purple reigns over Davis.' },
    families: { name: 'Families', the: 'the Families', color: '#2ecc71', line: 'Green blood, one family.' },
    bloods: { name: 'Bloods', the: 'the Bloods', color: '#e74c3c', line: 'Red til the casket drops.' },
    vagos: { name: 'Vagos', the: 'the Vagos', color: '#f1c40f', line: 'Amarillo hasta la muerte.' },
    marabunta: { name: 'Marabunta', the: 'Marabunta', color: '#3498db', line: 'La bestia no duerme.' },
  };
  const nf = new Intl.NumberFormat('en-US'), num = n => nf.format(Math.round(n || 0)), cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- words from the site ---------- */
  let toastT; const toast = (text, ms = 4200) => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = '<i class="star"></i><span></span>'; document.body.append(t); t.offsetWidth; } t.lastChild.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); };
  const copy = async (text, said) => { try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast(said); };

  /* ---------- the live server ---------- */
  const subs = new Set(), live = { data: null, state: 'wait' }; let timer = 0, full = true;
  const tell = () => { subs.forEach(f => { try { f(live.data, live.state); } catch (e) { console.error(e); } }); };
  const ask = async path => { const c = new AbortController(), t = setTimeout(() => c.abort(), 7000); try { const r = await fetch(CFG.api + path, { signal: c.signal }); if (!r.ok) throw Object.assign(Error('http ' + r.status), { status: r.status }); return await r.json(); } finally { clearTimeout(t); } };
  const poll = async () => {
    clearTimeout(timer); if (document.hidden) return;
    try {
      let d; if (full) try { d = await ask('/api/public/live'); } catch (e) { if (e.status !== 404) throw e; full = false; } // an older nova-api only knows the player count
      if (!d) d = await ask('/api/public/status'); if (!d.ok) throw Error('not ok');
      if (d.now) live.skew = d.now - Date.now() / 1000; live.data = d; live.state = d.online === false ? 'off' : 'on';
      if (d.board) { const b = [...d.board].sort((a, b) => b.points - a.points); store.set('lead', b[0]?.points > 0 && b[0].points > (b[1]?.points || 0) ? b[0].id : null); }
    } catch { live.state = 'off'; }
    theme(); tell(); timer = setTimeout(poll, (live.state === 'on' ? CFG.refresh || 10 : 30) * 1000);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });

  /* ---------- your side; until you pick, the page wears the colour of whoever leads the week ---------- */
  const side = () => GANGS[store.get('side')] ? store.get('side') : null, lead = () => GANGS[store.get('lead')] ? store.get('lead') : null, wears = () => side() || lead();
  const theme = () => { const g = wears(); g ? root.dataset.gang = g : delete root.dataset.gang; const m = $('meta[name=theme-color]'); if (m) m.content = g ? GANGS[g].color : '#e8a33d'; };
  const pick = (id, from) => { store.set('side', id); theme(); dispatchEvent(new CustomEvent('nova:side', { detail: { id, from } })); toast(id ? `You ride with ${GANGS[id].the}. The whole site is in your colour.` : 'No side picked. The site follows whoever leads the week.'); };

  /* ---------- an old address like /rules.html still opens; the bar then shows the short one ---------- */
  if (/^https?:$/.test(location.protocol) && /\.html$/.test(location.pathname)) history.replaceState(history.state, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);

  /* ---------- invites: gta5nova.online/invite?ref=412. An older link to any other page goes there too. ---------- */
  const ref = new URLSearchParams(location.search).get('ref'); if (/^\d{1,7}$/.test(ref || '') && !$('.guest')) location.replace('/invite?ref=' + ref);

  /* ---------- header ---------- */
  const top = $('.top'); let lastY = scrollY;
  const burger = $('.burger'); burger?.addEventListener('click', () => { const o = root.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o); });
  $$('.top nav a').forEach(a => a.addEventListener('click', () => { root.classList.remove('menu-open'); burger?.setAttribute('aria-expanded', false); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) burger.click(); });
  const onScroll = () => { const y = scrollY, over = $('.hero') ? y > $('.hero').offsetHeight - 90 : y > 40; top?.classList.toggle('solid', over); if (Math.abs(y - lastY) > 6) { top?.classList.toggle('away', y > lastY && over && !top.contains(document.activeElement)); lastY = y; } };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- play ---------- */
  $$('[data-play]').forEach(a => { a.href = 'fivem://connect/' + CFG.connect; a.addEventListener('click', () => setTimeout(() => { if (!document.hidden) toast('Opening FiveM. Nothing happened? Install it first, it is free.', 6500); }, 900)); });
  $$('[data-copy]').forEach(b => { b.addEventListener('click', () => copy(CFG.connect, `${CFG.connect} copied. In FiveM press F8, type connect and paste it.`)); });
  $$('[data-address]').forEach(e => { e.textContent = CFG.connect; });
  $$('[data-discord]').forEach(a => { a.href = CFG.discord; a.target = '_blank'; a.rel = 'noopener'; });
  const soc = $('[data-socials]'); if (soc) soc.innerHTML = CFG.socials.filter(s => s.url).map(s => `<li><a class="link" href="${s.url}" target="_blank" rel="noopener">${s.label}</a></li>`).join('');

  /* ---------- motion ---------- */
  const split = e => { if (e.dataset.split) return; e.dataset.split = 1; const say = e.textContent.trim().replace(/\s+/g, ' '); e.setAttribute('aria-label', say); e.innerHTML = say.split(' ').map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}"><span>${w}</span></span>`).join(' '); };
  $$('.rise').forEach(split);
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: .05 });
  $$('.rise,.up,.five').forEach(e => seen.observe(e)); const watch = e => seen.observe(e);
  // films roll only while you can see them, and never when you asked for calm
  const reel = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: i }) => { i && !matchMedia('(prefers-reduced-motion:reduce)').matches ? v.play().catch(() => { }) : v.pause(); }), { threshold: .15 }); $$('video[data-roll]').forEach(v => reel.observe(v));
  // numbers count to their new value
  const count = (e, to, fmt = num) => { const from = +e.dataset.v || 0; if (from === to && e.textContent) return; e.dataset.v = to; if (matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) { e.textContent = fmt(to); return; } const t0 = performance.now(), f = t => { if (+e.dataset.v !== to) return; const k = Math.min(1, (t - t0) / 900), q = 1 - (1 - k) ** 4; e.textContent = fmt(from + (to - from) * q); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  subs.add((d, s) => { root.classList.toggle('is-off', s === 'off'); $$('[data-players]').forEach(e => { e.textContent = s === 'off' ? 'Offline' : d ? `${num(d.players)} playing` : ''; }); });
  window.Nova = { $, $$, GANGS, CFG, num, cap, toast, copy, live, ask, on: f => { subs.add(f); if (live.data || live.state === 'off') f(live.data, live.state); }, now: () => Date.now() / 1000 + (live.skew || 0), side, lead, wears, pick, store, count, split, watch };
  theme(); poll();
})();
