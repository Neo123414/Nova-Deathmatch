/* The page behind an invite link: says who sent it, keeps their Nova ID for the sign-up, and opens that sign-up. */
(() => {
  const { $, store, ask, on, account } = Nova, asked = new URLSearchParams(location.search).get('ref') || '', id = /^\d{1,7}$/.test(asked) ? asked : store.get('ref'), who = $('[data-who]'), what = $('[data-what]'), say = $('.say'), btn = $('[data-join]'), game = $('[data-game]');
  let known = false, wait = 0; const soon = Nova.CFG.signup === false; // website accounts are switched in config.js
  const lost = t => { store.set('ref', null); store.set('refName', null); who.textContent = 'This invite does not work'; what.textContent = t + ' Ask your friend for a new link. You also have three days after joining to add them in game.'; };
  const look = async () => {
    if (known || !id || Date.now() < wait) return; wait = Date.now() + 9000;
    try { const r = await ask('/api/public/referrer?id=' + id); if (r.ok) { known = true; store.set('ref', r.novaId); store.set('refName', r.name); who.textContent = `${r.name} wants you in the crew`; } else if (/^Nobody/.test(r.error || '')) { known = true; lost(r.error); } } catch { }
  };
  if (id) {
    if (id !== store.get('ref')) { store.set('ref', id); store.set('refName', null); } // kept even while the server is off
    if (store.get('refName')) who.textContent = `${store.get('refName')} wants you in the crew`;
    const p = document.createElement('p'); p.textContent = soon ? `When you make your account, type Nova ID ${id} where it asks who invited you.` : `Signing up in the game instead? Type Nova ID ${id} where it asks who invited you.`; game.after(p);
  } else { who.textContent = 'Join the crew'; what.textContent = 'Friends of players start with this kit. Ask somebody who plays for their invite link, or type their Nova ID when you make your account.'; }
  if (soon) $('[data-soon]').hidden = false;
  let mine = false; const face = () => { btn.textContent = mine ? 'Play now' : soon ? 'Join the Discord' : 'Make my account'; };
  account.on(t => { mine = !!t; face(); if (mine) say.textContent = 'You have an account. Open the game and sign in with the same email.'; });
  on((d, s) => { if (s === 'on') look(); if (!mine && !soon) say.textContent = s === 'off' ? 'The server is off right now, so accounts have to wait. Your invite is saved on this device.' : ''; });
  btn.addEventListener('click', () => { if (mine) location.href = 'fivem://connect/' + Nova.CFG.connect; else if (soon) window.open(Nova.CFG.discord, '_blank', 'noopener'); else account.open('signup'); });
  look();
})();
