/* The store: pick an amount, see the coins, buy. The server's own price always wins. */
(() => {
  const N = Nova, { $, $$, num } = N, A = N.account, cv = $('.pile canvas'); let P = N.CFG.pricing, me = null, amount = P.presets[1], quote = null, sure = 0, qT, coins = null;
  try { coins = window.NovaCoins?.(cv); } catch (e) { console.error(e); } if (!coins) $('.pile').classList.add('bare');
  const slide = $('.slide'), box = $('#amount'), btn = $('#buy'), oops = $('.till .oops'), sym = () => me?.symbol || '$', money = v => sym() + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // the slider is fine at the low end, where most people buy, and quick at the top
  const toS = a => Math.round(1000 * Math.pow((a - P.min) / (P.max - P.min), 1 / 2.6)), fromS = s => snap(P.min + (P.max - P.min) * Math.pow(s / 1000, 2.6)), snap = a => Math.min(P.max, Math.max(P.min, Math.round(a / P.step) * P.step));
  const work = a => { const t = [...P.tiers].filter(x => a >= x.from).pop(), pct = t?.bonusPct || 0, bonus = Math.floor(a * pct / 100); return { amount: a, bonus, total: a + bonus, bonusPct: pct, price: a / P.rate }; };
  const label = () => { const n = num(quote.total); btn.textContent = !me ? 'Sign in to buy' : sure ? (me.testMode ? `Yes, add ${n} credits` : `Yes, pay ${money(quote.price)}`) : `Buy ${n} credits`; };
  const next = () => { const t = P.tiers.find(x => x.from > amount); return t ? `Take ${num(t.from)} and ${t.bonusPct}% more comes free.` : 'That is the biggest bonus there is.'; };
  const draw = () => {
    N.count($('.sum b'), quote.total); $('.sum span').textContent = quote.bonus ? `credits, ${num(quote.bonus)} of them free` : 'credits';
    $('[data-q=amount]').textContent = num(quote.amount); $('[data-q=bonus]').textContent = quote.bonus ? `+${num(quote.bonus)}` : 'none yet'; $('[data-q=price]').textContent = money(quote.price); $('[data-next]').textContent = next();
    slide.style.setProperty('--p', slide.value / 10 + '%'); slide.setAttribute('aria-valuetext', `${num(amount)} credits`); $$('#presets button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === amount)); coins?.set(quote.total, quote.bonus); label();
    let n = 0; $$('.goods li').forEach(li => { const can = +li.dataset.p <= quote.total; li.classList.toggle('can', can); n += can; }); $('.goods-say').textContent = n ? `${num(quote.total)} credits cover any one of the ${n} lit up above.` : `${num(quote.total)} credits are a start. The cheapest thing here costs ${num(Math.min(...$$('.goods li').map(l => +l.dataset.p)))}.`;
  };
  const set = (a, from) => {
    amount = snap(a || 0); quote = work(amount); sure = 0; oops.textContent = ''; if (from !== slide) slide.value = toS(amount); if (from !== box) box.value = amount; draw(); clearTimeout(qT);
    if (me) qT = setTimeout(async () => { const r = await A.api('quote', { amount }); if (r.ok && r.quote.amount === amount && (r.quote.total !== quote.total || r.quote.price !== quote.price)) { quote = r.quote; draw(); } }, 350);
  };
  const presets = () => { $('#presets').innerHTML = P.presets.map(a => `<button type="button" data-a="${+a}">${num(a)}</button>`).join(''); $('[data-range]').textContent = `Between ${num(P.min)} and ${num(P.max)} credits, in steps of ${num(P.step)}.`; };
  slide.addEventListener('input', () => set(fromS(+slide.value), slide)); slide.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); set(amount + d * P.step); } });
  box.addEventListener('input', () => { const v = +box.value.replace(/\D/g, ''); if (v >= P.min && v <= P.max) set(v, box); }); box.addEventListener('change', () => set(+box.value.replace(/\D/g, '') || amount));
  $('#presets').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(+b.dataset.a); });
  btn.addEventListener('click', async () => {
    if (!me) return A.open('signin'); if (!sure) { sure = 1; label(); clearTimeout(btn.t); btn.t = setTimeout(() => { sure = 0; label(); }, 6000); return; }
    clearTimeout(btn.t); btn.classList.add('busy'); oops.textContent = ''; const r = await A.api('buy', { amount }); btn.classList.remove('busy'); sure = 0; label(); if (!r.ok) { oops.textContent = r.error; return; }
    me.balance = r.balance; who(); coins?.jump(); N.sign?.flare(); N.toast(`${num(r.credits)} credits are in your account.`);
  });
  const who = () => { $('.who-in').innerHTML = me ? `<span>Signed in with Nova ID ${+me.novaId || '?'}</span><span>You have <b data-bal class="num"></b> credits</span><button class="link" data-out>Sign out</button>` : '<span>Buying needs your game account.</span><button class="link" data-in>Sign in</button>'; const b = $('[data-bal]'); if (b) N.count(b, me.balance); $('[data-test]').textContent = me ? me.testMode ? 'The store is being tested: nothing is charged.' : 'Credits land in your account straight away.' : 'Credits land in your account straight away.'; label(); };
  $('.who-in').addEventListener('click', e => { if (e.target.closest('[data-in]')) A.open('signin'); if (e.target.closest('[data-out]')) A.leave(); });
  presets(); set(amount);
  A.on(async t => { if (!t) { me = null; clearTimeout(qT); return who(); } const r = await A.api('me'); if (!r.ok) { me = null; if (!r.gone) N.toast(r.error); return who(); } me = r; if (r.pricing) { P = { ...P, ...r.pricing }; presets(); } who(); set(amount); });
})();
