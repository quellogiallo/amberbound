// (fase 135) LA NATURA della scogliera e del menu: terreno, roccia e sentiero disegnati per bene, erba che si muove al
// vento, mare con onde fini, riflessi e schiuma sugli scogli, nuvole, stelle che tremolano, lucciole.
// Ogni pezzo riceve i colori dalla scena che lo usa: notte e luna gialla nel finale, tramonto nel menu.
// Senza WebGL 2 (telefoni vecchi) si usano solo le texture nuove: niente erba, mare e cielo come prima.
PZ.natura = (function () {
  const P = PZ.ps1, V3 = THREE.Vector3, tempo = { value: 0 };
  const gl2 = function () { return !!(PZ.grafica && PZ.grafica.gl2()); };

  // ---------- Rumore che si ripete senza giunte ----------
  function reticolo(n, seme) { const r = P.casuale(seme), a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); return a; }
  function strato(out, N, cx, cy, seme, peso, cresta) {        // un'ottava: cx x cy celle nell'immagine N x N
    const n = Math.max(cx, cy), G = reticolo(n, seme), X0 = new Int16Array(N), X1 = new Int16Array(N), XF = new Float32Array(N);
    for (let x = 0; x < N; x++) { const u = x / N * cx, i = Math.floor(u), f = u - i; X0[x] = i % cx; X1[x] = (i + 1) % cx; XF[x] = f * f * (3 - 2 * f); }
    for (let y = 0, k = 0; y < N; y++) {
      const v = y / N * cy, j = Math.floor(v); let g = v - j; g = g * g * (3 - 2 * g); const a = (j % cy) * n, b = ((j + 1) % cy) * n;
      for (let x = 0; x < N; x++, k++) { const f = XF[x], p = G[a + X0[x]] * (1 - f) + G[a + X1[x]] * f, q = G[b + X0[x]] * (1 - f) + G[b + X1[x]] * f; let w = p * (1 - g) + q * g; if (cresta) w = 1 - Math.abs(2 * w - 1); out[k] += w * peso; }
    }
  }
  function celle(N, n, seme) {                                   // sassi: distanza dal bordo tra una pietra e l'altra, e un tono per pietra
    const r = P.casuale(seme), px = new Float32Array(n * n), py = new Float32Array(n * n), to = new Float32Array(n * n), d = new Float32Array(N * N), t = new Float32Array(N * N);
    for (let i = 0; i < n * n; i++) { px[i] = 0.15 + r() * 0.7; py[i] = 0.15 + r() * 0.7; to[i] = r(); }
    for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k++) {
      const u = x / N * n, v = y / N * n, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, q = 0;
      for (let J = -1; J < 2; J++) for (let I = -1; I < 2; I++) { const c = ((j + J + n) % n) * n + (i + I + n) % n, dx = i + I + px[c] - u, dy = j + J + py[c] - v, e = dx * dx + dy * dy; if (e < a) { b = a; a = e; q = to[c]; } else if (e < b) b = e; }
      d[k] = Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) * 2.4); t[k] = q;
    }
    return { d: d, t: t };
  }
  const grigi = {};
  function grigio(tipo) {                                        // il rilievo di ogni superficie, da 0 a 1 (si calcola una volta)
    if (grigi[tipo]) return grigi[tipo];
    const N = gl2() ? 512 : 256, a = new Float32Array(N * N);
    if (tipo === 'roccia') { strato(a, N, 4, 9, 3, 0.4); strato(a, N, 7, 22, 4, 0.26, true); strato(a, N, 22, 40, 5, 0.18, true); strato(a, N, 70, 90, 6, 0.1); strato(a, N, 180, 180, 7, 0.08);
      const f = new Float32Array(N * N); strato(f, N, 5, 5, 8, 0.7, true); strato(f, N, 13, 13, 9, 0.3, true); for (let i = 0; i < a.length; i++) if (f[i] > 0.88) a[i] *= 1 - Math.min(0.75, (f[i] - 0.88) * 9); }   // le crepe
    else if (tipo === 'terra') { strato(a, N, 5, 5, 13, 0.34); strato(a, N, 13, 13, 14, 0.24); strato(a, N, 40, 40, 15, 0.2); strato(a, N, 110, 110, 16, 0.14); strato(a, N, 230, 230, 17, 0.12); }
    else { const c = celle(N, 26, 23), b = celle(N, 11, 25), f = new Float32Array(N * N); strato(f, N, 9, 9, 26, 0.6); strato(f, N, 120, 120, 27, 0.4);
      for (let i = 0; i < a.length; i++) { const s = c.d[i] * (0.45 + 0.55 * c.t[i]), g = b.t[i] > 0.72 ? Math.min(1, b.d[i] * 1.3) * (0.6 + 0.4 * b.t[i]) : 0; a[i] = 0.18 + Math.max(s * 0.55, g * 0.8) * (0.7 + 0.3 * f[i]) + (f[i] - 0.5) * 0.25; } }
    let mn = 9, mx = -9; for (let i = 0; i < a.length; i++) { if (a[i] < mn) mn = a[i]; if (a[i] > mx) mx = a[i]; } for (let i = 0; i < a.length; i++) a[i] = (a[i] - mn) / (mx - mn);
    return (grigi[tipo] = { N: N, a: a, bump: null });
  }
  function immagine(N, f) { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), I = g.createImageData(N, N); f(I.data); g.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t; }
  // la texture di una superficie: il rilievo colorato con la tavolozza (dal più scuro al più chiaro)
  function texture(tipo, colori) {
    const G = grigio(tipo), C = colori.map(function (c) { return [c >> 16, (c >> 8) & 255, c & 255]; }), lut = new Uint8Array(256 * 3), m = C.length - 1;
    for (let i = 0; i < 256; i++) { const u = Math.pow(i / 255, 1.05) * m, k = Math.min(m - 1, Math.floor(u)), f = u - k; for (let c = 0; c < 3; c++) lut[i * 3 + c] = C[k][c] * (1 - f) + C[k + 1][c] * f; }
    return immagine(G.N, function (d) { for (let i = 0, j = 0; i < G.a.length; i++, j += 4) { const v = Math.min(255, G.a[i] * 255 | 0) * 3; d[j] = lut[v]; d[j + 1] = lut[v + 1]; d[j + 2] = lut[v + 2]; d[j + 3] = 255; } });
  }
  function rilievo(tipo) { const G = grigio(tipo); return G.bump || (G.bump = immagine(G.N, function (d) { for (let i = 0, j = 0; i < G.a.length; i++, j += 4) { d[j] = d[j + 1] = d[j + 2] = G.a[i] * 255; d[j + 3] = 255; } })); }
  // il materiale: rilievo vero sotto la luce radente e macchie larghe, così il disegno non sembra ripetersi
  function superficie(tipo, colori, op, k) {
    const m = new THREE.MeshPhongMaterial(Object.assign({ map: texture(tipo, colori), flatShading: true, specular: 0x000000, shininess: 0 }, op || {}));
    if (!gl2()) return m;
    m.bumpMap = rilievo(tipo); m.bumpScale = k || 0.12;
    m.onBeforeCompile = function (sh) {
      sh.vertexShader = 'varying vec3 vWN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWN = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vWN;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' +
        'float maN = sin(vWN.x * 0.23 + 1.7 * sin(vWN.z * 0.17)) * sin(vWN.z * 0.29 + 1.3 * sin(vWN.x * 0.13)); diffuseColor.rgb *= 1.0 + 0.24 * maN; vec3 ma2 = texture2D(map, vUv * 0.23 + 0.37).rgb; diffuseColor.rgb *= 0.55 + 0.45 * clamp(ma2 / max(vec3(0.02), texture2D(map, vUv * 0.23 + 0.37, 9.0).rgb), 0.4, 1.8);');
    };
    m.customProgramCacheKey = function () { return 'natura'; };
    return m;
  }

  // ---------- Rumore per mare e nuvole: pendenze in R e G, nuvole in B e A ----------
  let texR = null;
  function rumore() {
    if (texR) return texR;
    const N = 256, a = new Float32Array(N * N), b = new Float32Array(N * N), c = new Float32Array(N * N);
    strato(a, N, 7, 7, 31, 0.4); strato(a, N, 15, 15, 32, 0.3); strato(a, N, 31, 31, 33, 0.2); strato(a, N, 60, 60, 34, 0.1);
    strato(b, N, 4, 4, 35, 0.46); strato(b, N, 9, 9, 36, 0.27); strato(b, N, 21, 21, 37, 0.16); strato(b, N, 50, 50, 38, 0.11); strato(c, N, 24, 24, 39, 0.6); strato(c, N, 70, 70, 40, 0.4);
    texR = immagine(N, function (d) { for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const dx = a[y * N + (x + 1) % N] - a[y * N + (x + N - 1) % N], dy = a[((y + 1) % N) * N + x] - a[((y + N - 1) % N) * N + x], j = i * 4; d[j] = 128 + dx * 900; d[j + 1] = 128 + dy * 900; d[j + 2] = b[i] * 255; d[j + 3] = 255; } });
    return texR;
  }

  // ---------- Il mare ----------
  // o: luce (direzione), luceCol, orizzonte, cima, fondo, nebbia, densita, costa(x, z) -> distanza dalla riva, forza
  const TRATTO = [-150, -200, 300, 340];                          // x0, z0, larghezza, profondità della mappa della riva
  function materialeMare(o) {
    const M = 160, riva = document.createElement('canvas'); riva.width = riva.height = M; const g = riva.getContext('2d'), I = g.createImageData(M, M);
    for (let y = 0, j = 0; y < M; y++) for (let x = 0; x < M; x++, j += 4) { const d = o.costa ? o.costa(TRATTO[0] + (x + 0.5) / M * TRATTO[2], TRATTO[1] + (y + 0.5) / M * TRATTO[3]) : 60; I.data[j] = I.data[j + 1] = I.data[j + 2] = Math.max(0, Math.min(255, d / 24 * 255)); I.data[j + 3] = 255; }
    g.putImageData(I, 0, 0); const tr = new THREE.CanvasTexture(riva); tr.flipY = false; tr.generateMipmaps = false; tr.minFilter = tr.magFilter = THREE.LinearFilter;
    const C = function (h) { return { value: new THREE.Color(h) }; };
    return new THREE.ShaderMaterial({
      uniforms: { uT: tempo, uR: { value: rumore() }, uRiva: { value: tr }, uL: { value: o.luce.clone().normalize() }, uLC: C(o.luceCol), uOr: C(o.orizzonte), uCi: C(o.cima), uFo: C(o.fondo), uNe: C(o.nebbia), uDe: { value: o.densita }, uFz: { value: o.forza || 1 }, uSc: C(o.schiuma), uTr: { value: new THREE.Vector4().fromArray(TRATTO) } },
      vertexShader: 'varying vec3 w; void main() { vec4 q = modelMatrix * vec4(position, 1.0); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
      fragmentShader: [
        'uniform float uT, uDe, uFz; uniform sampler2D uR, uRiva; uniform vec3 uL, uLC, uOr, uCi, uFo, uNe, uSc; uniform vec4 uTr; varying vec3 w;',
        'void main() {',
        ' vec3 v = cameraPosition - w; float di = length(v); v /= di; vec2 p = w.xz;',
        ' vec2 n = (texture2D(uR, p * 0.021 + uT * vec2(0.006, 0.004)).rg - 0.502) * 1.3 + (texture2D(uR, p * 0.063 + uT * vec2(-0.011, 0.013)).rg - 0.502) + (texture2D(uR, p * 0.19 + uT * vec2(0.026, -0.021)).rg - 0.502) * 0.8;',
        ' vec3 gN = normalize(cross(dFdx(w), dFdy(w)) + vec3(1e-9)); if (gN.y < 0.0) gN = -gN;',
        ' vec3 N = normalize(vec3(n.x, 1.0, n.y) * vec3(0.9 / (1.0 + di * 0.004), 1.0, 0.9 / (1.0 + di * 0.004)) + vec3(gN.x, 0.0, gN.z) * 0.55);',
        ' vec3 r = reflect(-v, N); r.y = abs(r.y); float f = 0.025 + 0.8 * pow(1.0 - clamp(dot(N, v), 0.0, 1.0), 4.5);',
        ' vec3 cielo = mix(uOr, uCi, pow(clamp(r.y, 0.0, 1.0), 0.45)); vec3 c = mix(uFo, cielo, f);',
        // la scia della luce: tanti scintillii sulle creste e un velo largo, mai una striscia piena
        ' float s = clamp(dot(r, uL), 0.0, 1.0); c += uLC * uFz * (1.5 * pow(s, 420.0) + 0.42 * pow(s, 70.0) + 0.075 * pow(s, 10.0));',
        // schiuma: linee che vengono verso la riva e un bordo mosso contro gli scogli
        ' vec2 q = (p - uTr.xy) / uTr.zw; float d = q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture2D(uRiva, q).r * 24.0 : 24.0; float z = texture2D(uR, p * 0.05 + uT * 0.004).b, z2 = texture2D(uR, p * 0.17 - uT * 0.01).b;',
        ' float sc = smoothstep(1.7, 0.2, d + (z - 0.5) * 3.0 + 0.5 * sin(uT * 0.9 + z * 9.0)); float on = sin(d * 1.15 + uT * 0.8 + z * 7.0); sc += smoothstep(0.8, 1.0, on) * smoothstep(13.0, 3.0, d) * 0.55; sc *= smoothstep(0.32, 0.62, z2 + 0.18 * sc);',
        ' c = mix(c, uSc, clamp(sc, 0.0, 1.0) * 0.8);',
        ' float ne = 1.0 - exp(-uDe * uDe * di * di); c = mix(c, uNe, ne); gl_FragColor = vec4(c, 1.0);',
        '}'].join('\n'),
      extensions: { derivatives: true }
    });
  }

  // ---------- Le nuvole, sopra il gradiente del cielo ----------
  // o: luce (direzione), scuro, chiaro (il bordo verso la luce), quanto (0..1), soglia
  function nuvole(m, o) {
    if (!gl2()) return;
    m.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, { uT: tempo, uR: { value: rumore() }, uL: { value: o.luce.clone().normalize() }, uNs: { value: new THREE.Color(o.scuro) }, uNc: { value: new THREE.Color(o.chiaro) } });
      sh.vertexShader = 'varying vec3 vD;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = position;');
      sh.fragmentShader = 'uniform float uT; uniform sampler2D uR; uniform vec3 uL, uNs, uNc; varying vec3 vD;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + [
        'vec3 dN = normalize(vD); if (dN.y > 0.0) { vec2 qN = dN.xz / (dN.y + 0.16) * 0.11; float aN = texture2D(uR, qN + uT * vec2(0.0009, 0.0004)).b * 0.62 + texture2D(uR, qN * 2.7 + uT * vec2(-0.0013, 0.0009)).b * 0.38;',
        'vec2 vL = normalize(uL.xz / (max(uL.y, 0.0) + 0.16) * 0.11 - qN + 1e-5) * 0.018; float bN = texture2D(uR, qN + vL + uT * vec2(0.0009, 0.0004)).b * 0.62 + texture2D(uR, (qN + vL) * 2.7 + uT * vec2(-0.0013, 0.0009)).b * 0.38;',
        'float cN = smoothstep(' + o.soglia.toFixed(3) + ', ' + (o.soglia + 0.2).toFixed(3) + ', aN) * smoothstep(0.0, 0.1, dN.y) * ' + o.quanto.toFixed(3) + '; float viN = clamp(dot(dN, uL), 0.0, 1.0); float luN = clamp(0.5 + (aN - bN) * 5.0, 0.0, 1.0) * (0.16 + 0.95 * pow(viN, 5.0));',
        'diffuseColor.rgb = mix(diffuseColor.rgb, uNs + uNc * luN, cN); diffuseColor.rgb += uNc * 0.08 * pow(viN, 14.0) * smoothstep(0.0, 0.12, dN.y); }'].join('\n'));
    };
    m.customProgramCacheKey = function () { return 'nuvole' + o.soglia + o.quanto; };
  }

  // ---------- Stelle che tremolano ----------
  function stelle(pos, colore, forza, evita) {                   // evita: direzione della luna, le stelle non le stanno addosso
    if (evita) { const e = evita.clone().normalize(), v = new V3(); for (let i = 0; i < pos.length; i += 3) if (v.set(pos[i], pos[i + 1], pos[i + 2]).normalize().dot(e) > 0.965) pos[i + 1] = -500; }
    const n = pos.length / 3, a = new Float32Array(n), r = P.casuale(5); for (let i = 0; i < n; i++) a[i] = Math.pow(r(), 4);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: tempo, c: { value: new THREE.Color(colore) }, k: { value: forza }, h: PZ.natura_h },
      vertexShader: 'attribute float a; uniform float uT, h; varying float v; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); v = (0.3 + 0.9 * a) * (0.72 + 0.28 * sin(uT * (1.0 + a * 3.0) + position.x)); gl_PointSize = h * (0.0026 + 0.0065 * a); }',
      fragmentShader: 'uniform vec3 c; uniform float k; varying float v; void main() { vec2 p = gl_PointCoord - 0.5; float d = length(p) * 2.0; float s = max(0.0, 1.0 - d); gl_FragColor = vec4(c * k * v * s * s * 1.6, 1.0); }' });
    const s = new THREE.Points(g, m); s.frustumCulled = false; s.renderOrder = -9; return s;
  }

  // ---------- L'erba: ciuffi al vento, folti a chiazze, mai sul sentiero ----------
  // o: quanti, zona [x0, x1, z0, z1], quota(x, z), libero(x, z) -> 0..1 (probabilità), colori [base, punta], luce (colore controluce), alto
  function erba(scena, o) {
    if (!gl2()) return null;
    const r = P.casuale(o.seme || 71), pos = [], col = [], b = new THREE.Color(o.colori[0]), pt = new THREE.Color(o.colori[1]), c = new THREE.Color();
    for (let k = 0; k < 7; k++) {                                // un ciuffo: sette fili curvi
      const a = k / 7 * 6.283 + r() * 0.6, d = 0.03 + r() * 0.09, h = 0.6 + r() * 0.4, pie = 0.12 + r() * 0.26, w = 0.016 + r() * 0.012, X = Math.cos(a), Z = Math.sin(a), sx = -Z * w, sz = X * w;
      const P0 = [X * d, 0, Z * d], P1 = [X * (d + pie * 0.32), h * 0.55, Z * (d + pie * 0.32)], P2 = [X * (d + pie), h, Z * (d + pie)];
      [[P0, -1, 0], [P0, 1, 0], [P1, 0.75, 0.5], [P0, -1, 0], [P1, 0.75, 0.5], [P1, -0.75, 0.5], [P1, -0.75, 0.5], [P1, 0.75, 0.5], [P2, 0, 1]].forEach(function (q) { pos.push(q[0][0] + sx * q[1], q[0][1], q[0][2] + sz * q[1]); c.copy(b).lerp(pt, q[2]); col.push(c.r, c.g, c.b); });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map(function (v, i) { return i % 3 === 1 ? 1 : 0; }), 3));
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uT = tempo; sh.uniforms.uCl = { value: new THREE.Color(o.luce) };
      sh.vertexShader = 'uniform float uT; varying float vA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = position.y; vec2 oE = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float raE = sin(uT * 0.7 + oE.x * 0.16 + oE.y * 0.11), fE = uT * 2.1 + oE.x * 0.9 + oE.y * 0.7; transformed.xz += vA * vA * (0.13 + 0.1 * raE) * vec2(sin(fE) + 0.8 * raE, 0.6 * cos(fE * 0.8));');
      sh.fragmentShader = 'uniform vec3 uCl; varying float vA;\n' + sh.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb *= 0.35 + 0.65 * smoothstep(0.0, 0.5, vA); gl_FragColor.rgb += uCl * vA * vA;\n#include <fog_fragment>');
    };
    m.customProgramCacheKey = function () { return 'erba'; };
    // a strisce lungo z: quelle fuori dallo schermo non vengono disegnate
    const n = Math.round(o.quanti * (PZ.grafica.telefono() ? 0.7 : 1)), F = 12, fette = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), p = new V3(), su = new V3(0, 1, 0);
    for (let i = 0; i < F; i++) fette.push([]);
    let k = 0; for (let t = 0; t < n * 16 && k < n; t++) {
      const x = o.zona[0] + r() * (o.zona[1] - o.zona[0]), z = o.zona[2] + r() * (o.zona[3] - o.zona[2]), f = o.libero(x, z); if (r() > f) continue;
      const a = (o.alto || 0.45) * (0.55 + r() * 0.75) * (0.6 + 0.4 * f); p.set(x, o.quota(x, z) - 0.09, z); q.setFromAxisAngle(su, r() * 6.283); s.set(a * 1.25, a, a * 1.25); k++;
      fette[Math.min(F - 1, Math.floor((z - o.zona[2]) / (o.zona[3] - o.zona[2]) * F))].push(M.compose(p, q, s).clone());
    }
    fette.forEach(function (L) {
      if (!L.length) return; const gg = new THREE.BufferGeometry(); for (const k in g.attributes) gg.setAttribute(k, g.attributes[k]);
      const I = new THREE.InstancedMesh(gg, m, L.length), b = new THREE.Box3(), c = new V3(); L.forEach(function (e, i) { I.setMatrixAt(i, e); b.expandByPoint(c.setFromMatrixPosition(e)); });
      gg.boundingSphere = b.expandByScalar(1).getBoundingSphere(new THREE.Sphere()); I.instanceMatrix.needsUpdate = true; scena.add(I);
      // da lontano bastano meno ciuffi: diminuiscono piano piano con la distanza, senza scatti
      const z0 = b.min.z, z1 = b.max.z, tutti = L.length; I.onBeforeRender = function (r, sc, cam) { const z = cam.position.z, d = Math.max(0, z0 - z, z - z1); I.count = Math.max(1, Math.round(tutti * Math.max(0.16, Math.min(1, 1.15 - d / 34)))); };
    });
  }
  function alone(r, g, b) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), G = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) { const u = i / 10; G.addColorStop(u, 'rgba(' + r + ',' + g + ',' + b + ',' + Math.pow(1 - u, 2.2).toFixed(3) + ')'); } x.fillStyle = G; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

  // ---------- Lucciole (o pulviscolo controluce) ----------
  function lucciole(scena, punti, colore, misura, forza) {
    if (!gl2()) return null;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(punti, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: tempo, c: { value: new THREE.Color(colore) }, mi: { value: misura }, k: { value: forza }, h: PZ.natura_h },
      vertexShader: 'uniform float uT, mi, h; varying float v; void main() { vec3 p = position + vec3(0.7 * sin(uT * 0.31 + position.z * 3.0), 0.35 * sin(uT * 0.43 + position.x * 5.0), 0.7 * cos(uT * 0.27 + position.x * 2.0)); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; v = pow(0.5 + 0.5 * sin(uT * 1.3 + position.x * 17.0 + position.z * 9.0), 3.0); gl_PointSize = clamp(h * mi / max(0.1, -q.z), 1.5, h * 0.05); }',
      fragmentShader: 'uniform vec3 c; uniform float k; varying float v; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, s = max(0.0, 1.0 - d); gl_FragColor = vec4(c * k * v * (s * s * 0.6 + smoothstep(0.7, 0.95, s) * 1.2), 1.0); }' });
    const s = new THREE.Points(g, m); s.frustumCulled = false; s.renderOrder = 6; scena.add(s); return s;
  }
  // una roccia sfaccettata ma irregolare, al posto del sasso a venti facce
  function sasso(seme) {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, h = P.hash, S = seme || 0, v = new V3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.17 * Math.sin(v.x * 3.1 + S) * Math.sin(v.y * 2.7 + S * 2) + 0.1 * Math.sin(v.z * 6 + v.x * 4 + S) + (h(v.x + S, v.y, v.z) - 0.5) * 0.12; let y = v.y * k; y = Math.round(y * 5) / 5 * 0.35 + y * 0.65; p.setXYZ(i, v.x * k, y, v.z * k); }
    g.computeVertexNormals(); return g;
  }
  function passo(t) { tempo.value = t % 2000; PZ.natura_h.value = PZ.grafica.dim ? PZ.grafica.dim.h : 960; }
  PZ.natura_h = { value: 960 };
  return { texture: texture, superficie: superficie, materialeMare: materialeMare, nuvole: nuvole, stelle: stelle, erba: erba, lucciole: lucciole, sasso: sasso, alone: alone, strato: strato, immagine: immagine, rumore: rumore, tempo: tempo, passo: passo, gl2: gl2 };
})();
