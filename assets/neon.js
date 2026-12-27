/* The opening screen: a wet street in the rain, lit by a neon star with one point for each gang.
   Every light was rendered on its own (see neon/neon.py), so the page mixes them live: a lamp burns as bright
   as its gang's week and flares when the gang makes a kill. On scroll the door opens and you drive in: what is behind it is a picture handed over by garage.js. */
window.NovaNeon = (cv, opt = {}) => {
  const G = G3, gl = G.start(cv, { antialias: false }); if (!gl) throw Error('no webgl2');
  const { lerp, clamp, step } = G, ORDER = ['ballas', 'families', 'vagos', 'marabunta', 'bloods'], TUBE = ['#a032e8', '#12e060', '#ffb400', '#1e7bff', '#ff1f1a'], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 800;
  const STAR = /*star*/[[[0.65092,0.28589],[0.61605,0.20727],[0.64893,0.02828],[0.68445,0.20881]],[[0.65397,0.28983],[0.68445,0.20881],[0.79162,0.21258],[0.70669,0.32445]],[[0.65287,0.29611],[0.70669,0.32445],[0.7416,0.51018],[0.65177,0.3957]],[[0.64914,0.29605],[0.65177,0.3957],[0.56274,0.50944],[0.59536,0.32273]],[[0.64793,0.28973],[0.59536,0.32273],[0.50657,0.20618],[0.61605,0.20727]]], DOOR = /*door*/[[0.08517,0.35931],[0.32291,0.36236],[0.3198,0.70665],[0.07777,0.70852]], CAR = [.535, .59, .935, .835];
  // from the picture to the door: 0..1 across, 0..1 down (column by column, as WebGL wants it)
  const homo = q => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, a1 = x1 - x2, a2 = x3 - x2, a3 = x0 - x1 + x2 - x3, b1 = y1 - y2, b2 = y3 - y2, b3 = y0 - y1 + y2 - y3, D = a1 * b2 - a2 * b1, g = (a3 * b2 - a2 * b3) / D, h = (a1 * b3 - a3 * b1) / D, m = [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1], [a, b, c, d, e, f, i, j, k] = m; return [e * k - f * j, f * i - d * k, d * j - e * i, c * j - b * k, a * k - c * i, b * i - a * j, b * f - c * e, c * d - a * f, a * e - b * d]; };
  const P = G.prog(gl, `out vec2 t;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);t=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}`,
    `in vec2 t;uniform sampler2D street,lamps1,lamps2,lamps3,depth,film;uniform vec2 fit,at,sway,px,fc,fs;uniform mat3 dm;uniform vec3 col[5],ink;uniform float lamp[5],word,beam,sky,door,flash,time,rain,open,go,shown,tall,head;out vec4 o;
    vec3 dec(vec3 c){return pow(c,vec3(3.4))*6.;}float h(vec2 a){return fract(sin(dot(a,vec2(12.98,78.23)))*43758.5);}
    float drops(vec2 q,float s,float sp){q.x+=q.y*.05;q*=vec2(s*2.4,s*.16);q.y-=time*sp;vec2 i=floor(q),f=fract(q);float r=h(i);return step(.72,r)*smoothstep(.10,.0,abs(f.x-.2-.6*h(i+3.)))*smoothstep(0.,.25,f.y)*smoothstep(1.,.45,f.y);}
    vec2 rings(vec2 g){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 q=g*(k==0?1.:1.7)+float(k)*7.3,i=floor(q),f=fract(q)-.5;float r=h(i+float(k)*31.),a=fract(time*(.55+.3*r)+r*9.);f-=(vec2(h(i+5.),h(i+9.))-.5)*.5;float d=length(f),w=(d-a*.42)*34.;s+=normalize(f+1e-4)*sin(w)*exp(-w*w*.12)*(1.-a)*step(.35,h(i+floor(time*(.55+.3*r)+r*9.)));}return s;}
    vec3 pic(vec2 q,float l){return pow(textureLod(film,(q-fc)/fs+.5,l).rgb,vec3(2.2));}
    vec3 tone(vec3 c){return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));}
    void main(){vec2 q=(t-.5)*fit+at;q.y=abs(q.y);float d=textureLod(depth,q,0.).r;for(int i=0;i<3;i++)d=mix(d,texture(depth,q+sway*(.72-d)).r,.8);q+=sway*(.72-d);
      vec3 u=dm*vec3(q,1.);vec2 e=u.xy/u.z;vec2 aa=fwidth(e);vec2 in2=smoothstep(-aa,aa,e)*smoothstep(-aa,aa,1.-e);float way=in2.x*in2.y,edge=1.-open,gap=way*smoothstep(edge-aa.y,edge+aa.y,e.y);
      float road=smoothstep(.735,.80,q.y),near=1./max(q.y-.655,.03);vec2 k=q;k.x+=(sin(q.y*210.-time*2.1+sin(q.x*37.)*2.)*.0011*(.4+.6*sin(q.x*23.+time*.7)))*road*rain;k+=rings(vec2((q.x-.5)*near*2.6,near*3.2))*road*rain*vec2(.0022,.0034);
      // the curtain runs up into its box
      vec2 lift=k;lift.y+=open*(DH);vec2 c1=mix(k,lift,step(.5,way)*(1.-smoothstep(edge-aa.y,edge+aa.y,e.y)));
      vec3 a=dec(texture(lamps1,c1).rgb),b=dec(texture(lamps2,c1).rgb),g=dec(texture(lamps3,k).rgb),m=pow(texture(street,c1).rgb,vec3(2.6))*6.;float L[5];L[0]=a.r;L[1]=a.g;L[2]=a.b;L[3]=b.r;L[4]=b.g;
      vec3 c=m*sky*.40+vec3(.62,.74,1.)*g.b*flash;c+=g.r*ink*word+vec3(max(g.r-2.2,0.))*.35*word;
      for(int i=0;i<5;i++){float l=L[i]*(1.+2.6*smoothstep(1.1,.0,L[i])*smoothstep(.0003,.006,L[i])*lamp[i])*smoothstep(.0,.0008,L[i]);c+=(l*col[i]+vec3(max(L[i]-2.6,0.))*.28)*lamp[i];}c+=b.b*vec3(1.,.93,.80)*beam;
      if(open>.001){vec2 back=vec2(q.x,2.*DB-q.y);vec3 spill=mix(pic(fc,6.5),pic(back,3.6),.65*road);c+=g.g*spill*(1.5*open);}
      // the heavy bar at the foot of the curtain
      float bar=way*smoothstep(edge-.032,edge-.028,e.y)*(1.-smoothstep(edge-aa.y,edge+aa.y,e.y))*step(.002,open);c=mix(c,c*.25+vec3(.012)+pic(q,6.)*.05,bar);
      if(gap>0.){vec3 f=pic(q,0.);float in3=mix(.55+.45*smoothstep(0.,.10,e.y-edge),1.,go);c=mix(c,f*1.25*in3,gap);}
      float wet=(1.-gap)*(1.-go);vec2 r2=t*vec2(px.x/px.y,1.);float r=drops(r2,34.,2.6)*.55+drops(r2+3.7,62.,2.1)*.35;c+=r*rain*wet*(.05+c*.55+flash*.05)*(1.-road*.6);
      c*=1.-smoothstep(.90,.995,q.y)*tall*(1.-gap);vec3 z=mix(tone(c),pow(textureLod(film,(q-fc)/fs+.5,0.).rgb,vec3(1.)),gap*smoothstep(.6,1.,go));z*=1.-.72*head*(1.-smoothstep(.0,.17,t.y));z=z*shown+(h(t*px+fract(time))-.5)*.018*(1.-go);o=vec4(z,1.);}`.replace('DH', ((DOOR[3]?.[1] || 0) - (DOOR[0]?.[1] || 0)).toFixed(4)).replace('DB', (((DOOR[2]?.[1] || 0) + (DOOR[3]?.[1] || 0)) / 2 + .012).toFixed(4)));
  const vao = gl.createVertexArray(), NAMES = ['street', 'lamps1', 'lamps2', 'lamps3', 'depth', 'film'], tex = {}; let left = 5;
  NAMES.forEach((k, i) => { tex[k] = G.texture(gl); if (k === 'film') return; const im = new Image(); im.decoding = 'async'; im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); left--; }; im.src = `assets/neon/${k}${small && k !== 'depth' ? '-s' : ''}.webp`; });
  // the film gets smaller copies of itself, for the light it throws on the road
  let next = null, had = false, F = [1, 1]; const roll = s => { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex.film); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); };
  { const im = new Image(); im.onload = () => had || roll(im); im.src = opt.poster; }

  const D0 = DOOR.map(p => p[0]), D1 = DOOR.map(p => p[1]), dw = Math.min(D0[1], D0[2]) - Math.max(D0[0], D0[3]), dh = Math.min(D1[2], D1[3]) - Math.max(D1[0], D1[1]), dc = [(D0[0] + D0[1] + D0[2] + D0[3]) / 4, (D1[0] + D1[1] + D1[2] + D1[3]) / 4], DM = new Float32Array(homo(DOOR)), hx = Math.max(...D0.map(x => Math.abs(x - dc[0]))), hy = Math.max(...D1.map(y => Math.abs(y - dc[1])));
  const lamp = new Float32Array(5), surge = new Float32Array(5), col = new Float32Array(TUBE.flatMap(c => G.rgb(c).map(v => v ** 2.2))), sign = [1, 1, 1], share = [1, 1, 1, 1, 1], start = [.75, .95, 1.2, 1.4, 1.65];
  let W = 1, H = 1, time = 0, on = 0, mx = 0, my = 0, sx = 0, sy = 0, hov = -1, mine = -1, dark = 0, beam = 0, p = 0, sp = 0, fit = [1, 1], at = [.5, .5], bolt = 14, told = false;
  const where = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / W - .5) * fit[0] + at[0], ((e.clientY - r.top) / H - .5) * fit[1] + at[1]]; }, hit = q => p > .05 ? -1 : STAR.findIndex(k => G.inside(k, ...q)), car = q => p < .05 && q[0] > CAR[0] && q[0] < CAR[2] && q[1] > CAR[1] && q[1] < CAR[3];
  const inside = q => sp > .68 ? [(q[0] - dc[0]) / F[0] + .5, (q[1] - dc[1]) / F[1] + .5] : null;
  const over = i => { if (i !== hov) { hov = i; opt.onHover?.(i < 0 ? null : ORDER[i]); } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; const q = e.target === cv ? where(e) : null, i = q ? hit(q) : -1, g = q && inside(q); cv.style.cursor = i >= 0 || (q && car(q)) || opt.onHall?.(g, false) ? 'pointer' : ''; over(i); }, { passive: true });
  document.addEventListener('pointerleave', () => over(-1));
  cv.addEventListener('click', e => { const q = where(e), i = hit(q), g = inside(q); if (g) opt.onHall?.(g, true); else if (i >= 0) { surge[i] = 1; opt.onPick?.(ORDER[i]); } else if (car(q)) { dark = +!dark; opt.onLights?.(!dark); } });

  const api = {
    scroll: v => { p = v; if (v > .05 && hov >= 0) over(-1); },
    scores: b => { const top = Math.max(...b.map(x => x.points)); ORDER.forEach((g, i) => { share[i] = top > 0 ? .42 + .83 * (b.find(x => x.id === g)?.points || 0) / top : 1; }); },
    side: id => { mine = ORDER.indexOf(id); },
    flare: id => { const i = ORDER.indexOf(id); if (i >= 0) surge[i] = 1; },
    film: s => { next = s; },
    // from the picture behind the door to the screen
    spot: (u, v) => [((u - .5) * F[0] + dc[0] - at[0]) / fit[0] * W + W / 2, ((v - .5) * F[1] + dc[1] - at[1]) / fit[1] * H + H / 2],
    storm: () => { bolt = 0; },
    state: () => ({ on, sp, left, lamp: [...lamp] }),
  };
  const draw = dt => {
    const [pw, ph] = G.fit(cv, gl, small ? 2 : 1.5); W = cv.clientWidth; H = cv.clientHeight; if (left) { gl.clearColor(.02, .022, .028, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    on += calm ? 99 : dt; time += calm ? 0 : dt; const k = 1 - Math.exp(-dt * 3); sx += (mx - sx) * k; sy += (my - sy) * k; sp += (p - sp) * (1 - Math.exp(-dt * 9)); if (Math.abs(p - sp) < 1e-4) sp = p;
    opt.onMove?.(sp); if (next && sp > .01) { roll(next); next = null; had = true; }
    // the camera: the whole street, then in through the garage
    const A = W / H, B = 16 / 9, tall = A < 1, open = G.io(clamp((sp - (tall ? .16 : .03)) / .40)), go = step(tall ? .42 : .24, .70, sp), pan = tall ? G.io(clamp((sp - .02) / .34)) : 0, z = .945;
    let f0 = A > B ? [z, z * B / A] : [z * A / B, z], a0 = [.5, A > B ? Math.min(.5, f0[1] / 2 + .012) : .5]; if (A < 1.45) a0[0] = clamp(.64, f0[0] / 2 + .02, 1 - f0[0] / 2 - .02); if (tall) { const w = Math.max(.325, .30 * A / .46); f0 = [w, w * B / A]; a0 = [lerp(.655, dc[0], pan), f0[1] / 2 - .015]; const s = lerp(1, Math.min(1, .97 / f0[1]), pan); f0 = [f0[0] * s, f0[1] * s]; a0[1] = lerp(a0[1], .5, pan); }
    const m = .93, f1 = dw / dh > A / B ? [dh * m * A / B, dh * m] : [dw * m, dw * m * B / A], e = go; fit = [f0[0] * Math.pow(f1[0] / f0[0], e), f0[1] * Math.pow(f1[1] / f0[1], e)]; const w = (f0[0] - fit[0]) / (f0[0] - f1[0]); at = [lerp(a0[0], dc[0], w), lerp(a0[1], dc[1], w)];
    R = opt.upright ? 81 / 256 : 1, fs = 2.01 * Math.max(Math.min(hx, Math.abs(at[0] - dc[0]) + fit[0] / 2) / R, Math.min(hy, Math.abs(at[1] - dc[1]) + fit[1] / 2)), dim = lerp(1, .55, open), wake = clamp(on * .9);
    // the lamps: struck one after another, then each as bright as its gang's week
    for (let i = 0; i < 5; i++) { const s = on - start[i], buzz = s < 0 ? 0 : s < .55 ? (Math.sin(s * 61 + i * 9) > .1 ? .9 : .08) * (s / .55) : 1, flick = !calm && Math.sin(time * 1.7 + i * 23) > .996 ? .55 : 1; surge[i] *= Math.exp(-dt * 1.6); const want = buzz * flick * (hov >= 0 ? i === hov ? 1.6 : .16 : mine >= 0 ? i === mine ? 1.45 : share[i] * .34 : share[i]) * dim + surge[i] * 1.5; lamp[i] += (want - lamp[i]) * (1 - Math.exp(-dt * (s < .7 ? 40 : surge[i] > .5 ? 24 : 9))); }
    F = [fs * R, fs];
    beam += ((on > 2.7 ? 1 : 0) * (1 - dark) - beam) * (1 - Math.exp(-dt * 12)); for (let i = 0; i < 3; i++) { const c = mine < 0 ? 1 : lerp(col[mine * 3 + i], 1, .10); sign[i] += (c - sign[i]) * (1 - Math.exp(-dt * 4)); }
    const w0 = on - .25, word = w0 < 0 ? 0 : w0 < .5 ? (Math.sin(w0 * 47) > 0 ? .85 : .12) : 1; if (!calm && on > 4 && (bolt -= dt) < -1.6) bolt = 26 + Math.random() * 22; const fl = bolt < 0 ? Math.sin(Math.PI * clamp(-bolt / 1.6)) ** 2 * .9 : 0; // a soft, far away flash; never a strobe
    gl.useProgram(P.p); gl.bindVertexArray(vao); NAMES.forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(P.u[n], i); }); const u = P.u, still = calm ? 0 : 1 - go;
    gl.uniform2fv(u.fit, fit); gl.uniform2fv(u.at, at); gl.uniform2f(u.sway, sx * -.030 * still, sy * -.014 * still); gl.uniform2f(u.px, pw, ph); gl.uniform2fv(u.fc, dc); gl.uniform2f(u.fs, fs * R, fs); gl.uniformMatrix3fv(u.dm, false, DM); gl.uniform3fv(u.col, col); gl.uniform3fv(u.ink, sign); gl.uniform1fv(u.lamp, lamp);
    for (const [n, x] of [['word', word * dim * (1 - .88 * step(.26, .44, sp))], ['beam', beam * 4.5 * dim], ['sky', wake * dim], ['flash', fl], ['time', time], ['rain', calm ? 0 : 1], ['open', open], ['go', go], ['shown', clamp(on * 1.6)], ['tall', tall ? 1 : 0], ['head', step(.18, .36, sp)]]) gl.uniform1f(u[n], x);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!told && on > .2) { told = true; opt.onReady?.(); }
  };
  api.loop = G.loop(cv, draw); return api;
};
