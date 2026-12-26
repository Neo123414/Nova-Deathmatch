/* A very small 3D kit for the Nova site: matrices, shaders, shapes. No library, z is up. */
window.G3 = (() => {
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const look = (eye, at) => { const f = norm(sub(at, eye)), r = norm(cross(f, [0, 0, 1])), u = cross(r, f); return { r, u, f, m: new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]) }; };
  // where a point lands on the canvas, in css pixels; w < 0 means behind the camera
  const project = (m, p, w, h) => { const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], q = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(x / q * .5 + .5) * w, (.5 - y / q * .5) * h, q]; };
  const start = (canvas, opt) => canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', ...opt });
  const prog = (gl, vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); }
    return { p, u, a: k => gl.getAttribLocation(p, k) };
  };
  const mesh = (gl, pr, data, attrs) => {
    const vao = gl.createVertexArray(), size = attrs.reduce((s, a) => s + a[1], 0); let o = 0;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data instanceof Float32Array ? data : new Float32Array(data), gl.STATIC_DRAW);
    for (const [k, n] of attrs) { const l = pr.a(k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, size * 4, o * 4); } o += n; }
    gl.bindVertexArray(null); return { vao, n: data.length / size };
  };
  const texture = (gl, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
  const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
  const inside = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  // cuts any simple outline into triangles
  const ears = p => {
    const ix = p.map((_, i) => i), out = []; if (area(p) < 0) ix.reverse(); let guard = 0;
    const c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    while (ix.length > 3 && guard++ < 4000) {
      let cut = false;
      for (let i = 0; i < ix.length; i++) {
        const a = ix[(i + ix.length - 1) % ix.length], b = ix[i], d = ix[(i + 1) % ix.length], A = p[a], B = p[b], D = p[d];
        if (c(A, B, D) <= 0) continue;
        if (ix.some(k => k !== a && k !== b && k !== d && c(A, B, p[k]) >= 0 && c(B, D, p[k]) >= 0 && c(D, A, p[k]) >= 0)) continue;
        out.push(a, b, d); ix.splice(i, 1); cut = true; break;
      }
      if (!cut) ix.splice(0, 1);
    }
    if (ix.length === 3) out.push(...ix); return out;
  };
  const rgb = h => { h = h.trim().replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const out = x => 1 - Math.pow(1 - clamp(x), 4), io = x => { x = clamp(x); return x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
  // keeps a canvas sharp without asking a phone for more than it has
  const fit = (canvas, gl, cap = 1.75) => { const d = Math.min(devicePixelRatio || 1, cap), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); return [w, h]; };
  // runs draw(dt, t) only while the element is on screen
  const loop = (el, draw) => { let on = false, id = 0, last = 0; const f = t => { id = 0; if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; draw(dt, t / 1000); id = requestAnimationFrame(f); }; new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on && !id) { last = performance.now(); id = requestAnimationFrame(f); } }, { rootMargin: '60px' }).observe(el); return { get on() { return on; } }; };
  return { mul, sub, cross, dot, norm, persp, look, project, start, prog, mesh, texture, area, inside, ears, rgb, lerp, clamp, step, out, io, fit, loop };
})();
