// (fase 135) DI CHE COSA È FATTO IL SOTTERRANEO: cemento umido, pavimento bagnato con le pozze che specchiano la
// stanza e la lampadina, ombre morbide calcolate dalla lampadina, legno e ferro arrugginito.
//   const U = PZ.creaUmido({ MX, MURO, ALTO, lampada: Vector3, scatole: [[x0, x1, z0, z1, alto], ...] (4 in tutto) })
//   U.tex.muro / pav / legno / ruggine, U.muro(ripetizioneX, ripetizioneY), U.pavimento(), U.aggiorna(luce, rossa, x, z)
PZ.creaUmido = function (o) {
  const NA = PZ.natura, gl2 = NA.gl2(), N = gl2 ? 512 : 256, P = PZ.ps1;
  const rum = function (L) { const a = new Float32Array(N * N); L.forEach(function (q) { NA.strato(a, N, q[0], q[1], q[2], q[3], q[4]); }); return a; };
  // f(x, y, i) -> [rilievo, r, g, b]; fa insieme il disegno e il rilievo
  function piastra(f) {
    const h = new Float32Array(N * N), c = new Uint8Array(N * N * 3);
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const q = f(x / N, y / N, i); h[i] = q[0]; c[i * 3] = Math.max(0, Math.min(255, q[1])); c[i * 3 + 1] = Math.max(0, Math.min(255, q[2])); c[i * 3 + 2] = Math.max(0, Math.min(255, q[3])); }
    const t = NA.immagine(N, function (d) { for (let i = 0, j = 0; i < N * N; i++, j += 4) { d[j] = c[i * 3]; d[j + 1] = c[i * 3 + 1]; d[j + 2] = c[i * 3 + 2]; d[j + 3] = 255; } });
    if (gl2) t.userData = { bump: NA.immagine(N, function (d) { for (let i = 0, j = 0; i < N * N; i++, j += 4) { d[j] = d[j + 1] = d[j + 2] = Math.max(0, Math.min(255, h[i] * 255)); d[j + 3] = 255; } }) };
    return t;
  }
  const s = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const g1 = rum([[5, 5, 1, 0.4], [14, 14, 2, 0.3], [50, 50, 3, 0.18], [150, 150, 4, 0.12]]), g2 = rum([[3, 4, 6, 0.6], [9, 11, 7, 0.4]]), col = rum([[22, 2, 8, 0.6], [60, 3, 9, 0.4]]);
  const r = P.casuale(33), toni = []; for (let i = 0; i < 64; i++) toni.push(r());
  // muri: blocchi di cemento sfalsati (stessa misura di prima), umidità che cola, muffa vicino alle fughe
  const muro = piastra(function (u, v, i) {
    const R = Math.floor(v * 4), U = u * 2 + (R % 2 ? 0.5 : 0), C = Math.floor(U) % 2, fx = U - Math.floor(U), fy = v * 4 - R, dx = Math.min(fx, 1 - fx) * 0.75, dy = Math.min(fy, 1 - fy) * 0.375, d = Math.min(dx, dy) + (g1[i] - 0.5) * 0.016;
    const b = s(0.006, 0.026, d), to = 0.82 + 0.3 * toni[R * 2 + C], n = g1[i], cola = s(0.55, 0.78, col[i]) * 0.55, muffa = s(0.5, 0.72, g2[i]) * (0.35 + 0.65 * (1 - s(0, 0.06, d)));
    const L = (0.42 + 0.75 * n) * to * (0.3 + 0.7 * b) * (1 - cola);
    return [b * (0.62 + 0.38 * n) - cola * 0.1, L * (76 - 30 * muffa), L * (76 - 12 * muffa), L * (66 - 36 * muffa)];
  });
  // pavimento: lastre grandi, consumate, con le fughe nere
  const pav = piastra(function (u, v, i) {
    const X = u * 2, Y = v * 2, fx = X - Math.floor(X), fy = Y - Math.floor(Y), d = Math.min(fx, 1 - fx, fy, 1 - fy) * 0.75 + (g1[i] - 0.5) * 0.014, b = s(0.004, 0.022, d), n = g1[i], to = 0.85 + 0.28 * toni[20 + Math.floor(X) + 2 * Math.floor(Y)];
    const L = (0.36 + 0.85 * n) * to * (0.25 + 0.75 * b) * (1 - 0.35 * s(0.5, 0.75, g2[i]));
    return [b * (0.55 + 0.45 * n), L * 84, L * 78, L * 66];
  });
  const vena = rum([[3, 60, 11, 0.5], [6, 130, 12, 0.3], [2, 20, 13, 0.2]]);
  const legno = piastra(function (u, v, i) {
    const A = Math.floor(v * 4), f = v * 4 - A, d = Math.min(f, 1 - f), b = s(0.01, 0.06, d), n = vena[i], L = (0.4 + 0.85 * n) * (0.8 + 0.35 * toni[40 + A]) * (0.22 + 0.78 * b);
    return [b * (0.6 + 0.4 * n), L * 88, L * 56, L * 34];
  });
  const ruggine = piastra(function (u, v, i) { const m = s(0.42, 0.62, g1[i] * 0.7 + g2[i] * 0.3), n = g1[i], L = 0.55 + 0.7 * n; return [0.5 + 0.3 * m * n, L * (74 + 62 * m), L * (68 - 8 * m), L * (64 - 40 * m)]; });

  const U = { luce: { value: new THREE.Vector4(o.lampada.x, o.lampada.y, o.lampada.z, 2) }, rossa: { value: 0 }, rag: { value: new THREE.Vector2(9, 9) }, muro: { value: muro }, scat: { value: [] }, alte: { value: [] }, stanza: { value: new THREE.Vector3(o.MX, o.ALTO, o.MURO) } };
  for (let i = 0; i < 4; i++) { const q = o.scatole[i] || [90, 90, 90, 90, 0]; U.scat.value.push(new THREE.Vector4(q[0], q[1], q[2], q[3])); U.alte.value.push(q[4]); }
  const COMUNE = [
    'varying vec3 wU; uniform vec4 uLu; uniform float uRo; uniform vec2 uRg; uniform vec4 uSc[4]; uniform float uAl[4]; uniform vec3 uSt; uniform sampler2D uMu, uRu; uniform float uT;',
    // quanto un punto è in ombra rispetto alla lampadina: le casse e il ragazzo
    'float ombraU(vec3 p) { vec3 d = uLu.xyz - p; float o = 0.0; for (int i = 0; i < 4; i++) { vec3 a = vec3(uSc[i].x, 0.0, uSc[i].z), b = vec3(uSc[i].y, uAl[i], uSc[i].w), k = 1.0 / (d + vec3(1e-4)); vec3 u = (a - p) * k, v = (b - p) * k, mi = min(u, v), ma = max(u, v); float q = min(min(ma.x, ma.y), min(ma.z, 1.0)) - max(max(mi.x, mi.y), max(mi.z, 0.0)); o = max(o, smoothstep(0.0, 0.09, q)); }',
    ' vec2 s = d.xz * 0.7, q = uRg - p.xz; float t = clamp(dot(q, s) / max(1e-4, dot(s, s)), 0.0, 1.0); o = max(o, 0.9 * smoothstep(0.34, 0.08 + 0.06 * t, length(q - s * t)) * step(p.y, 0.1)); return o; }',
    'vec3 stanzaU(vec3 p, vec3 r) { vec3 k = (sign(r) * vec3(uSt.x, 0.0, uSt.z) - vec3(p.x, 0.0, p.z)) / (r + vec3(1e-5)); float ty = (uSt.y - p.y) / max(r.y, 1e-4), t = min(min(k.x, k.z), ty); vec3 h = p + r * t; if (t == ty) return vec3(0.015, 0.013, 0.01); vec2 uv = vec2(k.x < k.z ? h.z : h.x, h.y) / 1.5; vec3 c = texture2D(uMu, uv, 1.0).rgb; float d = distance(h, uLu.xyz); return c * (0.35 + vec3(1.0, 0.8, 0.52) * uLu.w * 0.55 / (0.4 + d * d * 0.35) + vec3(0.5, 0.02, 0.01) * uRo * 0.3); }'].join('\n');
  function vesti(m, tipo) {
    if (!gl2) return m;
    m.onBeforeCompile = function (sh) {
      Object.assign(sh.uniforms, { uLu: U.luce, uRo: U.rossa, uRg: U.rag, uSc: U.scat, uAl: U.alte, uSt: U.stanza, uMu: U.muro, uRu: { value: NA.rumore() }, uT: NA.tempo });
      sh.vertexShader = 'varying vec3 wU;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nwU = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      const F = tipo === 'pav' ? [
        'float omU = ombraU(vec3(wU.x, 0.02, wU.z)); vec2 boU = uSt.xz - abs(wU.xz); float aoU = 0.45 + 0.55 * smoothstep(0.0, 0.7, min(boU.x, wU.z > 0.0 ? 9.0 : boU.y)); gl_FragColor.rgb *= aoU * (1.0 - 0.62 * omU);',
        // l'acqua: pozze nei punti bassi, un velo umido attorno
        'vec2 pcU = wU.xz; float cpU = max(max(1.0 - length((pcU - vec2(0.3, 1.7)) * vec2(0.85, 1.25)) / 1.05, 1.0 - length((pcU - vec2(-1.15, -1.45)) * vec2(1.0, 1.3)) / 0.85), max(1.0 - length((pcU - vec2(1.35, 0.15)) * vec2(1.0, 1.3)) / 0.6, 1.0 - length((pcU - vec2(-0.45, -0.35)) * vec2(0.9, 1.4)) / 0.75)); float aU = 0.4 + 0.32 * max(cpU, -0.4) + 0.5 * (texture2D(uRu, wU.xz * 0.17).b - 0.5) + 0.12 * (texture2D(uRu, wU.xz * 0.7).b - 0.5); float pzU = smoothstep(0.545, 0.585, aU), umU = smoothstep(0.4, 0.56, aU);',
        'vec2 onU = (texture2D(uRu, wU.xz * 0.5 + uT * vec2(0.012, 0.017)).rg - 0.502) * 0.09; vec3 viU = normalize(cameraPosition - wU), nU = normalize(vec3(onU.x, 1.0, onU.y)), reU = reflect(-viU, nU); reU.y = abs(reU.y);',
        'float frU = 0.3 + 0.7 * pow(1.0 - clamp(viU.y, 0.0, 1.0), 4.0); vec3 lpU = normalize(uLu.xyz - wU); float spU = clamp(dot(reU, lpU), 0.0, 1.0); vec3 luU = vec3(1.0, 0.76, 0.42) * uLu.w * (1.0 - omU) * (2.0 * pow(spU, 1500.0) + 0.24 * pow(spU, 45.0)) + vec3(1.0, 0.06, 0.03) * uRo * 0.12 * pow(clamp(dot(reU, normalize(vec3(0.5, 2.0, 1.4) - wU)), 0.0, 1.0), 40.0);',
        'gl_FragColor.rgb *= 1.0 - 0.3 * umU; gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.38 + (stanzaU(wU, reU) * 2.4 + vec3(0.03, 0.026, 0.03)) * frU + luU, pzU); gl_FragColor.rgb += luU * 0.1 * umU * (1.0 - pzU);',
        // il bordo della pozza prende un filo di luce
        'gl_FragColor.rgb += vec3(0.09, 0.07, 0.04) * uLu.w * smoothstep(0.53, 0.55, aU) * (1.0 - smoothstep(0.55, 0.575, aU)) * (1.0 - omU);'
      ] : [
        'float omU = ombraU(wU + vec3(0.0, 0.02, 0.0) + normalize(uLu.xyz - wU) * 0.06); vec2 boU = uSt.xz - abs(wU.xz); float anU = max(boU.x, wU.z > 0.0 ? 9.0 : boU.y); gl_FragColor.rgb *= (0.5 + 0.5 * smoothstep(0.0, 0.8, anU)) * (0.45 + 0.55 * smoothstep(0.0, 0.7, wU.y)) * (0.55 + 0.45 * smoothstep(0.0, 0.5, uSt.y - wU.y)) * (1.0 - 0.5 * omU);',
        // in basso il muro ha assorbito l'acqua: più scuro, con un orlo irregolare
        'float liU = 0.34 + 0.3 * texture2D(uRu, vec2(wU.x + wU.z, 0.3) * 0.21).b; gl_FragColor.rgb *= 1.0 - 0.35 * smoothstep(liU + 0.05, liU - 0.05, wU.y);'
      ];
      sh.fragmentShader = COMUNE + '\n' + sh.fragmentShader.replace('#include <fog_fragment>', F.join('\n') + '\n#include <fog_fragment>');
    };
    m.customProgramCacheKey = function () { return 'umido' + tipo; };
    return m;
  }
  const ripeti = function (t, a, b) { const q = t.clone(); q.needsUpdate = true; q.repeat.set(a, b); return q; };
  function fatto(t, a, b, k, op) {
    const m = gl2 ? new THREE.MeshPhongMaterial(Object.assign({ map: ripeti(t, a, b), specular: 0x2c281f, shininess: 26 }, op || {})) : new THREE.MeshLambertMaterial(Object.assign({ map: ripeti(t, a, b) }, op || {}));
    if (gl2) { m.bumpMap = t.userData.bump; m.bumpScale = k; } return m;                 // (il rilievo segue la ripetizione del disegno)
  }
  return {
    gl2: gl2, tex: { muro: muro, pav: pav, legno: legno, ruggine: ruggine },
    muro: function (a, b) { return vesti(fatto(muro, a, b, 0.03), 'muro'); },
    pavimento: function () { return vesti(fatto(pav, 3, 4.5, 0.022), 'pav'); },
    legno: function (a, b) { return fatto(legno, a || 1, b || 1, 0.02, gl2 ? { specular: 0x1c140c } : null); },
    ferro: function (op, a, b) { const m = fatto(ruggine, a || 1, b || 1, 0.008, Object.assign(gl2 ? { specular: 0x6a5a48, shininess: 40 } : {}, op || {})); return PZ.materia(m, 'metallo'); },
    aggiorna: function (l, ro, x, z) { U.luce.value.w = l; U.rossa.value = ro; U.rag.value.set(x, z); }
  };
};
