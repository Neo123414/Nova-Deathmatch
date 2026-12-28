/* One sign-in for the store and the forum: sign in (with authenticator), sign up, new password.
   The token lives in sessionStorage, so closing the tab signs you out. Passwords are never kept. */
(() => {
  const N = Nova, KEY = 'novaStoreToken', subs = new Set();
  const esc = N.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let token = null; try { token = sessionStorage.getItem(KEY); } catch { }
  const keep = t => { token = t; try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { } };
  // every call answers with an object; a server that is down is an answer too
  const api = async (path, body) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try {
      const r = await fetch(N.CFG.api + '/api/' + path, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Store-Token': token } : {}) }, body: JSON.stringify(body || {}) });
      const d = await r.json().catch(() => null); if (r.status === 401 && token) { keep(null); tell(); return { ok: false, gone: true, error: 'You were signed out after a while. Sign in again.' }; }
      return d && ('error' in d || d.ok) ? d : { ok: false, error: 'The game server did not answer. Try again in a minute.' };
    } catch { return { ok: false, error: 'The game server cannot be reached right now. Try again in a minute.' }; } finally { clearTimeout(t); }
  };
  const tell = () => subs.forEach(f => f(token));

  let boot = null; const getBoot = async () => boot || (boot = await N.ask('/api/boot').then(b => b.ok ? b : null).catch(() => null)) || {};
  let box, mode = 'signin', held = {}, after = null;
  const F = {
    email: '<label class="field"><span>Email</span><input class="ctl" name="email" type="email" autocomplete="email" required maxlength="120"></label>',
    pass: (l, a, hint = '') => `<label class="field"><span>${l}${hint ? `<small>${hint}</small>` : ''}</span><input class="ctl" name="password" type="password" autocomplete="${a}" required maxlength="128"></label>`,
    again: '<label class="field"><span>And once more</span><input class="ctl" name="again" type="password" autocomplete="new-password" required maxlength="128"></label>',
    code: l => `<label class="field"><span>${l}</span><input class="ctl code" name="code" inputmode="numeric" autocomplete="one-time-code" required maxlength="6" pattern="[0-9 ]*"></label>`,
  };
  const open = () => N.CFG.signup !== false; // sign-up on the website, switched in config.js
  const M = {
    soon: { h: 'Coming soon', say: 'You cannot make an account on the website yet. The Discord hears first when it opens.', f: () => '', b: 'Join the Discord', more: () => [['signin', 'I have an account']],
      go: () => { window.open(N.CFG.discord, '_blank', 'noopener'); return {}; } },
    signin: { h: 'Sign in', say: 'Use the same email and password as in the game.', f: () => F.email + F.pass('Password', 'current-password'), b: 'Sign in', more: b => [open() && b.signup && ['signup', 'Make an account'], b.reset && ['reset', 'Forgot your password?']],
      go: async v => { const r = await api('login', { email: v.email, password: v.password }); if (r.ok) return welcome(r); if (r.totp) { held = { email: v.email, password: v.password }; return show('totp'); } return r; } },
    totp: { h: 'One more code', say: 'Open your authenticator app and type the six digits. A recovery code works too.', f: () => '<label class="field"><span>Code</span><input class="ctl code" name="totp" autocomplete="one-time-code" required maxlength="12" autocapitalize="characters"></label>', b: 'Sign in', more: () => [['signin', 'Start again']],
      go: async v => { const r = await api('login', { ...held, totp: v.totp.trim() }); if (r.ok) { held = {}; return welcome(r); } return r; } },
    signup: { h: 'Make an account', say: 'This is your account for the game, the store and the forum.', b: 'Make my account', more: () => [['signin', 'I have an account']],
      f: () => `<label class="field"><span>Name in game<small>only letters</small></span><input class="ctl" name="name" autocomplete="nickname" required minlength="3" maxlength="32"></label>${F.email}<div class="pair">${F.pass('Password', 'new-password', '6 or more')}${F.again}</div><label class="field"><span>Who invited you?<small>optional</small></span><input class="ctl" name="referrer" inputmode="numeric" maxlength="8" value="${esc(N.store.get('ref') || '')}" placeholder="Their Nova ID" aria-describedby="refsay"></label><p class="hint" id="refsay" role="status">${N.store.get('refName') ? `${esc(N.store.get('refName'))} gets the credit and you get a starter kit.` : 'They get the credit and you get a starter kit.'}</p>`,
      go: async v => { if (v.name.trim().length < 3) return { error: 'Your name needs at least three letters.' }; if (!/^[a-z][a-z'-]*(\s+[a-z][a-z'-]*){0,2}$/i.test(v.name.trim())) return { error: 'Use only letters in your name, for example Ann Lee.' }; if (v.password.length < 6) return { error: 'The password needs at least six characters.' }; if (v.password !== v.again) return { error: 'The two passwords are not the same.' };
        held = { email: v.email, password: v.password, name: v.name.trim(), referrer: (v.referrer || '').replace(/\D/g, '') }; const b = await getBoot(), r = await api('public/' + (b.verifySignup ? 'signup/request' : 'signup'), held); if (!r.ok) return r; if (b.verifySignup) return show('verify'); return made(r); } },
    verify: { h: 'Check your email', say: () => `We sent six digits to ${esc(held.email)}. Look in spam if they have not arrived.`, f: () => F.code('The six digits'), b: 'Finish', more: () => [['signup', 'Use another email']],
      go: async v => { const r = await api('public/signup/verify', { email: held.email, code: v.code.replace(/\D/g, ''), name: held.name, referrer: held.referrer }); return r.ok ? made(r) : r; } },
    reset: { h: 'New password', say: 'Type your email and we send you six digits.', f: () => F.email, b: 'Send the code', more: () => [['signin', 'Back to sign in']],
      go: async v => { const r = await api('public/reset/request', { email: v.email }); if (!r.ok) return r; held = { email: v.email }; return show('code'); } },
    code: { h: 'Check your email', say: () => `If ${esc(held.email)} has an account, six digits are on their way. Look in spam too.`, f: () => F.code('The six digits'), b: 'Continue', more: () => [['reset', 'Send it again']],
      go: async v => { const r = await api('public/reset/verify', { email: held.email, code: v.code.replace(/\D/g, '') }); if (!r.ok) return r; held.token = r.token; return show('fresh'); } },
    fresh: { h: 'Pick a new password', say: 'It replaces the old one in the game as well.', f: () => F.pass('New password', 'new-password', 'at least 6 characters') + F.again, b: 'Save it', more: () => [],
      go: async v => { if (v.password.length < 6) return { error: 'The password needs at least six characters.' }; if (v.password !== v.again) return { error: 'The two passwords are not the same.' }; const r = await api('public/reset/complete', { token: held.token, password: v.password }); if (!r.ok) return r; const e = held.email; held = {}; N.toast('Password saved. Sign in with the new one.'); return show('signin', e); } },
  };
  const made = async () => { const h = held; held = {}; N.store.set('ref', null); N.store.set('refName', null); const r = await api('login', { email: h.email, password: h.password }); if (r.ok) return welcome(r, 'Your account is ready. See you on the street.'); N.toast('Your account is ready. Sign in with it.'); return show('signin', h.email); };
  const welcome = (r, say) => { keep(r.token); box.close(); N.toast(say || 'You are signed in.'); N.sign?.flare(); tell(); const f = after; after = null; f?.(); };

  const show = async (m, email) => {
    if (!open() && (m === 'signup' || m === 'verify')) m = 'soon';
    mode = m; const b = await getBoot(), d = M[m], more = d.more(b).filter(Boolean), say = typeof d.say === 'function' ? d.say() : d.say;
    box.innerHTML = `<button class="shut" aria-label="Close"><i></i><i></i></button><div class="swap"><h2 id="acct-h">${d.h}</h2><p class="say">${say}</p><form novalidate>${d.f()}<p class="oops" role="alert"></p><button class="btn">${d.b}</button></form>${more.length ? `<div class="more-ways">${more.map(([k, t]) => `<button class="link" data-m="${k}">${t}</button>`).join('')}</div>` : ''}${m === 'signin' && !(open() && b.signup) ? `<p class="hint">${esc(open() && b.signupClosed || 'New accounts on the website are coming soon.')}</p>` : ''}<p class="hint">The <a class="link" href="terms.html">terms</a> and the <a class="link" href="privacy.html">privacy policy</a> apply to your account.</p></div>`;
    if (email) box.querySelector('[name=email]').value = email; box.querySelector('input')?.focus();
  };
  const make = () => {
    box = document.createElement('dialog'); box.className = 'acct'; box.setAttribute('aria-labelledby', 'acct-h'); document.body.append(box);
    box.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) return show(m.dataset.m, box.querySelector('[name=email]')?.value); if (e.target.closest('.shut')) box.close(); });
    box.addEventListener('mousedown', e => { if (e.target === box) { const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close(); } });
    box.addEventListener('close', () => { box.innerHTML = ''; held = {}; if (!token) after = null; });
    let idT; box.addEventListener('input', e => { if (e.target.name !== 'referrer') return; clearTimeout(idT); const id = e.target.value.replace(/\D/g, ''), s = box.querySelector('#refsay'); if (!id) { s.textContent = 'They get the credit and you get a starter kit.'; return; } idT = setTimeout(async () => { const r = await N.ask('/api/public/referrer?id=' + id).catch(() => null); if (!s.isConnected || !r) return; s.textContent = r.ok ? `${r.name} gets the credit and you get a starter kit.` : r.error || 'Nobody has that Nova ID.'; }, 450); });
    box.addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target, btn = f.querySelector('.btn'), oops = f.querySelector('.oops'); if (btn.classList.contains('busy')) return; oops.textContent = '';
      const bad = [...f.elements].find(i => i.required && !i.value.trim()) || [...f.elements].find(i => i.type === 'email' && !i.validity.valid); const stop = (t, i) => { oops.textContent = t; f.classList.remove('shake'); f.offsetWidth; f.classList.add('shake'); if (i) { i.setAttribute('aria-invalid', true); i.focus(); } };
      f.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid')); if (bad) return stop(bad.value.trim() ? 'That email does not look right.' : 'Fill this in first.', bad);
      btn.classList.add('busy'); const r = await M[mode].go(Object.fromEntries(new FormData(f))); if (f.isConnected) { btn.classList.remove('busy'); if (r?.error) stop(r.error); }
    });
  };
  N.account = {
    api, esc, get token() { return token; }, on: f => { subs.add(f); f(token); }, boot: getBoot,
    open: (m = 'signin', then) => { if (!box) make(); after = then || null; if (!box.open) { box.innerHTML = '<div style="min-height:320px"></div>'; box.showModal(); } show(m); },
    leave: async () => { await api('logout'); keep(null); tell(); N.toast('You are signed out.'); },
  };
})();
