/* The rules: a list that follows you, and a small test. Every answer comes from the rules above it. */
(() => {
  const { $, $$ } = Nova, links = $$('.law-nav a'), secs = links.map(a => $(a.getAttribute('href')));
  const mark = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .42) k = i; }); links.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }; addEventListener('scroll', mark, { passive: true }); mark();
  const Q = [
    ['You find a spot where nobody can shoot you, and you tell nobody.', false, 'That is an exploit. Report it and you get thanked. Use it quietly and you are banned when staff read the logs.'],
    ['You shoot a stranger in the street for no reason at all.', true, 'It is a deathmatch server. Killing people is the point.'],
    ['You tell a rival their aim is a disgrace to the whole neighbourhood.', true, 'Trash talk is fine. Making somebody stop playing is not.'],
    ['Your friend uses a wallhack, but only to look, never to shoot.', false, 'Any cheat is a permanent ban, first time, with no warning.'],
    ['You are muted for a day, so you play on your second account.', false, 'One account each. Dodging a punishment makes it longer.'],
    ['Staff made a call you think is wrong. You stop arguing and send an appeal.', true, 'Exactly right. The call stands in the moment, and the appeal is where it gets looked at again.'],
  ];
  const box = $('.case'), stars = $('.score'); let i = 0, right = 0; stars.innerHTML = Q.map(() => '<i class="star"></i>').join('');
  const ask = () => { const [t] = Q[i]; box.innerHTML = `<blockquote class="swap">${t}</blockquote><div class="ans swap"><div class="pick"><button class="btn" data-a="1">Fine</button><button class="btn dark" data-a="0">Not fine</button></div></div>`; };
  const answer = a => { const [, ok, why] = Q[i], hit = a === ok; right += hit; stars.children[i].className = 'star ' + (hit ? 'yes' : 'no'); const last = i === Q.length - 1; $('.ans', box).innerHTML = `<b>${hit ? 'Right' : 'No'}, that is ${ok ? 'fine' : 'not fine'}.</b><p>${why}</p><button class="btn dark" style="margin-top:20px" data-n>${last ? 'See how you did' : 'Next one'}</button>`; $('[data-n]', box).focus({ preventScroll: true }); };
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'), n = e.target.closest('[data-n]'); if (a) return answer(a.dataset.a === '1');
    if (n) { i++; if (i < Q.length) { ask(); $('[data-a]', box).focus({ preventScroll: true }); return; } box.innerHTML = `<blockquote class="swap">${right === Q.length ? 'Six out of six. You know the rules.' : `${right} out of ${Q.length}. Read the ones you missed again.`}</blockquote><div class="ans swap"><p>${right === Q.length ? 'Staff could use somebody like you.' : 'Nobody gets banned for a wrong answer here.'}</p><div class="pick" style="margin-top:20px"><button class="btn dark" data-again>Try again</button>${right === Q.length ? '<a class="btn" href="apply.html">Join the staff</a>' : ''}</div></div>`; if (right === Q.length) Nova.sign?.flare(); }
    if (e.target.closest('[data-again]')) { i = right = 0; $$('.star', stars).forEach(s => { s.className = 'star'; }); ask(); }
  }); ask();
})();
