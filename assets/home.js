/* The home page: the neon street, live war map, sides, invites. */
(() => {
  const { $, $$, GANGS, CFG, num, cap, toast, copy, live, ask, on, now, side, wears, pick, store, count, watch } = Nova;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COL = { nova: '#e8a33d', ...Object.fromEntries(Object.entries(GANGS).map(([k, g]) => [k, g.color])) }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 800;
  const hero = $('.hero'), top = $('.top'); let points = {}, board = [], held = {};

  /* ---------- the street ---------- */
  const who = $('[data-who]'), PLACE = ['first', 'second', 'third', 'fourth', 'fifth']; let hover = null;
  const tellWho = () => {
    const [a, b] = board, i = hover ? board.findIndex(g => g.id === hover) : -1; who.style.setProperty('--g', hover ? `var(--${hover}-t)` : 'var(--text)');
    if (hover) who.innerHTML = `<b>${GANGS[hover].name}</b>${points[hover] != null ? `${num(points[hover])} points this week, ${PLACE[i]} of five` : GANGS[hover].line}`;
    else if (live.state === 'off') who.innerHTML = '<b>The server is not answering</b>Live numbers return as soon as it does';
    else if (a) who.innerHTML = a.points > (b?.points || 0) ? `<b>${esc(cap(GANGS[a.id].the))} lead the week</b>${num(a.points)} points, ${num(a.points - (b?.points || 0))} ahead of ${esc(b ? GANGS[b.id].the : 'everyone')}` : '<b>Nobody leads yet</b>The week is wide open';
  };
  const root = document.documentElement, upright = innerWidth < innerHeight, kind = upright ? 'tall' : 'wide', dir = `assets/garage/${kind}`; let H3 = null, hall = null, ride = 0;
  // behind the door: the gang garage. It starts to move while you are still driving in, and rests a moment at the Chiron
  const tag = $('.car-tag'), IN = .56, tell = g => { tag.textContent = g ? GANGS[g].name : ''; if (g) tag.style.setProperty('--g', `var(--${g})`); };
  const STREET = small ? 1.9 : 2.1, rideEnd = () => Math.max(IN + .1, (hero.offsetHeight / innerHeight - 1) / STREET - .22); let near = null;
  const move = sp => { ride = Math.min(1, Math.max(0, (sp - IN) / (rideEnd() - IN))); hall?.at(ride); const g = near || side(), b = g && ride > 0 && ride < .84 && sp > .7 && hall?.box(g); tag.classList.toggle('on', !!b); if (b) { tell(g); const [x, y] = H3.spot((b[0] + b[2]) / 2, b[1]); tag.style.transform = `translate(${Math.min(innerWidth - 70, Math.max(70, x))}px,${y - 10}px) translate(-50%,-100%)`; } };
  const inHall = (q, tap) => { const g = q && ride < .9 ? hall?.car(...q) : null; if (tap) { if (g) pick(g); else near = null; } else near = g; return g; };
  try { H3 = NovaNeon($('.scene'), { poster: `${dir}/0.webp`, upright, onPick: id => pick(id), onHover: id => { hover = id; tellWho(); }, onMove: move, onHall: inHall }); if (!calm) hall = NovaGarage({ frames: NOVA_GARAGE[kind], dir, size: upright ? [900, 1600] : [1920, 1080], onFrame: c => H3.film(c) }); } catch (e) { console.error(e); root.classList.add('flat'); }
  const dress = () => { H3?.side(side()); hall?.wear(side()); }; window.NovaStreet = H3; window.NovaHall = hall;
  const fc = $$('.film-copy'), shade = $('.film-shade'), hc = $('.hero-copy'), hs = $('.hero-shade'), ramp = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const show = (el, f, y) => { el.style.opacity = f; el.style.transform = `translateY(${y}px)`; el.style.visibility = f ? '' : 'hidden'; el.inert = f < .5; };
  const scroll = () => { const p = calm || !H3 ? 0 : Math.max(0, -hero.getBoundingClientRect().top / innerHeight / STREET), o = 1 - ramp(.02, .12, p), end = rideEnd(), a = ramp(.66, .76, p), b = ramp(IN + (end - IN) * .52, IN + (end - IN) * .62, p), c = ramp(IN + (end - IN) * .84, IN + (end - IN) * .95, p); H3?.scroll(p); if (p > .02) hall?.start();
    show(hc, o, -(1 - o) * 34); hs.style.opacity = 1 - ramp(.02, .30, p); show(fc[0], a * (1 - b), (1 - a) * 40 - b * 40); show(fc[1], c, (1 - c) * 40); shade.style.opacity = Math.max(a * (1 - b), c); };
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll(); dress();
  if (hall && !navigator.connection?.saveData) addEventListener('load', () => setTimeout(hall.start, 1500));
  addEventListener('nova:side', e => { dress(); sides(); if (e.detail.id) open($(`.gang[data-id=${e.detail.id}]`)); });

  /* ---------- the map ---------- */
  const pins = $('.pins'), card = $('.warcard'), feed = $('.feed'); let C3 = null, turfs = [], last = '';
  const mark = ids => { const s = [].concat(ids || []); C3?.hot(s); $$('.pin').forEach(p => p.classList.toggle('on', s.includes(p.dataset.id))); };
  try { C3 = NovaCity($('.town'), { colors: COL, onHover: id => mark(id), onPick: id => { C3.fly(id); mark(id); }, onFrame: ps => { ps.sort((a, b) => b.y - a.y); const put = []; for (const p of ps) { p.up = 0; if (p.on) { for (const q of put) if (Math.abs(q.x - p.x) < 112 && Math.abs(q.y - p.y + p.up) < 30) p.up = Math.max(p.up, p.y - q.y + 31); put.push({ x: p.x, y: p.y - p.up }); } const e = pins.querySelector(`[data-id="${p.id}"]`); if (!e) continue; const hw = (e.w ||= e.offsetWidth) / 2 + 6, sx = p.x > -20 && p.x < pins.w + 20 ? Math.max(hw, Math.min(pins.w - hw, p.x)) - p.x : 0; e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`; e.firstChild.style.transform = p.up || sx ? `translate(${sx.toFixed(1)}px,${-p.up.toFixed(1)}px)` : ''; e.style.visibility = p.on ? '' : 'hidden'; e.style.zIndex = 9999 - Math.round(p.z); } } }); } catch (e) { console.error(e); }
  if (!C3) $('.map').classList.add('flat');
  new ResizeObserver(() => { pins.w = pins.clientWidth; $$('.pin').forEach(p => { p.w = 0; }); }).observe(pins); pins.w = pins.clientWidth;
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => C3?.zoom(+b.dataset.zoom))); $('[data-home]').addEventListener('click', () => { C3?.fly(null); mark(null); });
  const drawTurfs = d => {
    turfs = d.turfs || []; const key = turfs.map(t => t.id).join();
    if (key !== last) { last = key; pins.innerHTML = turfs.map(t => `<button class="pin" data-id="${esc(t.id)}"><span>${esc(t.label)}</span><i class="star"></i></button>`).join(''); $$('.pin').forEach(p => { p.addEventListener('click', () => { C3?.fly(p.dataset.id); mark(p.dataset.id); }); p.addEventListener('pointerenter', () => mark(p.dataset.id)); p.addEventListener('focus', () => mark(p.dataset.id)); }); }
    turfs.forEach(t => { const e = pins.querySelector(`[data-id="${CSS.escape(t.id)}"]`); e.style.setProperty('--g', t.holder ? COL[t.holder] : '#d7d3c8'); e.classList.toggle('war', d.war?.zone === t.id); e.setAttribute('aria-label', `${t.label}, ${t.holder ? 'held by ' + GANGS[t.holder]?.the : 'free to take'}`); if (!C3) { e.style.left = ((t.poly.reduce((a, p) => a + p[0], 0) / t.poly.length + 1900) / 40) + '%'; e.style.top = ((-150 - t.poly.reduce((a, p) => a + p[1], 0) / t.poly.length) / 28) + '%'; } });
    C3?.turfs(turfs, d.war); held = {}; turfs.forEach(t => { if (t.holder) held[t.holder] = (held[t.holder] || 0) + 1; });
  };
  const left = s => { s = Math.max(0, Math.floor(s)); const p = n => String(n).padStart(2, '0'), d = Math.floor(s / 86400); return (d ? d + 'd ' : '') + `${p(Math.floor(s % 86400 / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`; };
  const war = d => { const w = d.war; card.classList.toggle('on', !!w); if (!w) return; const z = turfs.find(t => t.id === w.zone) || {}, by = GANGS[z.pushedBy]?.the, of = GANGS[z.holder]?.the; card.firstChild.textContent = `War in ${w.label}`; card.lastChild.textContent = w.phase === 'inviting' ? 'The call is out and gangs are signing up.' : w.phase === 'prep' ? 'The gangs are getting into position.' : by && by !== of ? `${cap(by)} are taking it${of ? ' from ' + of : ''}.` : of ? `${cap(of)} are holding the block.` : 'Nobody has the upper hand yet.'; };
  // a gun we have no picture of: the line reads fine without one
  feed.addEventListener('error', e => e.target.remove(), true);
  let seenKill = 0; const gun = w => String(w || '').replace(/^weapon_/i, '').toLowerCase();
  const kills = list => { const fresh = (list || []).filter(k => k.at > seenKill); if (!fresh.length) return; const first = !seenKill; seenKill = Math.max(...fresh.map(k => k.at)); const show = first ? fresh.slice(0, 5) : fresh.slice(0, 3); show.reverse().forEach((k, i) => setTimeout(() => { if (!first) H3?.flare(k.killerGang); const li = document.createElement('li'); li.className = 'kill'; li.innerHTML = `<span style="color:var(--${GANGS[k.killerGang] ? k.killerGang : 'text'}${GANGS[k.killerGang] ? '-t' : ''})">${esc(k.killer || GANGS[k.killerGang]?.name || 'Someone')}</span>${k.weapon ? `<img src="assets/guns/${encodeURIComponent(gun(k.weapon))}.webp" alt="killed with ${esc(gun(k.weapon))}">` : '<i class="star"></i>'}<span style="color:var(--${GANGS[k.victimGang] ? k.victimGang : 'text'}${GANGS[k.victimGang] ? '-t' : ''})">${esc(k.victim || GANGS[k.victimGang]?.name || 'someone')}</span><em>${[k.headshot && 'headshot', k.dist != null && num(k.dist) + ' m'].filter(Boolean).join(', ')}</em>`; feed.prepend(li); while (feed.children.length > 5) feed.lastChild.remove(); }, i * 260)); };

  /* ---------- the standings: a star whose points are the scores ---------- */
  const tally = $('.tally'), rank = $('.rank'), ORDER = ['ballas', 'families', 'vagos', 'marabunta', 'bloods'];
  const kite = (i, len) => { const a = i * Math.PI * 2 / 5, q = Math.PI / 5, g = 3.4, r = 27, p = (b, l) => [Math.sin(b) * l + Math.sin(a) * g, -Math.cos(b) * l - Math.cos(a) * g].map(v => v.toFixed(1)).join(' '); return `M${p(a, 0)}L${p(a - q, r)}L${p(a, len)}L${p(a + q, r)}Z`; };
  tally.innerHTML = ORDER.map((id, i) => `<path data-id="${id}" fill="${COL[id]}" d="${kite(i, 52)}" style="d:path('${kite(i, 52)}')"/>`).join('');
  const standings = d => {
    board = (d.board || []).slice().sort((a, b) => b.points - a.points); points = d.blank ? {} : Object.fromEntries(board.map(g => [g.id, g.points])); const max = Math.max(1, ...board.map(g => g.points));
    ORDER.forEach((id, i) => { tally.querySelector(`[data-id=${id}]`).style.d = `path('${kite(i, d.blank ? 70 : 34 + 60 * (points[id] || 0) / max)}')`; }); if (!d.blank) H3?.scores(board);
    if (rank.children.length !== board.length) { rank.innerHTML = board.map(() => '<li><button><i class="star"></i><span></span><em></em><b>0</b></button></li>').join(''); $$('.rank button').forEach(b => { const f = () => mark(turfs.filter(t => t.holder === b.dataset.id).map(t => t.id)); b.addEventListener('pointerenter', f); b.addEventListener('focus', f); b.addEventListener('pointerleave', () => mark(null)); b.addEventListener('click', f); }); }
    board.forEach((g, i) => { const b = rank.children[i].firstChild, [s, n, e, v] = b.children; b.dataset.id = g.id; b.style.setProperty('--g', COL[g.id]); n.textContent = GANGS[g.id]?.name || g.id; if (d.blank) { e.textContent = v.textContent = ''; return; } e.textContent = `${g.held} turf${g.held === 1 ? '' : 's'}`; count(v, g.points); });
  };

  /* ---------- sides ---------- */
  const wrap = $('.gangs'), TEXT = {
    ballas: 'Loud, proud and first to every corner. The Ballas do not hold a block quietly.', families: 'Grove Street comes first. The Families look after their own and never forget who did not.', bloods: 'All in, every time. If you like walking through the front door, wear red.', vagos: 'Half the south side paints itself yellow. The Vagos win by turning up in numbers.', marabunta: 'Few words and long memories. Marabunta picks its moment, then picks you.',
  };
  wrap.innerHTML = ['ballas', 'families', 'bloods', 'vagos', 'marabunta'].map((id, i) => `<article class="gang${i === 0 ? ' open' : ''}" data-id="${id}" style="--g:${COL[id]}"><img src="assets/gangs/${id}.webp" alt="Four ${GANGS[id].name} members leaning on a lowrider at night" width="1774" height="887" loading="lazy"><div class="gang-in"><h3><i class="star"></i>${GANGS[id].name}</h3><div class="gang-more"><div><p>${TEXT[id]}</p><p class="stat"></p><button class="btn">Ride with ${GANGS[id].the}</button></div></div></div></article>`).join('');
  const open = g => $$('.gang').forEach(x => x.classList.toggle('open', x === g));
  $$('.gang').forEach(g => { g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(g); }); g.addEventListener('focusin', () => open(g)); g.addEventListener('click', e => { if (!e.target.closest('.btn')) open(g); }); g.querySelector('.btn').addEventListener('click', () => pick(side() === g.dataset.id ? null : g.dataset.id)); });
  const sides = () => { const s = side(); $$('.gang').forEach(g => { const m = g.dataset.id === s, id = g.dataset.id; g.classList.toggle('mine', m); g.querySelector('.btn').textContent = m ? 'Leave this side' : `Ride with ${GANGS[id].the}`; const d = live.data, h = held[id] || 0; g.querySelector('.stat').textContent = live.state === 'on' && d?.gangs ? `${num(d.gangs[id])} online now${turfs.length ? `, holding ${h || 'no'} turf${h === 1 ? '' : 's'}` : ''}` : GANGS[id].line; }); };
  if (side()) open($(`.gang[data-id=${side()}]`)); sides();

  /* ---------- between the wars ---------- */
  const views = $$('.more-view>*'); $$('.more-list button').forEach(b => { const go = () => { if (b.getAttribute('aria-expanded') === 'true') return; $$('.more-list button').forEach(x => { x.setAttribute('aria-expanded', x === b); x.parentNode.classList.toggle('on', x === b); }); const cur = views.find(v => v.classList.contains('on')), nx = views.find(v => v.dataset.v === b.dataset.view); views.forEach(v => v.classList.remove('was')); cur?.classList.remove('on'); cur?.classList.add('was'); nx.classList.add('on'); if (nx.play && !calm) nx.play().catch(() => { }); if (cur?.pause) setTimeout(() => cur.pause(), 900); }; b.addEventListener('click', go); });

  /* ---------- the best five ---------- */
  ask('/api/public/leaderboard').then(d => { const r = (d.rows || []).slice(0, 5); if (!r.length) throw 0; const top5 = r[0].kills || 1; $('.five').innerHTML = r.map((p, i) => `<li style="--i:${i};--w:${(.62 + .38 * p.kills / top5).toFixed(3)}"><span class="nm">${esc(p.name)}</span><span class="v">${num(p.kills)} <small>kills</small></span><span class="v">${Number(p.kd).toFixed(2)} <small>K/D</small></span><span class="v">${num(p.streak)} <small>best streak</small></span></li>`).join(''); $('.five').classList.remove('in'); watch($('.five')); }).catch(() => { $('.five').innerHTML = '<li style="--i:0"><span class="nm">The board is asleep</span></li>'; $('[data-fiveinfo]').textContent = 'The server is offline, so its numbers are not available right now.'; watch($('.five')); });

  /* ---------- invites: the same rewards and pay as nova-referrals/config.lua ---------- */
  const PRIZES = [[1, 'Starter crate: armour and ammo', 'crate'], [5, '$25,000 on top', 'cash'], [10, 'Assault rifle and ammo', 'rifle'], [15, 'Ten spray cans', 'spray'], [20, 'Gold VIP for 7 days', '*gold'], [25, 'Ten heavy armour', 'vest'], [30, '$250,000 on top', 'cash'], [35, 'Sultan RS, yours to keep', 'sultan'], [40, 'Platinum VIP for 14 days', '*plat'], [45, '2,500 store credits', '*cred'], [50, 'The Truffade Chiron, yours to keep', 'chiron']];
  const paid = n => { let m = (n >= 5 ? 25000 : 0) + (n >= 30 ? 250000 : 0); for (let i = 1; i <= n; i++) m += i < 10 ? 20000 : i < 20 ? 50000 : 100000; return m; };
  const inv = $('.inv'), stage = $('.inv-stage'), rail = $('.inv-rail'), slide = $('input', rail), cash = $('[data-paid]');
  stage.innerHTML = PRIZES.map(([at, , k]) => `<div data-at="${at}"${/sultan|chiron/.test(k) ? ' class="car"' : ''}>${k === 'chiron' ? '<canvas width="1500" height="690" role="img" aria-label="A Truffade Chiron in your gang\u2019s colour. Drag to turn it."></canvas>' : k[0] === '*' ? `<i class="star ${k.slice(1)}"></i>` : `<img src="assets/prizes/${k}.webp" alt="" loading="lazy">`}</div>`).join('');
  rail.insertAdjacentHTML('beforeend', PRIZES.map(([at]) => `<span style="left:${at * 2}%">${at}</span>`).join(''));
  const bring = n => { slide.value = n; rail.style.setProperty('--n', n); $('.inv-num span').textContent = n; $('.inv-num small').textContent = n === 1 ? 'friend' : 'friends'; const p = PRIZES.filter(p => p[0] <= n).pop(); $$('div', stage).forEach(e => { e.classList.toggle('on', +e.dataset.at === p[0]); e.classList.toggle('past', +e.dataset.at < p[0]); }); $$('span', rail).forEach((e, i) => e.classList.toggle('got', PRIZES[i][0] <= n)); $('[data-prize]').textContent = p[1]; cash.textContent = '$' + num(paid(n)); slide.setAttribute('aria-valuetext', `${n} ${n === 1 ? 'friend' : 'friends'}: ${p[1]}, ${cash.textContent} paid`); };
  let roll = 0; slide.addEventListener('input', () => { cancelAnimationFrame(roll); bring(+slide.value); }); bring(50);
  // the Chiron wears the gang you picked, and is black until you pick one
  const suit = () => `assets/car/chiron-${side() || 'black'}${small ? '-s' : ''}`, S = window.NovaSpin && NovaSpin($('canvas', stage), { dir: suit(), n: 60, start: 330 }); addEventListener('nova:side', () => S?.wear(suit()));
  if (!calm) new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); const t0 = performance.now(), f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 2600)); bring(Math.max(1, Math.round(50 * (1 - (1 - k) ** 2)))); if (k < 1) roll = requestAnimationFrame(f); else S?.push(3.4); }; roll = requestAnimationFrame(f); }, { threshold: .45 }).observe(inv);
  const form = $('.ref-form'), out = $('.ref-out'); form.addEventListener('submit', async e => { e.preventDefault(); const id = form.nid.value.replace(/\D/g, ''); if (!id) { out.textContent = 'Type your Nova ID first. It is on the main menu in game.'; form.nid.focus(); return; } out.textContent = 'Checking that ID.'; const url = `${CFG.site}/invite?ref=${id}`; try { const r = await ask('/api/public/referrer?id=' + id); if (!r.ok) { out.textContent = r.error || `Nobody has Nova ID ${id}.`; return; } out.textContent = `${url} is copied, ${r.name}. Send it to someone who can shoot.`; } catch { out.textContent = `${url} is copied. The server is offline, so check that ${id} really is your ID.`; } copy(url, 'Invite link copied.'); });

  /* ---------- everything live ---------- */
  setInterval(() => { const w = live.data?.week, c = $('[data-clock]'); if (w?.endsAt) c.textContent = left(w.endsAt - now()); }, 1000);
  let worn = wears();
  on((d, s) => {
    if (worn !== wears()) { worn = wears(); dress(); }
    $('.city').classList.toggle('dead', s === 'off');
    if (s === 'on' && d) {
      if (d.week) { $('[data-pot]').textContent = num(d.week.pot); $('[data-cash]').textContent = num(d.week.cash); }
      if (d.turfs) drawTurfs(d); if (d.board) standings(d); war(d); kills(d.feed); tellWho();
      $('[data-playline]').textContent = d.players > 0 ? `${num(d.players)} ${d.players === 1 ? 'player is' : 'players are'} in the city right now. Your gang is one short.` : 'The city is empty right now. Go and take the first turf.';
    } else if (s === 'off') { card.classList.remove('on'); tellWho(); $('[data-playline]').textContent = 'The server is not answering right now. The Discord knows more.'; if (!d?.turfs) fetch('assets/turfs.json').then(r => r.json()).then(t => drawTurfs({ turfs: t })); if (!board.length) standings({ blank: true, board: ORDER.map(id => ({ id, points: 0, held: 0 })) }); }
    sides();
  });
})();
