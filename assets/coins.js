/* The pile: real 3D coins that drop and leave as the amount changes. Free coins are in your gang's colour, or silver where that would look like gold. */
window.NovaCoins = cv => {
  const G = G3, gl = G.start(cv); if (!gl) return null; const { lerp, clamp } = G, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, SEG = 56, MAX = 170;
  // one coin, turned on a lathe: raised rim, soft edges
  const prof = [[0, .07, 0, 1], [.80, .07, 0, 1], [.84, .098, -.5, .87], [.95, .098, 0, 1], [1, .06, .8, .6], [1, -.06, .8, -.6], [.95, -.098, 0, -1], [.84, -.098, -.5, -.87], [.80, -.07, 0, -1], [0, -.07, 0, -1]], v = [];
  for (let s = 0; s < SEG; s++) for (let i = 0; i < prof.length - 1; i++) { const q = (p, a) => { const [r, z, nr, nz] = p; return [r * Math.cos(a), r * Math.sin(a), z, nr * Math.cos(a), nr * Math.sin(a), nz]; }, a = s / SEG * Math.PI * 2, b = (s + 1) / SEG * Math.PI * 2, A = q(prof[i], a), B = q(prof[i], b), C = q(prof[i + 1], a), D = q(prof[i + 1], b); v.push(...A, ...C, ...B, ...B, ...C, ...D); }
  const ENV = `uniform vec3 lit;vec3 env(vec3 d){vec3 c=mix(vec3(.012,.013,.016),vec3(.07,.075,.09),clamp(d.z*.5+.5,0.,1.));float a=atan(d.y,d.x);
    c+=vec3(1.,.93,.82)*2.3*smoothstep(.22,.60,d.z)*smoothstep(1.5,.3,abs(a+1.7));c+=vec3(1.,.96,.9)*.55*smoothstep(.2,.9,d.z);c+=lit*3.2*exp(-pow((d.z-.30)*9.,2.))*smoothstep(1.5,.5,abs(a-.35));c+=vec3(.55,.68,1.)*.8*exp(-pow((d.z-.55)*4.,2.))*smoothstep(1.1,.2,abs(a-2.7));return c;}`;
  const C = G.prog(gl, `in vec3 pos,nor;in vec4 at;in vec4 spin;uniform mat4 cam;uniform float flip;out vec3 p,n,w;out float kind;
    void main(){float a=spin.x,b=spin.y,s=at.w;vec3 q=pos,m=nor;mat3 Z=mat3(cos(a),sin(a),0.,-sin(a),cos(a),0.,0.,0.,1.),X=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));p=q;kind=spin.z;w=Z*X*q*s+at.xyz;n=Z*X*m;gl_Position=cam*vec4(w.xy,w.z*flip,1.);}`,
    `in vec3 p,n,w;in float kind;uniform vec3 eye,gang;uniform float flip;${ENV}out vec4 o;
    float star(vec2 p){const vec2 a=vec2(.809016994,-.587785252),b=vec2(-.809016994,-.587785252);p.x=abs(p.x);p-=2.*max(dot(a,p),0.)*a;p-=2.*max(dot(b,p),0.)*b;p.x=abs(p.x);p.y-=.56;vec2 e=.42*vec2(.587785252,.809016994)-vec2(0.,1.);float h=clamp(dot(p,e)/dot(e,e),0.,.56);return length(p-e*h)*sign(p.y*e.x-p.x*e.y);}
    float hgt(vec2 p){return smoothstep(.022,-.022,star(p));}
    void main(){vec3 N=normalize(n),V=normalize(eye-w);float r=length(p.xy),face=step(.05,abs(p.z))*step(r,.80);
      if(face>.5){vec2 q=p.xy*vec2(1.,sign(p.z)),e=vec2(.012,0.);vec2 g=vec2(hgt(q+e.xy)-hgt(q-e.xy),hgt(q+e.yx)-hgt(q-e.yx));N=normalize(N-vec3(g*.55,0.)*sign(p.z)*vec3(1.,sign(p.z),1.));N=normalize(N+vec3(sin(r*150.)*.018*p.xy/max(r,.01),0.));}
      if(r>.97){float a=atan(p.y,p.x);N=normalize(N+vec3(-sin(a),cos(a),0.)*sin(a*60.)*.30);}
      vec3 R=reflect(-V,N),gold=mix(vec3(1.,.60,.17),gang,kind);float lift=face>.5?hgt(p.xy*vec2(1.,sign(p.z))):1.;gold*=face>.5?mix(.50,1.12,lift):1.;float fr=pow(1.-max(dot(N,V),0.),4.);
      vec3 c=env(R)*mix(gold,vec3(1.),fr*.6)+gold*(.07+.34*max(dot(N,normalize(vec3(-.4,-.7,.8))),0.))+gold*lit*.10*max(dot(N,normalize(vec3(.9,.3,.2))),0.);
      c*=mix(.42,1.,smoothstep(-.10,.05,p.z*sign(N.z+.3)));if(flip<0.)c*=.55*exp(-w.z*.55);
      c=pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));o=vec4(c,1.);}`);
  const F = G.prog(gl, `out vec2 g;uniform mat4 cam;uniform vec2 mid;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;g=mid+q*30.;gl_Position=cam*vec4(g,0.,1.);}`,
    `in vec2 g;uniform vec3 bg,eye,lit;uniform vec4 pile[24];uniform vec2 mid;out vec4 o;float h(vec2 a){return fract(sin(dot(a,vec2(12.98,78.23)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float wet=smoothstep(.38,.62,ns(g*.33+3.)*.65+ns(g*.9)*.35),far=smoothstep(4.,17.,length(g-mid)),sh=1.;for(int i=0;i<24;i++){if(pile[i].z<=0.)break;float d=length(g-pile[i].xy);sh*=1.-.8*smoothstep(1.75,.8,d)*min(1.,pile[i].z*2.);}
      vec3 c=bg*mix(1.25,.7,wet)*mix(.45,1.,sh)+lit*.11*exp(-length(g-mid-vec2(5.,2.))*.24);c=mix(c,bg,far);o=vec4(c,mix(mix(.90,.50,wet),1.,max(far,1.-sh)));}`);
  const vao = gl.createVertexArray(), none = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  for (const [k, o] of [['pos', 0], ['nor', 12]]) { const l = C.a(k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, o); }
  const ib = gl.createBuffer(), inst = new Float32Array(MAX * 8); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); for (const [k, o] of [['at', 0], ['spin', 16]]) { const l = C.a(k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(l, 1); } gl.bindVertexArray(null);
  // where the stacks stand: a loose honeycomb, filled from the middle
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spots = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const x = (a + b / 2) * 2.14, y = b * 1.86; spots.push([x + (rnd() - .5) * .16, y + (rnd() - .5) * .16, Math.hypot(x - .3, y + .2)]); } spots.sort((a, b) => a[2] - b[2]);
  const CAP = [7, 10, 5, 12, 8, 6, 11, 9, 5, 13, 7, 10, 6, 9, 8, 12, 5, 10, 7, 9, 6, 8, 5, 6], HOME = []; CAP.forEach((n, s) => { for (let k = 0; k < n; k++) HOME.push({ s, x: spots[s][0] + (rnd() - .5) * .11, y: spots[s][1] + (rnd() - .5) * .11, z: .1 + k * .198, a: rnd() * 6.3 }); });
  const coins = []; let want = 0, free = 0, yaw = -.5, spinv = 0, drag = null, dist = 9, tz = .6, cx = 0, cy = 0, W, H, gang = [.93, .92, .88], lit = [1, .6, .2];
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, yaw]; spinv = 0; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!drag) return; const y = drag[1] - (e.clientX - drag[0]) * .008; spinv = (y - yaw) * 30; yaw = y; }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { drag = null; });
  const color = () => { const c = getComputedStyle(document.documentElement).getPropertyValue('--c'), g = G.rgb(c).map(v => v ** 2.2); lit = g; gang = !['', 'vagos'].includes(document.documentElement.dataset.gang || '') ? g.map(v => Math.min(1, v * 1.15 + .02)) : [.92, .91, .88]; }; color(); addEventListener('nova:side', color); Nova.on(color);
  const BG = G.rgb('#121317');
  G.loop(cv, dt => {
    const [pw, ph] = G.fit(cv, gl, 1.75); W = cv.clientWidth; H = cv.clientHeight; if (!pw) return; if (!drag) { spinv *= Math.exp(-dt * 2.4); yaw += (spinv + (calm ? 0 : .10)) * dt; }
    let live = coins.filter(c => !c.gone).length, lag = 0; while (live < want && coins.length < MAX) { coins.push({ i: live, h: calm ? 0 : 7 + rnd() * 1.5, v: 0, t: -lag, k: rnd() * 6.3, s: 1, tip: calm ? 0 : .5 + rnd() * .6 }); live++; lag += Math.min(.05, .9 / (want + 1)); }
    if (live > want) { const out = coins.filter(c => !c.gone).sort((a, b) => b.i - a.i).slice(0, live - want); out.forEach((c, n) => { c.gone = 1; c.t = -n * Math.min(.02, .4 / out.length); }); }
    const piles = new Float32Array(24 * 4), hs = new Float32Array(24); let n = 0, far = 0, tall = 0, mx = 0, my = 0, m = 0;
    for (let j = coins.length - 1; j >= 0; j--) {
      const c = coins[j], o = HOME[c.i]; c.t += dt; if (c.gone) { if (c.t > 0) { c.h += dt * 9; c.s -= dt * 4.2; } if (c.s <= 0 || calm) { coins.splice(j, 1); continue; } }
      else if (c.t > 0 && (c.h > 0 || c.v)) { c.v -= 26 * dt; c.h += c.v * dt; if (c.h <= 0) { c.h = 0; c.v = c.v < -1.6 ? -c.v * .26 : 0; c.tip *= .35; if (!c.v) c.tip = 0; } }
      if (c.t <= 0 && !c.gone && c.h > 0) continue; const q = n * 8, wob = c.tip * Math.min(1, c.h * .8); inst.set([o.x, o.y, o.z + c.h, Math.max(0, c.s), o.a + wob * c.t * 3, wob * Math.sin(c.t * 11 + c.k), c.i >= want - free ? 1 : 0, 0], q); n++;
      if (c.h < 1) { if (hs[o.s] < 1) { piles.set([o.x, o.y, 1 - c.h, 0], o.s * 4); hs[o.s] = 1; } } if (!c.gone) { far = Math.max(far, Math.hypot(o.x, o.y)); tall = Math.max(tall, o.z); mx += o.x; my += o.y; m++; }
    }
    // stacks fill from the middle, so the list of shadows has no holes
    const A = W / H, k = 1 - Math.exp(-dt * 2.6), fov = .5, need = (far + 1.5 + tall * .55) / Math.tan(fov / 2) / Math.min(1, A * .92) * .86 + 1.7; dist += (Math.max(5.4, need) - dist) * k; tz += (tall * .36 + .12 - tz) * k; cx += ((m ? mx / m : 0) - cx) * k; cy += ((m ? my / m : 0) - cy) * k;
    const up = .46, eye = [cx + Math.sin(yaw) * Math.cos(up) * dist, cy - Math.cos(yaw) * Math.cos(up) * dist, tz + Math.sin(up) * dist], cam = G.mul(G.persp(fov, A, .5, 90), G.look(eye, [cx, cy, tz + dist * .045]).m);
    gl.clearColor(...BG, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.subarray(0, Math.max(8, n * 8)));
    const draw = f => { gl.useProgram(C.p); gl.bindVertexArray(vao); gl.uniformMatrix4fv(C.u.cam, false, cam); gl.uniform1f(C.u.flip, f); gl.uniform3fv(C.u.eye, f < 0 ? [eye[0], eye[1], -eye[2]] : eye); gl.uniform3fv(C.u.gang, gang); gl.uniform3fv(C.u.lit, lit); gl.drawArraysInstanced(gl.TRIANGLES, 0, v.length / 6, n); };
    if (n) draw(-1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(F.p); gl.bindVertexArray(none); gl.uniformMatrix4fv(F.u.cam, false, cam); gl.uniform3fv(F.u.bg, BG); gl.uniform3fv(F.u.lit, lit); gl.uniform2f(F.u.mid, cx, cy); gl.uniform4fv(F.u.pile, piles); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); if (n) draw(1);
  });
  return {
    set: (total, bonus) => { const f = a => a <= 1000 ? a / 100 : 10 + Math.pow(a / 1000 - 1, .72) * 6.1; want = Math.min(HOME.length, MAX - 20, Math.max(1, Math.round(f(total)))); free = bonus ? Math.max(1, Math.round(want * bonus / total)) : 0; },
    jump: () => { if (!calm) coins.forEach(c => { if (!c.gone) { c.v = 5 + rnd() * 4; c.h = .01; c.tip = .7; } }); },
  };
};
