/* The neon sign over each page. Same street as the home page: every light was rendered on its own (neon/signs.py)
   and is mixed here. One letter is faulty. Click it. */
(() => {
  const N = Nova, cv = document.querySelector('.phero canvas'); if (!cv || !window.G3) return;
  const G = G3, { clamp, lerp } = G, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, page = cv.dataset.sign, flat = () => document.documentElement.classList.add('flat');
  const BOX = /*box*/{"store":{"word":[0.5401,0.3723,0.8427,0.5148],"bad":[0.7177,0.3732,0.7912,0.5139]},"forum":{"word":[0.5401,0.3843,0.8401,0.5148],"bad":[0.5838,0.3843,0.6547,0.5139]},"leaderboard":{"word":[0.5349,0.3824,0.8396,0.5148],"bad":[0.6469,0.3834,0.713,0.5139]},"rules":{"word":[0.5432,0.3713,0.8365,0.5148],"bad":[0.7656,0.3713,0.8365,0.5148]},"apply":{"word":[0.5469,0.3713,0.8365,0.5139],"bad":[0.6026,0.3723,0.6755,0.5139]},"appeal":{"word":[0.5354,0.388,0.8448,0.5139],"bad":[0.7312,0.3889,0.8063,0.5139]}}/*end*/, TUBE = { ballas: '#a032e8', families: '#12e060', vagos: '#ffb400', marabunta: '#1e7bff', bloods: '#ff1f1a', none: '#ff9a14' };
  N.sign = { flare() { } }; let gl, P; try { gl = G.start(cv, { antialias: false }); if (!gl) return flat();
  P = G.prog(gl, `out vec2 t;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);t=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}`,
    `in vec2 t;uniform sampler2D wall,sign,depth;uniform vec2 fit,at,sway,px;uniform vec3 col;uniform float word,bad,icon,sky,time,rain,shown;out vec4 o;
    float h(vec2 a){return fract(sin(dot(a,vec2(12.98,78.23)))*43758.5);}
    float drops(vec2 q,float s,float sp){q.x+=q.y*.05;q*=vec2(s*2.4,s*.16);q.y-=time*sp;vec2 i=floor(q),f=fract(q);float r=h(i);return step(.74,r)*smoothstep(.10,.0,abs(f.x-.2-.6*h(i+3.)))*smoothstep(0.,.25,f.y)*smoothstep(1.,.45,f.y);}
    vec2 rings(vec2 g){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 q=g*(k==0?1.:1.7)+float(k)*7.3,i=floor(q),f=fract(q)-.5;float r=h(i+float(k)*31.),a=fract(time*(.55+.3*r)+r*9.);f-=(vec2(h(i+5.),h(i+9.))-.5)*.5;float d=length(f),w=(d-a*.42)*34.;s+=normalize(f+1e-4)*sin(w)*exp(-w*w*.12)*(1.-a)*step(.35,h(i+floor(time*(.55+.3*r)+r*9.)));}return s;}
    void main(){vec2 q=(t-.5)*fit+at;q.y=clamp(q.y,.002,.998);float d=texture(depth,q).r;for(int i=0;i<3;i++)d=mix(d,texture(depth,q+sway*(.72-d)).r,.8);q+=sway*(.72-d);
      float road=smoothstep(.665,.72,q.y),near=1./max(q.y-.561,.03);vec2 k=q;k.x+=sin(q.y*210.-time*2.1+sin(q.x*37.)*2.)*.0011*(.4+.6*sin(q.x*23.+time*.7))*road*rain;k+=rings(vec2((q.x-.5)*near*2.6,near*3.2))*road*rain*vec2(.0022,.0034);
      vec3 c=pow(texture(wall,k).rgb,vec3(2.6))*6.*sky,s=pow(texture(sign,k).rgb,vec3(3.4))*6.;
      vec3 w=vec3(1.,.90,.76);c+=(s.r*col+max(s.r-2.6,0.)*.28)*word+(s.g*col+max(s.g-2.6,0.)*.28)*bad+(s.b*w+max(s.b-2.6,0.)*.2)*icon;
      vec2 r2=t*vec2(px.x/px.y,1.);float r=drops(r2,30.,2.6)*.55+drops(r2+3.7,56.,2.1)*.35;c+=r*rain*(.05+c*.5)*(1.-road*.6);
      c=pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));o=vec4(c*shown+(h(t*px+fract(time))-.5)*.018,1.);}`); } catch (e) { console.error(e); return flat(); }
  const vao = gl.createVertexArray(), tex = {}, SRC = { wall: 'wall', sign: page, depth: 'depth' }; let left = 3, W = 1, H = 1, on = 0, time = 0, mx = 0, my = 0, sx = 0, sy = 0, surge = 0, fixed = false, glow = 0, drop = 3, col = [0, 0, 0], fit = [1, 1], at = [.5, .5];
  Object.keys(SRC).forEach((k, i) => { tex[k] = G.texture(gl); const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); left--; }; im.src = `assets/signs/${SRC[k]}.webp`; });
  const want = () => G.rgb(TUBE[N.wears() || 'none']).map(v => v ** 2.2); col = want();
  const where = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / W - .5) * fit[0] + at[0], ((e.clientY - r.top) / H - .5) * fit[1] + at[1]]; }, inb = (b, [x, y]) => b && x > b[0] && x < b[2] && y > b[1] && y < b[3], B = BOX[page] || {};
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (e.target === cv) cv.style.cursor = inb(B.word, where(e)) ? 'pointer' : ''; }, { passive: true });
  cv.addEventListener('click', e => { const q = where(e); if (inb(B.bad, q)) { fixed = !fixed; surge = 1; N.toast(fixed ? 'You fixed the sign. The street says thanks.' : 'And it is broken again.'); } else if (inb(B.word, q)) surge = 1; });
  N.sign.flare = () => { surge = 1.6; };
  G.loop(cv, dt => {
    const [pw, ph] = G.fit(cv, gl, 1.5); W = cv.clientWidth; H = cv.clientHeight; if (left) { gl.clearColor(.043, .047, .059, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    on += calm ? 99 : dt; time += calm ? 0 : dt; const k = 1 - Math.exp(-dt * 3); sx += (mx - sx) * k; sy += (my - sy) * k; surge *= Math.exp(-dt * 1.7); const c2 = want(); col = col.map((v, i) => v + (c2[i] - v) * (1 - Math.exp(-dt * 4)));
    // the whole wall on a wide screen, just the sign on a phone; the sign always clears the menu
    const A = W / H, z = 16 / 9; let fx = clamp(lerp(.42, .97, (A - 1) / 1.1), .40, .97), fy = fx * z / A; if (fy > .96) { fx *= .96 / fy; fy = .96; } const mid = (B.word?.[0] + B.word?.[2]) / 2 || .688, top = clamp(.172 - 78 / H * fy - .035, .008, .99 - fy); fit = [fx, fy]; at = [clamp(mid, fx / 2 + .01, .99 - fx / 2), top + fy / 2];
    const start = (t0, f) => on < t0 ? 0 : on < t0 + .5 ? (Math.sin((on - t0) * f) > 0 ? .85 : .1) : 1, word = start(.25, 41), icon = start(.8, 33);
    // the faulty letter: a slow sag now and then, never a strobe
    if (!calm && !fixed && on > 2 && (drop -= dt) < 0) drop = 2.4 + Math.random() * 4; const sag = fixed || calm ? 1 : drop < .9 ? .16 + .1 * Math.sin(on * 9) : .92; glow += (sag * start(1.1, 23) - glow) * (1 - Math.exp(-dt * 13));
    gl.useProgram(P.p); gl.bindVertexArray(vao); Object.keys(SRC).forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(P.u[n], i); }); const u = P.u, s = 1 + surge * 1.3;
    gl.uniform2fv(u.fit, fit); gl.uniform2fv(u.at, at); gl.uniform2f(u.sway, calm ? 0 : sx * -.030, calm ? 0 : sy * -.014); gl.uniform2f(u.px, pw, ph); gl.uniform3fv(u.col, col);
    for (const [n, x] of [['word', word * 1.05 * s], ['bad', glow * 1.05 * s], ['icon', icon * .62 * s], ['sky', .42], ['time', time], ['rain', calm ? 0 : 1], ['shown', clamp(on * 1.6)]]) gl.uniform1f(u[n], x);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
})();
