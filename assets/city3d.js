/* The war map: the real buildings and streets of Los Santos, with the turfs standing on them in their owners' colours. */
window.NovaCity = (canvas, opt) => {
  const G = G3, gl = G.start(canvas); if (!gl) return null;
  const { lerp, clamp } = G, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, CX = 100, CY = -1550, W2 = 2000, H2 = 1400, FREE = [.84, .83, .78];
  const ground = G.prog(gl, `uniform mat4 vp;out vec2 t,w;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);t=vec2(q.x,1.-q.y);w=(q*2.-1.)*vec2(${W2}.,${H2}.);gl_Position=vp*vec4(w,0.,1.);}`,
    `in vec2 t,w;uniform sampler2D tex;uniform vec2 at;uniform float far;out vec4 o;void main(){vec3 c=texture(tex,t).rgb*1.25;float f=smoothstep(far*.55,far,length(w-at));vec2 e=smoothstep(vec2(0.),vec2(.04,.05),min(t,1.-t));o=vec4(mix(vec3(.027,.031,.039),c,(1.-f)*e.x*e.y),1.);}`);
  const block = G.prog(gl, `in vec3 p;in vec4 n;in vec2 k;uniform mat4 vp;uniform float grow;out vec3 w;flat out vec4 vn;flat out vec2 vk;out float u;
    void main(){float d=clamp(grow*1.9-length(p.xy)/2100.-fract(vk.x*7.)*.0,0.,1.);d=1.-pow(1.-d,4.);w=vec3(p.xy,p.z*d);vn=n;vk=k;u=dot(p.xy,vec2(-n.y,n.x));gl_Position=vp*vec4(w,1.);}`,
    `in vec3 w;flat in vec4 vn;flat in vec2 vk;in float u;uniform vec4 turf[16];uniform vec2 at;uniform float far,time;out vec4 o;
    float h(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}
    void main(){int i=int(vk.y+.5);vec4 T=i<16?turf[i]:vec4(0.);float roof=vn.w;
      float lit=.55+.45*dot(vn.xyz,normalize(vec3(-.45,-.62,.62)));vec3 c=mix(vec3(.098,.094,.09),vec3(.155,.158,.175),roof)*lit*(.85+.3*vk.x);
      c=mix(c,T.rgb*(roof>.5?.52:.2)*(.75+.5*vk.x),T.a);
      if(roof<.5){vec2 g=vec2(u/3.6,w.z/3.7),f=fract(g),id=floor(g);float r=h(id+vk.x*91.),px=max(fwidth(g.x),fwidth(g.y));float on=step(.69,r)*step(.4,w.z);
        float s=smoothstep(.2,.28,f.x)*(1.-smoothstep(.74,.82,f.x))*smoothstep(.25,.33,f.y)*(1.-smoothstep(.7,.78,f.y));float a=mix(on*s,.09,smoothstep(.35,1.1,px));
        vec3 warm=mix(vec3(1.,.72,.34),vec3(.95,.9,.8),h(id*1.7+vk.x));warm=mix(warm,T.rgb*1.25+.12,T.a);c+=warm*a*(.55+.45*h(id+3.));}
      float f=smoothstep(far*.55,far,length(w.xy-at));o=vec4(mix(c,vec3(.027,.031,.039),f),1.);}`);
  const prism = G.prog(gl, `in vec3 p;in vec2 k;uniform mat4 vp;uniform float ht;out float z;out vec2 vk;out vec2 xy;void main(){z=p.z;vk=k;xy=p.xy;gl_Position=vp*vec4(p.xy,p.z*ht+1.2,1.);}`,
    `in float z;in vec2 vk,xy;uniform vec3 c;uniform float hot,war,time,flr;out vec4 o;void main(){float a;if(flr>.5)a=.34+.3*hot;else{a=(1.-z)*(.42+.3*hot);a+=smoothstep(.965,1.,z)*.9;}
      if(war>.5){float s=step(.5,fract((xy.x+xy.y)/46.-time*.55));a=flr>.5?mix(.2,.72,s):a*(.7+.5*s);}o=vec4(c,1.)*min(a,1.);}`);
  const cars = G.prog(gl, `in vec4 r;in vec3 k;uniform mat4 vp;uniform float time,size;out vec3 c;void main(){float L=length(r.zw-r.xy);float t=fract(k.x+time*k.y/L);if(k.z>.5)t=1.-t;vec2 d=(r.zw-r.xy)/L;vec2 q=mix(r.xy,r.zw,t)+vec2(-d.y,d.x)*(k.z>.5?-3.4:3.4);c=k.z>.5?vec3(1.,.22,.14):vec3(1.,.93,.78);gl_Position=vp*vec4(q,2.4,1.);gl_PointSize=clamp(size/gl_Position.w,1.6,7.);}`,
    `in vec3 c;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float a=1.-smoothstep(.2,.5,length(d));o=vec4(c,1.)*a;}`);
  const vao = gl.createVertexArray(), tex = G.texture(gl), small = innerWidth < 800; let blocks = null, traffic = null, turfs = [], colors = new Float32Array(64), raw = null, grow = 0, ready = false;

  const img = new Image(); img.onload = () => { const cap = gl.getParameter(gl.MAX_TEXTURE_SIZE); if (img.width > cap) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  img.src = `assets/ground${small ? '-s' : ''}.webp`;
  fetch('assets/city3d.bin').then(r => r.arrayBuffer()).then(b => { raw = new DataView(b); build(); });
  const build = () => {
    if (!raw) return; const d = raw, out = []; let o = 2; const n = d.getUint16(0, true);
    for (let i = 0; i < n; i++) {
      const c = d.getUint8(o), tone = d.getUint8(o + 1) / 255, h = d.getUint16(o + 2, true) / 10; o += 4; const p = []; let mx = 0, my = 0;
      for (let j = 0; j < c; j++, o += 4) { const x = d.getInt16(o, true) / 8, y = d.getInt16(o + 2, true) / 8; p.push([x, y]); mx += x / c; my += y / c; }
      let t = turfs.findIndex(z => G.inside(z.wide, mx, my)); if (t < 0 || t > 15) t = 99; const ccw = G.area(p) > 0 ? p : p.reverse();
      for (let j = 0; j < c; j++) { const a = ccw[j], e = ccw[(j + 1) % c], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, nx = (e[1] - a[1]) / l, ny = (a[0] - e[0]) / l; for (const [q, z] of [[a, 0], [e, 0], [e, h], [a, 0], [e, h], [a, h]]) out.push(q[0], q[1], z, nx, ny, 0, 0, tone, t); }
      const e = G.ears(ccw); for (const j of e) out.push(ccw[j][0], ccw[j][1], h, 0, 0, 1, 1, tone, t);
    }
    if (blocks) gl.deleteVertexArray(blocks.vao); blocks = G.mesh(gl, block, new Float32Array(out), [['p', 3], ['n', 4], ['k', 2]]);
    if (!traffic) { const m = d.getUint16(o, true), v = []; o += 2; for (let i = 0; i < m; i++, o += 10) { const r = [0, 2, 4, 6].map(j => d.getInt16(o + j, true) / 8), hw = d.getUint16(o + 8, true), L = Math.hypot(r[2] - r[0], r[3] - r[1]), cnt = Math.max(1, Math.round(L / (hw ? 42 : 90))); for (let j = 0; j < cnt; j++) for (const s of [0, 1]) v.push(...r, (j + Math.random()) / cnt, (hw ? 21 : 11) * (.8 + Math.random() * .4), s); } traffic = G.mesh(gl, cars, v, [['r', 4], ['k', 3]]); }
    if (!ready) { ready = true; opt.onReady?.(); }
  };

  /* ---------- turfs ---------- */
  const col = id => id && opt.colors[id] ? G.rgb(opt.colors[id]) : FREE; let sig = '';
  const api = {
    turfs(list, war) {
      const s = JSON.stringify(list.map(t => [t.id, t.poly])); const fresh = s !== sig; sig = s;
      if (fresh) turfs = list.map(t => { const poly = t.poly.map(p => [p[0] - CX, p[1] - CY]), c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]), wide = poly.map(p => [c[0] + (p[0] - c[0]) * 1.5, c[1] + (p[1] - c[1]) * 1.5]), v = []; const w = G.area(wide) > 0 ? wide : wide.slice().reverse(); w.forEach((a, i) => { const b = w[(i + 1) % w.length]; for (const [q, z] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) v.push(q[0], q[1], z, 0, 0); }); const walls = v.length / 5; for (const j of G.ears(w)) v.push(w[j][0], w[j][1], 0, 1, 0); return { id: t.id, c, wide, mesh: G.mesh(gl, prism, v, [['p', 3], ['k', 2]]), walls, col: FREE.slice(), hot: 0 }; });
      list.forEach((t, i) => { const z = turfs[i]; z.to = col(t.holder); z.held = !!t.holder; z.war = war?.zone === t.id || !!t.pushedBy; }); if (fresh) build();
    },
    hot(ids) { const s = new Set([].concat(ids || [])); turfs.forEach(t => { t.on = s.has(t.id); }); },
    fly(id) { const t = turfs.find(t => t.id === id); idle = 0; if (!t) { goal = home(); return; } goal = { x: t.c[0], y: t.c[1], d: small ? 760 : 640, el: .66, az: cam.az + .4 }; },
    zoom(f) { idle = 0; goal.d = clamp(goal.d * f, 260, 5200); }, get at() { return goal; },
  };

  /* ---------- camera ---------- */
  const home = () => { const a = (canvas.clientWidth || 1) / (canvas.clientHeight || 1); return { x: 60, y: 120, d: a < .8 ? 4600 : clamp(4550 / a, 2700, 4900), el: a < .8 ? 1.02 : .92, az: a < .8 ? 1.32 : 0 }; };
  let cam = null, goal = null, drag = null, idle = 9, W = 1, H = 1, vp = null, time = 0; const touches = new Map();
  canvas.addEventListener('pointerdown', e => { touches.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY, far: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch { } });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!drag) { if (e.pointerType === 'mouse') { const t = pick(x, y); canvas.style.cursor = t ? 'pointer' : 'grab'; opt.onHover?.(t); } return; }
    if (touches.size > 1) { const a = [...touches.values()], d0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); touches.set(e.pointerId, [e.clientX, e.clientY]); const b = [...touches.values()], d1 = Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]); if (d0 && d1) api.zoom(d0 / d1); drag.far = 99; return; }
    touches.set(e.pointerId, [e.clientX, e.clientY]); const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); if (drag.far < 5) return; idle = 0; canvas.style.cursor = 'grabbing';
    if (e.shiftKey || e.buttons === 2) { const k = goal.d / H, c = Math.cos(goal.az), s = Math.sin(goal.az); goal.x = clamp(goal.x - (dx * c + dy * s) * k, -W2, W2); goal.y = clamp(goal.y + (dy * c - dx * s) * k, -H2, H2); } else { goal.az += dx * .0055; if (e.pointerType === 'mouse') goal.el = clamp(goal.el + dy * .004, .28, 1.35); }
  });
  const end = e => { touches.delete(e.pointerId); if (!drag) return; const d = drag; drag = null; canvas.style.cursor = 'grab'; if (e.type === 'pointerup' && d.far < 6) { const r = canvas.getBoundingClientRect(), t = pick(e.clientX - r.left, e.clientY - r.top); opt.onPick?.(t); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('contextmenu', e => e.preventDefault());
  const pick = (x, y) => { if (!vp) return null; let best = null, bd = 1e9; for (const t of turfs) { const q = t.wide.map(p => G.project(vp, [p[0], p[1], 30], W, H)); if (q.every(p => p[2] > 0) && G.inside(q, x, y)) { const d = q[0][2]; if (d < bd) { bd = d; best = t.id; } } } return best; };

  const draw = dt => {
    const [pw, ph] = G.fit(canvas, gl, 1.5); W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return; if (!cam) { goal = home(); cam = { ...goal, d: goal.d * 1.4, az: goal.az - .7, el: goal.el + .25 }; if (calm) cam = { ...goal }; }
    time += calm ? 0 : dt; idle += dt; if (ready) grow = calm ? 1.6 : Math.min(1.6, grow + dt * .62); if (idle > 6 && !calm && !drag) goal.az += dt * .022;
    const k = 1 - Math.exp(-dt * (calm ? 60 : 3.2)); for (const c of ['x', 'y', 'd', 'el', 'az']) cam[c] += (goal[c] - cam[c]) * k;
    const e = Math.cos(cam.el) * cam.d, eye = [cam.x - Math.sin(cam.az) * e, cam.y - Math.cos(cam.az) * e, Math.sin(cam.el) * cam.d]; vp = G.mul(G.persp(.62, W / H, 8, 9000), G.look(eye, [cam.x, cam.y, 20]).m); const far = Math.max(1500, cam.d * 1.15), at = [cam.x, cam.y];
    turfs.forEach((t, i) => { for (let j = 0; j < 3; j++) t.col[j] += (t.to[j] - t.col[j]) * (1 - Math.exp(-dt * 3)); t.hot += ((t.on ? 1 : 0) - t.hot) * (1 - Math.exp(-dt * 9)); if (i < 16) colors.set([...t.col, t.held ? .8 + .2 * t.hot : .25 + .5 * t.hot], i * 4); });
    gl.clearColor(.027, .031, .039, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(ground.p); gl.uniformMatrix4fv(ground.u.vp, false, vp); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(ground.u.tex, 0); gl.uniform2fv(ground.u.at, at); gl.uniform1f(ground.u.far, far); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (blocks) { gl.useProgram(block.p); const u = block.u; gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform1f(u.grow, grow); gl.uniform4fv(u.turf, colors); gl.uniform2fv(u.at, at); gl.uniform1f(u.far, far); gl.uniform1f(u.time, time); gl.bindVertexArray(blocks.vao); gl.drawArrays(gl.TRIANGLES, 0, blocks.n); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (traffic && grow > .5) { gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(cars.p); gl.uniformMatrix4fv(cars.u.vp, false, vp); gl.uniform1f(cars.u.time, time); gl.uniform1f(cars.u.size, ph * 5.2); gl.bindVertexArray(traffic.vao); gl.drawArrays(gl.POINTS, 0, traffic.n); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    gl.useProgram(prism.p); gl.uniformMatrix4fv(prism.u.vp, false, vp); gl.uniform1f(prism.u.time, time); const rise = G.out(grow - .55);
    for (const t of turfs) { gl.uniform3fv(prism.u.c, t.col); gl.uniform1f(prism.u.hot, t.hot); gl.uniform1f(prism.u.war, t.war ? 1 : 0); gl.uniform1f(prism.u.ht, (46 + 60 * t.hot) * rise); gl.bindVertexArray(t.mesh.vao); gl.uniform1f(prism.u.flr, 1); gl.drawArrays(gl.TRIANGLES, t.walls, t.mesh.n - t.walls); gl.uniform1f(prism.u.flr, 0); gl.drawArrays(gl.TRIANGLES, 0, t.walls); }
    gl.depthMask(true);
    opt.onFrame?.(turfs.map(t => { const p = G.project(vp, [t.c[0], t.c[1], (60 + 60 * t.hot) * rise], W, H); return { id: t.id, x: p[0], y: p[1], z: p[2], on: p[2] > 0 && p[0] > -40 && p[0] < W + 40 && p[1] > 0 && p[1] < H + 60 }; }), cam.az);
  };
  api.loop = G.loop(canvas, draw); return api;
};
