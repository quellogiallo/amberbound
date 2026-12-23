// La cameretta della ragazza: stanza 5 x 5 metri, rosa, con dettagli gialli.
// (fase 134) RIFATTA: è notte. Tre luci: la lampada sul comodino (calda, fa ombre), la luna che entra dalla finestra e
// disegna i vetri sul pavimento (fredda, fa ombre), la pietra d'ambra. Mobili smussati, stoffe morbide (letto, tende,
// cuscini), texture nitide, polvere nella luce. Oggetti, posizioni, misure e collisioni sono quelli di prima.
// Il muro sud (verso la camera) non viene disegnato, così la camera dall'alto vede sempre dentro la stanza.
// Coordinate: x = destra/sinistra, y = altezza, z = profondità (la finestra è a nord, z = -2,5).
PZ.creaStanza = function (scena) {
  const V3 = THREE.Vector3;
  const gruppo = new THREE.Group();
  scena.add(gruppo);
  const colliders = [];      // scatole che il giocatore non può attraversare: {x0, x1, z0, z1}
  const L = 2.5, H = 2.6;    // mezzo lato della stanza, altezza dei muri

  // ---------- Aiuti ----------
  const NUOVA = !!(PZ.grafica && PZ.grafica.gl2()), KT = NUOVA ? (PZ.grafica.telefono() ? 0.75 : 1) : 0.4;
  // w e h sono le misure in cui si disegna; K = quanti pixel veri per ognuna di quelle unità
  function tex(w, h, disegna, ripX, ripY, K) {
    const c = document.createElement('canvas'); K = Math.max(1, Math.round((K || Math.max(4, 256 / Math.max(w, h))) * KT));
    c.width = Math.round(w * K); c.height = Math.round(h * K);
    const g = c.getContext('2d'); g.scale(K, K); disegna(g, w, h);
    const t = new THREE.CanvasTexture(c), p2 = function (n) { return (n & (n - 1)) === 0; };
    t.magFilter = THREE.LinearFilter; t.minFilter = NUOVA || (p2(c.width) && p2(c.height)) ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = 8;
    if (t.minFilter === THREE.LinearFilter) t.generateMipmaps = false;
    t.wrapS = t.wrapT = ripX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    if (ripX) t.repeat.set(ripX, ripY || ripX);
    return t;
  }
  const rs = PZ.ps1.casuale(2712);
  function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
  // liscio = superfici curve (stoffe, cuscini): sfumature continue invece di faccette. lucido = 0..1
  function M(colore, em, mappa, liscio, lucido) {
    const e = new THREE.Color(em || 0x000000); if (NUOVA) e.multiplyScalar(0.35);
    const sp = new THREE.Color(0xfff0dc).multiplyScalar(NUOVA ? (lucido || 0) : 0);
    return PZ.angoli(new THREE.MeshPhongMaterial({ color: colore, emissive: e, map: mappa || null, specular: sp, shininess: lucido ? 34 : 0, flatShading: !liscio, side: liscio === 2 ? THREE.DoubleSide : THREE.FrontSide }));
  }
  function lampada(colore, mappa) { return new THREE.MeshBasicMaterial({ color: colore, map: mappa || null }); }   // brilla da sola
  // scatola con gli spigoli smussati (prendono la luce, come nei mobili veri). uv: ogni faccia intera, come BoxGeometry
  const casse = {};
  function cassa(w, h, d) {
    const k = [w, h, d].map(function (v) { return v.toFixed(4); }).join(); if (casse[k]) return casse[k];
    const mn = Math.min(w, h, d); if (!NUOVA || mn < 0.012) return (casse[k] = new THREE.BoxGeometry(w, h, d));
    const q = Math.min(0.014, mn * 0.22), X = w / 2, Y = h / 2, Z = d / 2, P = [], U = [];
    const V = function (sx, sy, sz, a) { return [sx * (a === 0 ? X : X - q), sy * (a === 1 ? Y : Y - q), sz * (a === 2 ? Z : Z - q)]; };
    const tri = function (a, b, c) { // orienta verso l'esterno
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, m = [a, b, c];
      if (nx * (a[0] + b[0] + c[0]) + ny * (a[1] + b[1] + c[1]) + nz * (a[2] + b[2] + c[2]) < 0) { m[1] = c; m[2] = b; }
      const ax = Math.abs(nx) > Math.abs(ny) ? (Math.abs(nx) > Math.abs(nz) ? 0 : 2) : Math.abs(ny) > Math.abs(nz) ? 1 : 2;
      m.forEach(function (p) { P.push(p[0], p[1], p[2]); U.push(ax === 0 ? 0.5 + p[2] / d : 0.5 + p[0] / w, ax === 1 ? 0.5 + p[2] / d : 0.5 + p[1] / h); });
    };
    const quad = function (a, b, c, e) { tri(a, b, c); tri(a, c, e); }, S1 = [-1, 1];
    S1.forEach(function (s) {
      quad(V(s, -1, -1, 0), V(s, 1, -1, 0), V(s, 1, 1, 0), V(s, -1, 1, 0)); quad(V(-1, s, -1, 1), V(1, s, -1, 1), V(1, s, 1, 1), V(-1, s, 1, 1)); quad(V(-1, -1, s, 2), V(1, -1, s, 2), V(1, 1, s, 2), V(-1, 1, s, 2));
      S1.forEach(function (t) {
        quad(V(s, t, -1, 0), V(s, t, 1, 0), V(s, t, 1, 1), V(s, t, -1, 1)); quad(V(s, -1, t, 0), V(s, 1, t, 0), V(s, 1, t, 2), V(s, -1, t, 2)); quad(V(-1, s, t, 1), V(1, s, t, 1), V(1, s, t, 2), V(-1, s, t, 2));
        S1.forEach(function (u) { tri(V(s, t, u, 0), V(s, t, u, 1), V(s, t, u, 2)); });
      });
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    return (casse[k] = g);
  }
  function B(w, h, d, mat, x, y, z, padre) {                   // scatola: y = il punto più basso
    const m = new THREE.Mesh(cassa(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    (padre || gruppo).add(m);
    return m;
  }
  // un telo: punti f(u, v) -> [x, y, z] con u e v da 0 a 1. Serve per coperte, tende, lenzuola, vestiti
  function telo(nu, nv, f, mat, padre) {
    const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const q = f(uv.getX(i), uv.getY(i)); p.setXYZ(i, q[0], q[1], q[2]); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); (padre || gruppo).add(m); return m;
  }
  // un cuscino gonfio con gli angoli tirati; y = la base
  function cuscino(w, h, d, mat, x, y, z, ry, padre, seme) {
    const g = new THREE.SphereGeometry(1, 20, 14), p = g.attributes.position, q = PZ.ps1.casuale(seme || 5), f1 = q() * 6, f2 = q() * 6;
    for (let i = 0; i < p.count; i++) {
      let a = p.getX(i), b = p.getY(i), c = p.getZ(i); const e = function (v, k) { return Math.sign(v) * Math.pow(Math.abs(v), k); };
      const m = Math.max(Math.abs(a), Math.abs(c), 1e-4), l = Math.hypot(a, c) || 1e-4, k = l / m; a *= 1 + (k - 1) * 0.0; const ax = a / l, cz = c / l, mx = Math.max(Math.abs(ax), Math.abs(cz), 0.7);
      const rr = e(l, 0.62) / mx * (1 - 0.1 * Math.pow(1 - Math.abs(Math.abs(ax) - Math.abs(cz)), 2)), X = ax * rr, Z = cz * rr;
      const Y = b * (1 - 0.35 * Math.pow(Math.max(Math.abs(X), Math.abs(Z)), 6)) + 0.07 * Math.sin(X * 4 + f1) * Math.sin(Z * 3 + f2) * Math.abs(b);
      p.setXYZ(i, X * w / 2, Y * h / 2, Z * d / 2);
    }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.set(x, y + h / 2, z); m.rotation.y = ry || 0; (padre || gruppo).add(m); return m;
  }
  function C(r, h, lati, mat, x, y, z, padre, rTop) {           // cilindro / cono
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop === undefined ? r : rTop, r, h, NUOVA ? Math.max(lati, r > 0.1 ? 28 : r > 0.03 ? 18 : r > 0.008 ? 10 : lati) : lati), mat);
    m.position.set(x, y + h / 2, z);
    (padre || gruppo).add(m);
    return m;
  }
  function S(r, mat, x, y, z, padre, sx, sy, sz) {              // sfera a poche facce
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, NUOVA && r > 0.012 ? 3 : 1), mat);
    m.position.set(x, y, z);
    m.scale.set(sx || 1, sy || 1, sz || 1);
    (padre || gruppo).add(m);
    return m;
  }
  function piano(w, h, mat, x, y, z, ry, rx, padre) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    p.position.set(x, y, z); p.rotation.set(rx || 0, ry || 0, 0);
    (padre || gruppo).add(p); return p;
  }
  function blocco(x0, x1, z0, z1) { colliders.push({ x0: x0, x1: x1, z0: z0, z1: z1 }); }

  // ---------- Colori ----------
  const ROSA = 0xe493b0, ROSA_CHIARO = 0xefc4d2, ROSA_SCURO = 0xb85a80, FUCSIA = 0x9c3560, PANNA = 0xf2e2d2,
    LEGNO = 0xb98a5e, LEGNO_SCURO = 0x7d5236, GIALLO = 0xffd84a;
  const m = {
    rosa: M(ROSA), rosaCh: M(ROSA_CHIARO), rosaSc: M(ROSA_SCURO), fucsia: M(FUCSIA), panna: M(PANNA, 0, null, 0, 0.12),
    legno: M(LEGNO, 0, null, 0, 0.16), legnoSc: M(LEGNO_SCURO, 0, null, 0, 0.16), bianco: M(0xf4eeee), nero: M(0x1c1822, 0, null, 0, 0.35),
    giallo: lampada(GIALLO), oro: M(0xd9a83a, 0x3a2a00, null, 0, 0.8), lilla: M(0xa98ac2), marrone: M(0x7d5236, 0, null, 1), grigio: M(0xbfb4c4, 0, null, 0, 0.5)
  };
  const velluto = M(0xa8406a, 0x1a0610, null, 1), lana = M(0xf4eae4, 0, null, 1);

  // ---------- Pareti e pavimento ----------
  // carta da parati: righe tono su tono, piccole stelle dorate e rametti chiari
  const texMuro = tex(64, 64, function (g, w, h) {
    g.fillStyle = '#dd93ad'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const q = g.createLinearGradient(x, 0, x + 8, 0); q.addColorStop(0, '#e6a5bb'); q.addColorStop(1, '#e09bb3'); g.fillStyle = q; g.fillRect(x, 0, 8, h); g.fillStyle = 'rgba(255,235,240,.35)'; g.fillRect(x, 0, 0.35, h); g.fillRect(x + 7.7, 0, 0.35, h); }
    const stella = function (x, y, q) { g.fillStyle = '#f3cf7a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? q * 0.36 : q; g.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k); } g.fill(); };
    const ramo = function (x, y) { g.strokeStyle = 'rgba(255,240,240,.75)'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x + 0.8, y, x, y - 4); g.stroke(); g.fillStyle = 'rgba(255,240,240,.75)'; for (let i = -1; i < 2; i++) [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(x + s * 1.3 + 0.4, y + i * 2.3, 1.2, 0.55, -s * 0.6, 0, 7); g.fill(); }); };
    [[12, 8], [28, 40], [44, 8], [60, 40]].forEach(function (p) { ramo(p[0], p[1]); }); [[12, 40], [28, 8], [44, 40], [60, 8], [20, 24], [36, 56], [52, 24], [4, 56]].forEach(function (p, i) { stella(p[0], p[1], i < 4 ? 1.5 : 0.9); });
    for (let i = 0; i < 1400; i++) { g.fillStyle = rs() < 0.5 ? 'rgba(90,30,50,.05)' : 'rgba(255,255,255,.06)'; g.fillRect(rs() * w, rs() * h, 0.5, 0.25); }
  }, 4, 2, 8);
  // parquet: listoni sfalsati, ognuno con il suo tono e le sue venature
  const texPav = tex(64, 64, function (g, w, h) {
    for (let y = 0; y < 8; y++) { let x = -(y * 13 % 32); while (x < w) {
      const L2 = 32, rs = PZ.ps1.casuale(77 + y * 31 + ((x + w) % w) * 7), t = 0.84 + rs() * 0.28, c = [178, 124, 82].map(function (v) { return Math.round(v * t); }).join();
      [x, x + w].forEach(function (X, k) { if (k && x >= 0) return; });
      g.save(); g.beginPath(); g.rect(x, y * 8, L2, 8); g.clip(); g.fillStyle = 'rgb(' + c + ')'; g.fillRect(x, y * 8, L2, 8);
      for (let i = 0; i < 26; i++) { const yy = y * 8 + rs() * 8, a = rs() * 0.8; g.strokeStyle = rs() < 0.6 ? 'rgba(74,38,20,.22)' : 'rgba(255,216,170,.16)'; g.lineWidth = 0.1 + rs() * 0.22; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 10, yy + a, x + 20, yy - a, x + L2, yy + a * 0.5); g.stroke(); }
      if (rs() < 0.3) { const nx = x + 6 + rs() * 20, ny = y * 8 + 2 + rs() * 4; for (let i = 4; i > 0; i--) { g.strokeStyle = 'rgba(60,28,14,.35)'; g.lineWidth = 0.18; g.beginPath(); g.ellipse(nx, ny, i * 0.7, i * 0.32, 0, 0, 7); g.stroke(); } }
      g.fillStyle = 'rgba(255,226,186,.3)'; g.fillRect(x, y * 8, L2, 0.18); g.fillStyle = 'rgba(30,12,6,.85)'; g.fillRect(x, y * 8 + 7.78, L2, 0.22); g.fillRect(x + L2 - 0.2, y * 8, 0.2, 8); g.restore(); x += L2; } }
  }, 2, 2, 12);
  piano(2 * L, 2 * L, M(0xffffff, 0x120a06, texPav, 0, 0.14), 0, 0, 0, 0, -Math.PI / 2).userData.noOmbra = true;
  [[0, -L, 0], [-L, 0, Math.PI / 2], [L, 0, -Math.PI / 2]].forEach(function (q) { piano(2 * L, H, M(0xffffff, 0x1a0a10, texMuro), q[0], H / 2, q[1], q[2]).userData.noOmbra = true; });   // nord, ovest, est
  [[2 * L, 0.03, 0, -L + 0.015], [0.03, 2 * L, -L + 0.015, 0], [0.03, 2 * L, L - 0.015, 0]].forEach(function (q) {
    const o = q[0] > 1;                                                                     // zoccolino a gradino e cornice in alto
    B(q[0], 0.13, q[1], m.panna, q[2], 0, q[3]); B(o ? q[0] : 0.045, 0.03, o ? 0.045 : q[1], m.panna, q[2], 0.0, q[3]);
    B(o ? q[0] : 0.05, 0.05, o ? 0.05 : q[1], m.panna, q[2], H - 0.09, q[3]);
  });
  B(2 * L + 0.1, 0.06, 0.1, m.panna, 0, H - 0.01, -L); B(0.1, 0.06, 2 * L, m.panna, -L, H - 0.01, 0); B(0.1, 0.06, 2 * L, m.panna, L, H - 0.01, 0);

  // ---------- Tappeto rosa: pelo folto, cerchi chiari, frangia attorno ----------
  const texTappeto = tex(64, 64, function (g, w, h) {
    g.fillStyle = '#b9587e'; g.fillRect(0, 0, w, h); const c = 32;
    [[31, '#c4658a'], [27.5, '#ead8cd'], [24, '#c4658a'], [15.5, '#e0a3b6'], [12.5, '#b9587e'], [5, '#e0a3b6']].forEach(function (q) { g.fillStyle = q[1]; g.beginPath(); g.arc(c, c, q[0], 0, 7); g.fill(); });
    for (let i = 0; i < 15000; i++) { const a = rs() * 6.283, d = Math.sqrt(rs()) * 32, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d, b = a + (rs() - 0.5) * 2, l = 0.4 + rs() * 0.8; g.strokeStyle = rs() < 0.5 ? 'rgba(80,16,40,.13)' : 'rgba(255,232,232,.14)'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); }
  }, 0, 0, 14);
  const tappeto = new THREE.Mesh(new THREE.CircleGeometry(1.25, 72), M(0xffffff, 0x120508, texTappeto));
  tappeto.rotation.x = -Math.PI / 2; tappeto.position.set(0.05, 0.012, 0.15); tappeto.userData.noOmbra = true; gruppo.add(tappeto);
  { const pz = [], P = [], N = 260; for (let i = 0; i < N; i++) { const a = i / N * 6.283 + rs() * 0.01, l = 0.045 + rs() * 0.03, b = a + (rs() - 0.5) * 0.02, q = 0.008; [[a - q, 1.24, 0.013], [b, 1.25 + l, 0.004], [a + q, 1.24, 0.013]].reverse().forEach(function (v) { P.push(Math.cos(v[0]) * v[1], v[2], Math.sin(v[0]) * v[1]); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const f = new THREE.Mesh(g, M(0xe6cfc6, 0, null, 2)); f.position.set(0.05, 0, 0.15); f.userData.noOmbra = true; gruppo.add(f); }

  // ---------- Finestra con la notte fuori ----------
  const texNotte = tex(24, 32, function (g, w, h) {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0a0c24'); q.addColorStop(0.6, '#1c2150'); q.addColorStop(1, '#4a2c5a'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,248,220,' + (0.3 + rs() * 0.7) + ')'; g.beginPath(); g.arc(rs() * w, rs() * 22, 0.05 + rs() * 0.1, 0, 7); g.fill(); }
    const al = g.createRadialGradient(16, 8, 2, 16, 8, 11); al.addColorStop(0, 'rgba(255,226,130,.5)'); al.addColorStop(1, 'rgba(255,226,130,0)'); g.fillStyle = al; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe680'; g.beginPath(); g.arc(16, 8, 4, 0.55, 5.1); g.arc(18, 7, 3.5, 4.75, 0.9, true); g.fill();
    [[0, 25, 5], [4, 27, 4], [7.5, 23.5, 3], [11, 26, 5], [15.5, 22.5, 3.5], [19, 25.5, 5]].forEach(function (b) { g.fillStyle = '#0a0a1c'; g.fillRect(b[0], b[1], b[2], 10); g.fillRect(b[0] + b[2] * 0.6, b[1] - 1, 0.5, 1.2); for (let y = b[1] + 0.8; y < 31; y += 1.3) for (let x = b[0] + 0.5; x < b[0] + b[2] - 0.6; x += 0.95) if (rs() < 0.3) { g.fillStyle = rs() < 0.8 ? '#ffd27a' : '#ff9c50'; g.fillRect(x, y, 0.42, 0.65); } });
    g.strokeStyle = 'rgba(210,220,255,.12)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, 20); g.lineTo(13, 1); g.stroke(); g.lineWidth = 0.7; g.beginPath(); g.moveTo(6, 21); g.lineTo(17, 2); g.stroke();   // riflesso sul vetro
  }, 0, 0, 24);
  piano(1.0, 1.2, lampada(0xffffff, texNotte), 0.1, 1.5, -L + 0.012, 0);
  B(1.2, 0.09, 0.08, m.panna, 0.1, 2.1, -L + 0.04); B(1.14, 0.07, 0.06, m.panna, 0.1, 0.86, -L + 0.03);
  B(0.07, 1.31, 0.07, m.panna, -0.47, 0.86, -L + 0.035); B(0.07, 1.31, 0.07, m.panna, 0.67, 0.86, -L + 0.035); B(0.045, 1.2, 0.05, m.panna, 0.1, 0.9, -L + 0.03); B(1.08, 0.035, 0.045, m.panna, 0.1, 1.5, -L + 0.03);
  B(1.32, 0.045, 0.17, m.panna, 0.1, 0.83, -L + 0.085);                               // davanzale
  // tende vere: raccolte ai lati, con le pieghe che si aprono verso il basso
  const stoffaTenda = M(0xa84a70, 0x14060c, null, 2);
  [[-0.66, 1], [0.86, -1]].forEach(function (q) {
    telo(56, 14, function (u, v) {
      const b = 1 - v, st = 0.13 + 0.05 * Math.pow(Math.abs(b - 0.62) / 0.62, 1.4) + 0.02 * b, x = q[0] + (u - 0.5) * 2 * st - q[1] * 0.02 * Math.sin(b * 3), k = 0.35 + 0.65 * b;
      return [x, 2.25 - b * 1.52, -L + 0.095 + 0.026 * k * Math.sin(u * 46 + 0.7 * Math.sin(b * 4)) + 0.008 * Math.sin(u * 17 + b * 5)];
    }, stoffaTenda);
    B(0.31, 0.035, 0.09, m.oro, q[0], 1.27, -L + 0.095);                                // il nastro che le raccoglie
  });
  { const a = C(0.016, 1.84, 8, m.oro, 0.1, 1.35, -L + 0.095); a.rotation.z = Math.PI / 2; [-0.82, 1.02].forEach(function (x) { S(0.032, m.oro, x, 2.27, -L + 0.095); }); }

  // Lucine gialle: filo di lampadine lungo il muro nord e sopra il letto
  const lucine = [], alLuci = [];
  const geoLuce = new THREE.OctahedronGeometry(0.024, 1).scale(0.8, 1.25, 0.8), filo = [[], []];
  for (let i = 0; i < 17; i++) {
    const b = new THREE.Mesh(geoLuce, m.giallo);
    b.position.set(-2.4 + i * 0.3, 2.38 - 0.12 * Math.sin(Math.PI * ((i % 4) / 3.0)), -L + 0.06); gruppo.add(b); lucine.push(b); alLuci.push(b.position); filo[0].push(b.position.clone().add(new V3(0, 0.03, -0.015)));
  }
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(geoLuce, m.giallo);
    b.position.set(-L + 0.06, 2.36 - 0.1 * Math.sin(Math.PI * ((i % 3) / 2.0)), -2.2 + i * 0.3); gruppo.add(b); lucine.push(b); alLuci.push(b.position); filo[1].push(b.position.clone().add(new V3(-0.015, 0.03, 0)));
  }
  filo.forEach(function (f) { gruppo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(f), f.length * 5, 0.004, 4), M(0x3a2a22))); });

  // ---------- Poster e foto ----------
  function poster(w, h, disegna, x, y, z, ry) {
    const p = piano(w, h, M(0xffffff, 0x161616, tex(24, Math.round(24 * h / w), disegna, 0, 0, 16), 0, 0.1), x, y, z, ry);
    B(w + 0.05, h + 0.05, 0.015, m.panna, 0, -(h + 0.05) / 2, -0.012, p);
    return p;
  }
  poster(0.7, 0.95, function (g, w, h) {                                             // luna e stelle
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c1c58'); gr.addColorStop(0.6, '#8a4c8e'); gr.addColorStop(1, '#f08ab0');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const al = g.createRadialGradient(12, 14, 3, 12, 14, 12); al.addColorStop(0, 'rgba(255,240,170,.55)'); al.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = al; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff0a8'; g.beginPath(); g.arc(12, 14, 6, 0.75, 5.0); g.arc(14.6, 12.6, 5.1, 4.62, 1.05, true); g.fill();
    for (let i = 0; i < 46; i++) { const x = rs() * w, y = rs() * h * 0.85, q = 0.1 + rs() * 0.25; g.fillStyle = 'rgba(255,255,255,' + (0.4 + rs() * 0.6) + ')'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, l = k % 2 ? q * 0.35 : q * 1.7; g.lineTo(x + Math.sin(a) * l, y + Math.cos(a) * l); } g.fill(); }
    [[2, 28, 5], [10, 30, 7], [19, 27.5, 5]].forEach(function (n) { g.fillStyle = 'rgba(255,214,226,.8)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(n[0] + k * 1.7, n[1] + (k % 2) * 0.5, 1.5, 0, 7); g.fill(); } });
  }, -1.0, 1.55, -L + 0.012, 0);
  // (il poster del gruppo era sopra l'angolo della finestra, alla stessa profondità del vetro: i due piani si
  // contendevano gli stessi pixel e la notte fuori sfarfallava. Ora è sopra la testiera del letto.)
  poster(0.55, 0.75, function (g, w, h) {                                            // gruppo musicale (sagome)
    g.fillStyle = '#f0c93a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(160,90,10,.18)'; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(12, 17); g.lineTo(12 + Math.cos(a) * 40, 17 + Math.sin(a) * 40); g.lineTo(12 + Math.cos(a + 0.13) * 40, 17 + Math.sin(a + 0.13) * 40); g.fill(); }
    [[6, 13, 1], [12.5, 11, 1.12], [19, 14, 0.96]].forEach(function (p) {                 // tre sagome incappucciate
      g.save(); g.translate(p[0], p[1]); g.scale(p[2], p[2]); g.fillStyle = '#1a1420'; g.beginPath(); g.moveTo(-3.2, 20); g.lineTo(-3, 5); g.quadraticCurveTo(-2.6, 2.6, -1.4, 2.2); g.quadraticCurveTo(-2.2, -2.6, 0, -3); g.quadraticCurveTo(2.2, -2.6, 1.4, 2.2); g.quadraticCurveTo(2.6, 2.6, 3, 5); g.lineTo(3.2, 20); g.fill(); g.fillStyle = '#0a070c'; g.beginPath(); g.ellipse(0, -0.2, 1.1, 1.7, 0, 0, 7); g.fill(); g.restore(); });
    g.fillStyle = '#b03a66'; g.fillRect(0, 0, 24, 6); g.font = '6px OcchiAddossoUrlo, Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe680'; const k = 19 / Math.max(1, g.measureText('GENOS').width); g.save(); g.translate(12, 5.1); g.scale(k, 0.8); g.fillText('GENOS', 0, 0); g.restore();
  }, -1.95, 1.62, -L + 0.012, 0);
  poster(0.6, 0.8, function (g, w, h) {                                              // poster sopra il letto (muro ovest)
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fcfe2'); q.addColorStop(1, '#5f9cc0'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const cuo = function (k, c) { g.fillStyle = c; g.save(); g.translate(12, 15); g.scale(k, k); g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-13, -1, -8, -11, 0, -5); g.bezierCurveTo(8, -11, 13, -1, 0, 9); g.fill(); g.restore(); };
    cuo(1.12, '#f6d3de'); cuo(1, '#e06a98'); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(8.2, 10.6, 1.5, 2.5, 0.6, 0, 7); g.fill(); g.strokeStyle = '#8e2a52'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(12, 10.5); g.lineTo(10.4, 14); g.lineTo(13.4, 16); g.lineTo(11.8, 21); g.stroke();   // una crepa sottile
    g.fillStyle = '#fff'; g.fillRect(6, 28, 12, 0.5);
  }, -L + 0.012, 1.55, -1.45, Math.PI / 2);
  [[1.0, 1.7, 0xf08ab0], [1.35, 1.85, 0x8fd0e8], [1.7, 1.72, 0xffe680], [2.05, 1.88, 0xc9a6e0]].forEach(function (f, i) {   // foto appese a un filo
    const p = piano(0.26, 0.32, M(0xffffff, 0x161616, tex(10, 12, function (g, w, h) {
      g.fillStyle = '#fffaf5'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#' + f[2].toString(16).padStart(6, '0'); g.fillRect(1, 1, 8, 8);
      const q = g.createLinearGradient(0, 1, 0, 9); q.addColorStop(0, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(60,20,50,.35)'); g.fillStyle = q; g.fillRect(1, 1, 8, 8);
      g.save(); g.beginPath(); g.rect(1, 1, 8, 8); g.clip(); g.fillStyle = '#241826'; g.beginPath(); g.ellipse(5, 5, 1.9, 2.5, 0, 0, 7); g.fill(); g.fillRect(3.1, 5, 3.8, 3); g.fillStyle = '#5a4666'; g.beginPath(); g.ellipse(5, 9.6, 2.9, 2.2, 0, 0, 7); g.fill(); g.fillStyle = '#efc6ae'; g.beginPath(); g.ellipse(5, 5.2, 1.2, 1.6, 0, 0, 7); g.fill(); g.restore();   // lei, in posa
    }, 0, 0, 14)), f[0], f[1], -L + 0.012, 0);
    p.rotation.z = (i % 2 ? 1 : -1) * 0.08;
  });
  B(1.5, 0.012, 0.012, m.panna, 1.52, 2.07, -L + 0.012);

  // ---------- Letto ----------
  const letto = new THREE.Group(); gruppo.add(letto);
  B(1.0, 0.22, 2.0, m.legnoSc, -1.95, 0.08, -1.45, letto);                           // telaio
  { // testiera ad arco, imbottita
    const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(-0.5, 0.78); sh.quadraticCurveTo(-0.48, 0.92, -0.3, 0.95); sh.quadraticCurveTo(0, 1.12, 0.3, 0.95); sh.quadraticCurveTo(0.48, 0.92, 0.5, 0.78); sh.lineTo(0.5, 0);
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 3, curveSegments: 10 }), m.rosaSc); t.position.set(-1.95, 0.08, -2.475); letto.add(t);
    telo(30, 18, function (u, v) { const x = (u - 0.5) * 0.86, y = 0.5 + v * 0.44, bo = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 9), a = Math.sin((u * 5 + v * 2.5) * Math.PI), b = Math.sin((u * 5 - v * 2.5) * Math.PI); return [-1.95 + x, y + 0.08 * (1 - Math.pow(2 * u - 1, 2)) * v, -2.425 + 0.004 + 0.028 * Math.sqrt(bo) * (0.45 + 0.55 * Math.sqrt(Math.abs(a * b)))]; }, velluto, letto); }
  [[-2.4, -0.5], [-1.5, -0.5]].forEach(function (p) { C(0.035, 0.1, 8, m.legno, p[0], 0, p[1], letto); });
  { const g = cassa(0.92, 0.22, 1.9), mt = new THREE.Mesh(g, m.panna); mt.position.set(-1.95, 0.41, -1.45); letto.add(mt); }   // materasso
  const texCoperta = tex(32, 32, function (g, w, h) {
    g.fillStyle = '#c75f88'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) for (let y = 0; y < h; y += 8) { const o = ((x + y) / 8) % 2; g.fillStyle = o ? '#cf6c93' : '#be567f'; g.fillRect(x, y, 8, 8); g.strokeStyle = 'rgba(255,220,230,.35)'; g.lineWidth = 0.18; g.setLineDash([0.6, 0.4]); g.strokeRect(x + 0.4, y + 0.4, 7.2, 7.2); g.setLineDash([]);
      if (o) { g.fillStyle = '#f3d9d2'; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.ellipse(x + 4 + Math.cos(a) * 1.05, y + 4 + Math.sin(a) * 1.05, 0.85, 0.6, a, 0, 7); g.fill(); } g.fillStyle = '#f0c24a'; g.beginPath(); g.arc(x + 4, y + 4, 0.55, 0, 7); g.fill(); } }
    for (let i = 0; i < 2600; i++) { g.fillStyle = rs() < 0.5 ? 'rgba(60,10,30,.09)' : 'rgba(255,240,245,.08)'; g.fillRect(rs() * w, rs() * h, 0.5, 0.12); }
  }, 2, 2, 12);
  // (fase 134) la coperta è un telo unico: si stende sul materasso, scende dal lato e dai piedi del letto, con le grinze
  // di chi si è alzato in fretta. Altezza del piano 0,60 m come prima (l'orsetto ci sta seduto sopra)
  const grinza = function (a, b) { return 0.016 * Math.sin(a * 11 + 2.2 * Math.sin(b * 5)) * Math.sin(b * 7 + 1.3 * Math.sin(a * 6)) + 0.009 * Math.sin(a * 23 + b * 17); };
  const cope = M(0xffffff, 0x14060c, texCoperta, 2);
  telo(54, 50, function (u, v) {
    const s = u * 1.36, t = v * 1.36, alto = 0.592;                                     // s: dal muro verso la stanza; t: dai piedi verso la testata
    const w1 = 0.97, dx = Math.max(0, s - w1), z0 = -0.46, tz = 0.2 - t, dz = Math.max(0, tz);  // quanto pende di lato e ai piedi
    const x = -2.44 + Math.min(s, w1) + (dx > 0 ? 0.03 * Math.min(1, dx * 14) + 0.022 * Math.sin(t * 19) * Math.min(1, dx * 6) : 0), z = z0 - Math.max(0, t - 0.2) + (dz > 0 ? 0.035 * Math.min(1, dz * 14) + 0.018 * Math.sin(s * 21) * Math.min(1, dz * 6) : 0);
    const gi = Math.max(0, 1 - Math.hypot(x + 1.65, z + 1.02) / 0.22), k = 1 - Math.min(1, Math.max(dx, dz) * 9);
    return [x, alto + (grinza(x, z) + 0.03 * Math.exp(-Math.pow((z + 1.42 + 0.12 * Math.sin(x * 5)) / 0.09, 2))) * k * (1 - 0.85 * gi) - Math.max(dx, dz) * 0.97, z];
  }, cope, letto);
  // il lenzuolo rovesciato in cima, e un lembo che scivola fino a terra
  const lenz = M(0xf0dfe0, 0x0a0808, null, 2);
  telo(40, 12, function (u, v) { const a = v * Math.PI * 1.1, x = -2.44 + u * 1.0; return [x + 0.01, 0.6 + 0.045 * Math.sin(a) + 0.35 * grinza(x * 1.3, v), -1.6 - 0.14 * v + 0.03 * Math.sin(x * 9) - 0.05 * Math.sin(u * 4)]; }, lenz, letto);
  telo(18, 26, function (u, v) { const s = (1 - v) * 0.62, dx = Math.max(0, s - 0.1), pi = Math.max(0, dx - 0.5); return [-1.52 + Math.min(s, 0.1) + 0.035 * Math.min(1, dx * 14) + 0.016 * Math.sin(u * 15 + dx * 4) * Math.min(1, dx * 6) + pi, Math.max(0.012, 0.612 - dx * 1.08), -0.98 + (u - 0.5) * (0.34 + 0.12 * dx) + 0.08 * dx]; }, lenz, letto);
  cuscino(0.42, 0.17, 0.32, lana, -2.17, 0.515, -2.2, 0.1, letto, 7);                    // cuscini
  cuscino(0.42, 0.16, 0.32, M(ROSA_CHIARO, 0, null, 1), -1.71, 0.515, -2.18, -0.15, letto, 9);
  { const sh = new THREE.Shape(); sh.moveTo(0, -0.12); sh.bezierCurveTo(-0.2, 0.03, -0.11, 0.17, 0, 0.08); sh.bezierCurveTo(0.11, 0.17, 0.2, 0.03, 0, -0.12);          // cuscino a cuore
    const c = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 6, curveSegments: 14 }), velluto); c.position.set(-1.95, 0.69, -2.0); c.rotation.set(-0.35, 0, 0.3); letto.add(c); }
  const orso = new THREE.Group(); orso.position.set(-1.65, 0.615, -1.02); orso.rotation.y = 0.5; letto.add(orso);   // orsetto con fiocco giallo
  { const pelo = M(0x8a5a38, 0, null, 1), chiaro = M(0xc99a6c, 0, null, 1);
    S(0.1, pelo, 0, 0.1, 0, orso, 1, 1.12, 0.92); S(0.062, chiaro, 0, 0.1, 0.045, orso, 1, 1.15, 0.8); S(0.075, pelo, 0, 0.27, 0.01, orso, 1.08, 0.98, 0.98); S(0.034, chiaro, 0, 0.252, 0.068, orso, 1.15, 0.85, 0.9);
    [-1, 1].forEach(function (q) { S(0.028, pelo, q * 0.06, 0.335, 0, orso, 1, 1, 0.6); S(0.017, chiaro, q * 0.06, 0.335, 0.012, orso, 1, 1, 0.6); S(0.0105, m.nero, q * 0.028, 0.286, 0.077, orso);
      const b = S(0.034, pelo, q * 0.105, 0.135, 0.03, orso, 0.85, 1.7, 0.85); b.rotation.z = q * 0.55; const p = S(0.04, pelo, q * 0.07, 0.035, 0.1, orso, 0.9, 0.9, 1.5); p.rotation.y = q * 0.35; S(0.026, chiaro, q * 0.088, 0.036, 0.152, orso, 1, 1, 0.35); });
    S(0.012, m.nero, 0, 0.262, 0.1, orso, 1.3, 0.8, 0.7); const fi = M(0xe8b92c, 0x201400, null, 1); [-1, 1].forEach(function (q) { S(0.026, fi, q * 0.03, 0.198, 0.075, orso, 1.2, 0.7, 0.4).rotation.z = q * 0.3; }); S(0.011, fi, 0, 0.198, 0.083, orso); }
  blocco(-2.5, -1.42, -2.5, -0.42);

  // Comodino con lampada e sveglia
  B(0.45, 0.4, 0.43, m.legno, -1.12, 0.08, -2.275); B(0.49, 0.025, 0.47, m.legnoSc, -1.12, 0.475, -2.265); [0.12, 0.29].forEach(function (y) { B(0.37, 0.15, 0.012, m.legnoSc, -1.12, y, -2.056); S(0.014, m.oro, -1.12, y + 0.075, -2.042); }); [[-1.31, -2.45], [-0.93, -2.45], [-1.31, -2.09], [-0.93, -2.09]].forEach(function (p) { C(0.017, 0.09, 8, m.legnoSc, p[0], 0, p[1]); }); blocco(-1.36, -0.88, -2.5, -2.04);
  C(0.055, 0.015, 8, m.oro, -1.28, 0.5, -2.38); S(0.04, m.oro, -1.28, 0.545, -2.38, null, 1, 1.15, 1); C(0.008, 0.06, 8, m.oro, -1.28, 0.58, -2.38);
  { const pa = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.145, 0.16, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, map: tex(8, 32, function (g, w, h) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d9913a'); q.addColorStop(0.45, '#ffe6a0'); q.addColorStop(1, '#ffca62'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,60,10,.12)'; for (let x = 0; x < w; x += 0.5) g.fillRect(x, 0, 0.15, h); }, 4, 1) }));
    pa.position.set(-1.28, 0.7, -2.38); gruppo.add(pa); pa.userData.noOmbra = true; }
  C(0.001, 0.001, 6, m.oro, -1.28, 0.6, -2.38, null, 0.001);                   // paralume giallo
  const luceLetto = new THREE.PointLight(0xffc080, NUOVA ? 0.92 : 0.9, 6.5, 1.4); luceLetto.position.set(-1.24, 0.86, -2.2); gruppo.add(luceLetto);
  const sveglia = new THREE.Group(); sveglia.position.set(-1.0, 0.5, -2.2); gruppo.add(sveglia);
  { const c = C(0.092, 0.06, 20, m.rosaSc, 0, 0, 0, sveglia); c.rotation.x = Math.PI / 2; c.position.set(0, 0.092, 0.002); const a = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.008, 8, 32), m.oro); a.position.set(0, 0.092, 0.032); sveglia.add(a); [-1, 1].forEach(function (q) { const p = C(0.008, 0.035, 8, m.oro, q * 0.05, -0.002, 0, sveglia); p.rotation.z = q * 0.5; }); }
  { const f = new THREE.Mesh(new THREE.CircleGeometry(0.081, 32), M(0xffffff, 0x4a4030, tex(16, 16, function (g, w, h) {
    g.fillStyle = '#fff6d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e0a800'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.save(); g.translate(8 + 6.6 * Math.sin(a), 8 - 6.6 * Math.cos(a)); g.rotate(a); g.fillStyle = i % 3 ? '#b88410' : '#5a3a10'; g.fillRect(-0.16, -0.5, i % 3 ? 0.32 : 0.5, i % 3 ? 0.8 : 1.4); g.restore(); }
  }))); f.position.set(0, 0.092, 0.0335); sveglia.add(f); }
  const perno = new THREE.Group(); perno.position.set(0, 0.09, 0.042); sveglia.add(perno);
  const lancetteMin = new THREE.Group(), lancetteOre = new THREE.Group(), lancettaSec = new THREE.Group();
  B(0.012, 0.06, 0.004, m.nero, 0, 0, 0, lancetteMin); B(0.014, 0.04, 0.004, m.nero, 0, 0, 0.004, lancetteOre); B(0.005, 0.07, 0.003, lampada(0xd22b2b), 0, -0.01, 0.008, lancettaSec);
  perno.add(lancetteMin, lancetteOre, lancettaSec);
  [-1, 1].forEach(function (q) { const a = S(0.027, m.oro, q * 0.052, 0.188, 0, sveglia, 1, 0.72, 1); a.rotation.z = -q * 0.5; S(0.006, m.oro, q * 0.063, 0.209, 0, sveglia); }); C(0.004, 0.03, 8, m.oro, 0, 0.18, 0, sveglia); S(0.009, m.oro, 0, 0.212, 0, sveglia, 1.6, 0.8, 0.8);   // campanelle
  // (fase 63) sul retro, in basso, piccolo e nero: ICARLY
  { const c = document.createElement('canvas'); c.width = 64; c.height = 16; const g = c.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000000'; g.font = 'bold 10px Arial, sans-serif'; g.fillText('ICARLY', 32, 8);
    const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter;
    piano(0.08, 0.02, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3 }), 0, 0.025, -0.0298, Math.PI, 0, sveglia); }

  // ---------- Scrivania ----------
  const scr = new THREE.Group(); gruppo.add(scr);
  B(1.6, 0.05, 0.65, m.panna, 1.6, 0.73, -2.14, scr);
  [[0.84, -2.45], [2.36, -2.45], [0.84, -1.86], [2.36, -1.86]].forEach(function (p) { C(0.017, 0.73, 10, m.rosaSc, p[0], 0, p[1], scr, 0.028); });
  B(1.46, 0.07, 0.03, m.rosaSc, 1.6, 0.66, -1.87, scr);
  B(0.5, 0.2, 0.55, m.rosa, 2.1, 0.5, -2.17, scr); B(0.44, 0.15, 0.012, m.rosaCh, 2.1, 0.525, -1.89, scr); S(0.014, m.oro, 2.1, 0.6, -1.878, scr);                                   // cassetto
  blocco(0.78, 2.42, -2.5, -1.78);
  const sedia = new THREE.Group(); sedia.position.set(1.45, 0, -1.35); sedia.rotation.y = 0.5; gruppo.add(sedia);
  B(0.4, 0.03, 0.4, m.panna, 0, 0.405, 0, sedia); cuscino(0.41, 0.075, 0.41, velluto, 0, 0.428, 0, 0, sedia, 3);
  [-0.17, 0.17].forEach(function (x) { C(0.015, 0.5, 10, m.panna, x, 0.42, -0.195, sedia); S(0.022, m.panna, x, 0.93, -0.195, sedia); }); { const q = cuscino(0.36, 0.05, 0.34, velluto, 0, 0.67, -0.19, 0, sedia, 4); q.rotation.x = Math.PI / 2; } B(0.33, 0.03, 0.02, m.panna, 0, 0.88, -0.195, sedia);
  [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(function (p) { C(0.013, 0.41, 10, m.panna, p[0], 0, p[1], sedia, 0.021); });
  blocco(1.22, 1.68, -1.58, -1.12);
  // laptop
  B(0.34, 0.015, 0.24, m.grigio, 1.5, 0.78, -2.2, scr);
  const schermo = B(0.34, 0.22, 0.012, M(0x222233), 1.5, 0.89, -2.31, scr); schermo.rotation.x = -0.25;
  piano(0.3, 0.18, lampada(0xffffff, tex(16, 10, function (g, w, h) {
    g.fillStyle = '#ffd1e3'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6fa'; g.fillRect(0.6, 0.6, 14.8, 8.8); g.fillStyle = '#e887ab'; g.fillRect(0.6, 0.6, 14.8, 0.9); g.fillStyle = '#c98aa4'; for (let i = 0; i < 9; i++) g.fillRect(1.4, 2.4 + i * 0.72, 5 + (i * 37 % 40) / 10, 0.28); g.fillStyle = '#f3c84c'; g.fillRect(11.2, 5.6, 3.2, 3); g.fillStyle = '#8a5a70'; g.fillRect(11.2, 2.4, 3.2, 2.4);
  })), 0, 0, 0.008, 0, 0, schermo);
  // trucchi, profumi e accessori
  B(0.13, 0.025, 0.09, m.fucsia, 1.0, 0.78, -2.3, scr); B(0.11, 0.004, 0.07, lampada(0xffc2d6), 1.0, 0.805, -2.3, scr);   // palette
  [0, 0.035, 0.07].forEach(function (d, i) { C(0.01, 0.07, 6, [m.nero, m.oro, m.nero][i], 1.04 + d, 0.78, -2.12, scr); C(0.012, 0.03, 6, [m.fucsia, m.rosaSc, m.rosa][i], 1.04 + d, 0.85, -2.12, scr); });   // rossetti
  B(0.07, 0.11, 0.05, M(0xffd1e8, 0x301020), 1.18, 0.78, -2.05, scr); B(0.03, 0.04, 0.03, m.oro, 1.18, 0.89, -2.05, scr);   // profumi
  C(0.045, 0.1, 6, M(0xc9a6e0, 0x1a0a28), 1.3, 0.78, -2.05, scr);
  C(0.05, 0.12, 8, m.rosaSc, 1.9, 0.78, -2.35, scr);                                  // portapennelli
  [-0.02, 0, 0.02].forEach(function (d) { B(0.01, 0.12, 0.01, m.legno, 1.9 + d, 0.9, -2.35, scr).rotation.z = d * 6; });
  // telefono (smartphone nero con lo schermo acceso)
  const telefono = new THREE.Group(); telefono.position.set(2.1, 0.78, -2.05); telefono.rotation.y = -0.3; scr.add(telefono);
  B(0.075, 0.01, 0.15, m.nero, 0, 0, 0, telefono);
  const schTel = piano(0.063, 0.135, lampada(0xffffff, tex(8, 16, function (g, w, h) {
    g.fillStyle = '#ffe680'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2230'; g.fillRect(1, 2, 5, 2); g.fillRect(2, 6, 5, 2); g.fillRect(1, 10, 4, 2);
  })), 0, 0.0055, 0, 0, -Math.PI / 2, telefono);
  // pacchetto di sigarette (bianco con fascia gialla) e accendino giallo
  const sigarette = new THREE.Group(); sigarette.position.set(1.0, 0.78, -1.98); sigarette.rotation.y = 0.4; scr.add(sigarette);
  B(0.06, 0.09, 0.025, M(0xffffff, 0x1a1a1a), 0, 0, 0, sigarette);
  B(0.062, 0.025, 0.027, m.giallo, 0, 0.045, 0, sigarette);
  B(0.03, 0.03, 0.002, m.fucsia, 0, 0.02, 0.014, sigarette);
  // (fase 63) sul retro la marca: FUCK'D UP!
  const scritta = function (w, h, disegna) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; return t;
  };
  piano(0.058, 0.088, M(0xffffff, 0x1a1a1a, scritta(64, 96, function (g, w, h) {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd84a'; g.fillRect(0, 0, w, 26);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c4161c';
    g.font = 'bold 14px "Arial Black", Arial, sans-serif'; g.fillText("FUCK'D", w / 2, 62); g.fillText('UP!', w / 2, 79);   // sotto la fascia gialla
  })), 0, 0.045, -0.0132, Math.PI, 0, sigarette);
  B(0.035, 0.08, 0.015, M(0xffd84a, 0x403000), 1.1, 0.78, -1.95, scr).rotation.y = 0.8;
  // sagoma nera che compare per un attimo vicino al pacchetto
  const sagoma = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.1), new THREE.MeshBasicMaterial({
    map: tex(16, 36, function (g, w, h) {
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(8, 5, 4, 5, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(2, 36); g.lineTo(3, 12); g.lineTo(13, 12); g.lineTo(14, 36); g.fill();
      g.fillRect(0, 12, 3, 16); g.fillRect(13, 12, 3, 18);
    }), transparent: true, depthTest: false }));
  sagoma.position.set(1.0, 1.35, -2.0); sagoma.visible = false; sagoma.renderOrder = 10; gruppo.add(sagoma);

  // ---------- Specchio da trucco con lampadine (muro est) ----------
  const specchio = new THREE.Group(); specchio.position.set(L - 0.03, 1.2, -0.5); specchio.rotation.y = -Math.PI / 2; gruppo.add(specchio);
  B(1.0, 1.6, 0.05, m.fucsia, 0, -0.8, 0, specchio);
  const texRiflesso = tex(20, 32, function (g, w, h) {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fbe3ee'); gr.addColorStop(1, '#c7a6c9');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // il riflesso della stanza, sfocato: la finestra, la lampada, il pavimento, e le strisce di luce sul vetro
    g.fillStyle = '#6a4460'; g.fillRect(0, 0, w, h); const a = g.createRadialGradient(4, 12, 0, 4, 12, 15); a.addColorStop(0, 'rgba(255,206,130,.95)'); a.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(38,44,96,.85)'; g.fillRect(11, 5, 5, 8); g.fillStyle = 'rgba(240,226,214,.7)'; g.fillRect(13.3, 5, 0.3, 8); g.fillRect(11, 8.8, 5, 0.3); g.fillStyle = 'rgba(120,76,52,.9)'; g.fillRect(0, 24, w, 8); g.fillStyle = 'rgba(200,110,140,.8)'; g.beginPath(); g.ellipse(10, 28, 7, 2, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)'; [[2, 3], [6, 1.2]].forEach(function (q) { g.beginPath(); g.moveTo(q[0], h); g.lineTo(q[0] + 12, 0); g.lineTo(q[0] + 12 + q[1], 0); g.lineTo(q[0] + q[1], h); g.fill(); });
  });
  const texAnomalia = tex(20, 32, function (g, w, h) {
    g.fillStyle = '#12060c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(10, 10, 6, 8, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(1, 32); g.lineTo(3, 17); g.lineTo(17, 17); g.lineTo(19, 32); g.fill();
    g.fillStyle = '#ffe640';
    [[6, 5], [10, 4], [14, 5], [4, 9], [8, 8], [12, 8], [16, 9], [7, 12], [13, 12], [10, 15]].forEach(function (p) { g.fillRect(p[0], p[1], 2, 1); });   // occhi multipli
    g.fillStyle = '#12060c'; [[6.5, 5], [14.5, 5], [10.5, 4], [4.5, 9], [8.5, 8], [12.5, 8], [16.5, 9], [7.5, 12], [13.5, 12], [10.5, 15]].forEach(function (p) { g.fillRect(Math.floor(p[0]), Math.floor(p[1]), 1, 1); });
  });
  const vetro = piano(0.88, 1.48, lampada(0xffffff, texRiflesso), 0, 0, 0.03, 0, 0, specchio);
  for (let i = 0; i < 9; i++) [-0.5, 0.5].forEach(function (x) { { const q = S(0.027, m.giallo, x, -0.73 + i * 0.19, 0.05, specchio); lucine.push(q); C(0.018, 0.02, 10, m.oro, x, -0.74 + i * 0.19, 0.028, specchio).rotation.x = Math.PI / 2; } });
  for (let i = 0; i < 5; i++) [0.78, -0.78].forEach(function (y) { { const q = S(0.027, m.giallo, -0.4 + i * 0.2, y + 0.02, 0.05, specchio); lucine.push(q); } });
  { // pouf capitonné
    const vl = M(0x8a6aa6, 0x0c0612, null, 1), P = []; [[0.0, 0.0], [0.265, 0.0], [0.28, 0.03], [0.285, 0.15], [0.28, 0.26], [0.262, 0.31], [0.2, 0.335], [0.08, 0.322], [0.001, 0.314]].forEach(function (q) { P.push(new THREE.Vector2(q[0], q[1])); });
    const g = new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(26), 48), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), y = q.getY(i), k = 1 - 0.035 * Math.pow(Math.abs(Math.sin(Math.atan2(z, x) * 6)), 0.4) * (y > 0.03 && y < 0.3 ? 0 : 0) - 0.03 * Math.pow(1 - Math.abs(Math.sin(Math.atan2(z, x) * 6)), 6) * Math.min(1, y * 8); q.setX(i, x * k); q.setZ(i, z * k); } g.computeVertexNormals();
    const u = new THREE.Mesh(g, vl); u.position.set(1.75, 0, -0.5); gruppo.add(u); S(0.018, m.oro, 1.75, 0.318, -0.5, null, 1, 0.5, 1); }
 blocco(1.47, 2.03, -0.78, -0.22);        // pouf

  // ---------- Armadio con vestiti e scarpe ----------
  // (fase 60) l'armadio si apre: è vuoto dentro (scuro), con un'asta, qualche gruccia, due vestiti di lei e, al centro,
  // la FELPA GIALLA che il ragazzo le aveva regalato (scritta GREENLIGHT in verde). Le due ante girano sui cardini.
  const AX = 1.95, AZ0 = 0.5, AZ1 = 1.9, AH = 2.1;                 // fronte, fianchi, altezza
  const dentro = M(0x2a1a26, 0x0a0408), fuori = m.rosaCh;
  B(0.04, AH - 0.002, AZ1 - AZ0 - 0.08, dentro, 2.465, 0.001, (AZ0 + AZ1) / 2);   // fondo (fase 67: dentro i fianchi)
  // (fase 66) cielo e fondo stanno DENTRO i fianchi (prima le loro facce coincidevano con quelle dei fianchi: flickering)
  B(0.54, 0.04, AZ1 - AZ0 - 0.08, fuori, 2.22, AH - 0.04, (AZ0 + AZ1) / 2);      // cielo
  B(0.54, 0.06, AZ1 - AZ0 - 0.08, fuori, 2.22, 0.001, (AZ0 + AZ1) / 2);          // fondo in basso
  B(0.54, AH, 0.04, fuori, 2.22, 0, AZ0 + 0.02); B(0.54, AH, 0.04, fuori, 2.22, 0, AZ1 - 0.02);   // fianchi (fase 67: 1 cm staccati dal muro)
  B(0.5, 0.012, AZ1 - AZ0 - 0.08, dentro, 2.22, 0.06, (AZ0 + AZ1) / 2);           // pianale scuro
  C(0.012, AZ1 - AZ0 - 0.1, 6, m.grigio, 2.22, 1.82, AZ0 + 0.05).rotation.x = Math.PI / 2;   // asta
  const gruccia = function (z, padre) {
    const g = new THREE.Group(); g.position.set(2.22, 1.82, z); (padre || gruppo).add(g);
    C(0.006, 0.06, 4, m.grigio, 0, -0.02, 0, g);
    const s1 = B(0.008, 0.01, 0.22, m.grigio, 0, -0.05, -0.08, g); s1.rotation.x = 0.45;
    const s2 = B(0.008, 0.01, 0.22, m.grigio, 0, -0.05, 0.08, g); s2.rotation.x = -0.45;
    return g;
  };
  [0.7, 0.85, 1.62, 1.75].forEach(function (z) { gruccia(z); });                   // grucce vuote
  const abito = function (z, y0, y1, l0, l1, col, k) { const g = new THREE.CylinderGeometry(l0, l1, y1 - y0, 36, 14, true), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), b = 0.5 - q.getY(i) / (y1 - y0), f = 1 + 0.13 * b * Math.sin(a * k + b * 2); q.setX(i, q.getX(i) * f * 0.34); q.setZ(i, q.getZ(i) * f * (b < 0.35 && b > 0.2 ? 0.86 : 1)); } g.computeVertexNormals(); const u = new THREE.Mesh(g, M(col, 0, null, 2)); u.position.set(2.22, (y0 + y1) / 2, z); gruppo.add(u); };
  abito(0.78, 1.02, 1.75, 0.11, 0.17, 0x4b3954, 9);                              // un vestito scuro di lei
  abito(1.68, 1.16, 1.75, 0.1, 0.16, 0x6a2338, 7);                               // e uno bordeaux
  // la felpa: un oggetto a sé (si clona per guardarla da vicino); davanti = +z, poi girata verso la stanza
  function felpaGialla() {
    const f = new THREE.Group();
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'); g.scale(4, 4);
    g.fillStyle = '#e3bf16'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 26; i++) { const x = rs() * 128, y = rs() * 110, l = 14 + rs() * 30, a = (rs() - 0.5) * 1.2; g.strokeStyle = i % 2 ? 'rgba(120,84,0,.16)' : 'rgba(255,246,170,.2)'; g.lineWidth = 2 + rs() * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y + a * l, x + l, y + a * l * 0.4); g.stroke(); }
    for (let y = 0; y < 128; y += 0.9) { g.fillStyle = 'rgba(90,60,0,.06)'; g.fillRect(0, y, 128, 0.35); }
    g.fillStyle = '#c9a40a'; g.fillRect(0, 116, 128, 12); for (let x = 0; x < 128; x += 1.6) { g.fillStyle = 'rgba(80,54,0,.3)'; g.fillRect(x, 116, 0.6, 12); }                        // elastico in fondo
    g.fillStyle = 'rgba(255,232,90,.35)'; g.beginPath(); g.moveTo(40, 78); g.lineTo(88, 78); g.lineTo(100, 96); g.lineTo(100, 110); g.lineTo(28, 110); g.lineTo(28, 96); g.fill(); g.strokeStyle = 'rgba(110,78,0,.75)'; g.lineWidth = 0.8; g.stroke();                          // tasca a marsupio
    g.font = 'bold 13.5px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#0c5a1c'; g.strokeText('GREENLIGHT', 64, 50);
    g.fillStyle = '#2fd14a'; g.fillText('GREENLIGHT', 64, 50);
       // laccetti del cappuccio
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    const giallo = M(0xe3bf16, 0x2a2000, null, 2), fronte = M(0xffffff, 0x2a2000, t, 1), polsi = M(0xc9a40a, 0x1e1600, null, 1), LO = PZ.sartoria.loft;
    // (fase 134) forme morbide al posto delle scatole; la scritta è proiettata sul davanti
    const corpoG = LO([{ h: -0.61, rx: 0.2, rz: 0.055 }, { h: -0.58, rx: 0.215, rz: 0.062 }, { h: -0.55, rx: 0.232, rz: 0.074 }, { h: -0.4, rx: 0.232, rz: 0.076 }, { h: -0.2, rx: 0.228, rz: 0.072 }, { h: -0.1, rx: 0.215, rz: 0.066 }, { h: -0.055, rx: 0.15, rz: 0.056 }, { h: -0.04, rx: 0.08, rz: 0.045 }], { lati: 32, esp: 2.5, irregolare: 0.003, seme: 5 });
    { const q = corpoG.attributes.position, u = corpoG.attributes.uv; for (let i = 0; i < q.count; i++) { const dav = q.getZ(i) > -0.004; u.setXY(i, dav ? 0.5 + q.getX(i) / 0.475 : 0.02, dav ? 1 + (q.getY(i) + 0.05) / 0.56 : 0.6); } corpoG.computeVertexNormals(); }
    f.add(new THREE.Mesh(corpoG, fronte));
    f.add(PZ.felpa.scritta(corpoG, -1, -0.32, 0.37, 0.07));                       // (fase 143) la scritta anche dietro
    const tubo = function (sez, mat, padre, sm) { const g = LO(sez, { lati: 18, irregolare: 0.003, seme: sm }); const u = new THREE.Mesh(g, mat); padre.add(u); return u; };
    [-1, 1].forEach(function (l) {                                                // maniche, un po' aperte
      const ma = new THREE.Group(); ma.position.set(l * 0.2, -0.1, 0); ma.rotation.z = l * 0.16; f.add(ma);
      tubo([{ h: -0.5, rx: 0.05, rz: 0.045 }, { h: -0.4, rx: 0.056, rz: 0.05 }, { h: -0.2, rx: 0.062, rz: 0.056 }, { h: -0.03, rx: 0.07, rz: 0.06 }, { h: 0.02, rx: 0.05, rz: 0.045 }], giallo, ma, 6 + l);
      tubo([{ h: -0.56, rx: 0.038, rz: 0.034 }, { h: -0.55, rx: 0.042, rz: 0.038 }, { h: -0.5, rx: 0.044, rz: 0.04 }], polsi, ma, 8);
    });
    const ca = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 10, 26).scale(1.05, 0.62, 1), giallo); ca.rotation.x = 1.15; ca.position.set(0, -0.045, -0.02); f.add(ca);   // il cappuccio abbassato
    const dt = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12, 0, 6.3, 0, 1.7), giallo); dt.scale.set(1.05, 1.0, 0.5); dt.position.set(0, -0.1, -0.075); dt.rotation.x = -2.6; f.add(dt);
    [-1, 1].forEach(function (l) { const g = C(0.004, 0.13, 6, M(0xf2ead8), l * 0.045, -0.2, 0.074, f); g.rotation.z = l * 0.05; });   // laccetti
    return f;
  }
  const felpa = felpaGialla();
  felpa.position.set(2.2, 1.8, 1.22); felpa.rotation.y = -Math.PI / 2; gruppo.add(felpa);
  gruccia(1.22);
  // le ante: perni sui due fianchi; si aprono verso la stanza (apri: 0 = chiuse, 1 = aperte di 115 gradi)
  const texAnta = function (destra) {
    return tex(16, 48, function (g, w, h) {                                          // ante a riquadri con le cornici in rilievo dipinte
      g.fillStyle = '#e9c0cd'; g.fillRect(0, 0, w, h);
      [[2, 2.5, 12, 26], [2, 31, 12, 14.5]].forEach(function (q) { g.fillStyle = '#dba9ba'; g.fillRect(q[0], q[1], q[2], q[3]); g.fillStyle = 'rgba(80,24,48,.4)'; g.fillRect(q[0], q[1], q[2], 0.35); g.fillRect(q[0], q[1], 0.35, q[3]); g.fillStyle = 'rgba(255,240,244,.65)'; g.fillRect(q[0], q[1] + q[3] - 0.35, q[2], 0.35); g.fillRect(q[0] + q[2] - 0.35, q[1], 0.35, q[3]); g.fillStyle = '#e6b9c8'; g.fillRect(q[0] + 1, q[1] + 1, q[2] - 2, q[3] - 2); });
      g.fillStyle = 'rgba(60,16,36,.7)'; g.fillRect(destra ? 0 : w - 0.3, 0, 0.3, h); g.fillStyle = '#8a5a10'; g.fillRect(destra ? 0.75 : 14.55, 21.2, 0.8, 5); g.fillStyle = '#e8bd52'; g.fillRect(destra ? 0.7 : 14.5, 21, 0.7, 5);
    }, 0, 0, 12);
  };
  const ante = [[AZ0, 1, false], [AZ1, -1, true]].map(function (d) {
    const perno = new THREE.Group(); perno.position.set(AX - 0.015, 0.05, d[0]); gruppo.add(perno);
    const anta = new THREE.Mesh(new THREE.BoxGeometry(0.03, AH - 0.1, (AZ1 - AZ0) / 2 - 0.01), [fuori, fuori, fuori, fuori, fuori, fuori]);
    anta.material = [dentro, M(0xffffff, 0x201018, texAnta(d[2])), fuori, fuori, fuori, fuori];
    anta.position.set(0, (AH - 0.1) / 2, d[1] * ((AZ1 - AZ0) / 4)); perno.add(anta);
    return { perno: perno, verso: d[1] };
  });
  let armadioApri = 0, armadioVerso = 0;
  blocco(1.93, 2.5, 0.5, 1.9);
  [[1.55, 1.15, 0xff8fb8, 0.3, 0.06], [1.65, 1.3, 0xffe680, 1.1, 0.05], [1.5, 1.35, 0xc9a6e0, 2.0, 0.07], [1.7, 1.05, 0x8fd0e8, 0.7, 0.05]].forEach(function (c) {
    { const g = new THREE.SphereGeometry(1, 26, 14), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 + 0.13 * Math.sin(x * 7 + c[3] * 5) * Math.sin(z * 6 + c[3] * 3) + 0.06 * Math.sin(x * 15 + z * 11); q.setXYZ(i, x * 0.19 * k, Math.max(0, y + 0.12) * c[4] * 1.25 * k * (1 + 0.35 * Math.sin(x * 9 + z * 7)), z * 0.15 * k); } g.computeVertexNormals(); const u = new THREE.Mesh(g, M(new THREE.Color(c[2]).multiplyScalar(0.78), 0, null, 1)); u.position.set(c[0], 0.002, c[1]); u.rotation.y = c[3]; gruppo.add(u); }                    // vestiti ammucchiati
  });
  [[1.55, 1.8], [1.72, 1.78]].forEach(function (p, i) {                                // scarpe
    const s = new THREE.Group(); s.position.set(p[0], 0, p[1]); s.rotation.y = 0.2 + i * 0.5; gruppo.add(s);
    { const g = PZ.sartoria.loft([{ h: -0.125, rx: 0.025, rz: 0.025, y: 0.045 }, { h: -0.11, rx: 0.038, rz: 0.042, y: 0.055 }, { h: -0.05, rx: 0.042, rz: 0.044, y: 0.056 }, { h: 0.0, rx: 0.043, rz: 0.032, y: 0.046 }, { h: 0.06, rx: 0.046, rz: 0.024, y: 0.038 }, { h: 0.1, rx: 0.038, rz: 0.018, y: 0.033 }, { h: 0.122, rx: 0.018, rz: 0.01, y: 0.028 }], { lati: 18, esp: 2.3, asse: 'z', seme: 3 }); g.computeVertexNormals(); s.add(new THREE.Mesh(g, M(i ? 0xb23a66 : 0xeee6e2, 0, null, 2))); B(0.088, 0.018, 0.245, i ? m.bianco : m.oro, 0, 0, 0, s); }
  });

  // ---------- Cassettiera con la scatola musicale ----------
  B(0.43, 0.65, 0.92, m.legno, -2.275, 0.07, 0.25); B(0.47, 0.03, 0.98, m.legnoSc, -2.265, 0.72, 0.25); [[-2.44, -0.17], [-2.44, 0.67], [-2.1, -0.17], [-2.1, 0.67]].forEach(function (p) { C(0.018, 0.08, 8, m.legnoSc, p[0], 0, p[1]); }); blocco(-2.5, -2.03, -0.25, 0.75);
  [0.15, 0.4, 0.6].forEach(function (y) { [-0.215, 0.215].forEach(function (z) { B(0.014, 0.17, 0.4, m.legnoSc, -2.055, y - 0.045, 0.25 + z); S(0.014, m.oro, -2.04, y + 0.04, 0.25 + z); }); });
  // (fase 70) IL CARILLON: una vera scatola musicale di legno scuro con i profili dorati e i piedini, il coperchio
  // aperto all'indietro con lo specchio dentro, l'interno di velluto rosa, la ballerina col tutù sul suo perno (gira
  // mentre suona) e la chiavetta a farfalla sul fianco. Il davanti guarda la stanza (+x).
  const scatola = new THREE.Group(); scatola.position.set(-2.27, 0.75, 0.0); gruppo.add(scatola);
  {
    const noce = M(0x6a3a22), noceSc = M(0x4a2616), velluto = M(0xd9467c), vellutoSc = M(0xa8325e);
    const specchio = new THREE.MeshPhongMaterial({ color: 0x8e96ac, emissive: 0x141824, specular: 0xb0b0b0, shininess: 80, flatShading: true });
    const W = 0.17, D = 0.24, H = 0.085, SP = 0.012, Y0 = 0.018;          // profondità (x), larghezza (z), altezza, pareti
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (p) { C(0.012, Y0, 6, m.oro, p[0] * (W / 2 - 0.016), 0, p[1] * (D / 2 - 0.016), scatola, 0.009); });   // piedini
    B(W, 0.012, D, noceSc, 0, Y0, 0, scatola);                                        // fondo
    B(SP, H, D, noce, W / 2 - SP / 2, Y0, 0, scatola); B(SP, H, D, noce, -W / 2 + SP / 2, Y0, 0, scatola);   // davanti, dietro
    B(W - 2 * SP, H, SP, noce, 0, Y0, D / 2 - SP / 2, scatola); B(W - 2 * SP, H, SP, noce, 0, Y0, -D / 2 + SP / 2, scatola);   // fianchi
    B(W + 0.006, 0.008, D + 0.006, m.oro, 0, Y0 + 0.012, 0, scatola);                   // profilo dorato in basso
    [-1, 1].forEach(function (s) {                                                      // profilo dorato sul bordo (una cornice: dentro si vede il velluto)
      B(0.016, 0.006, D + 0.004, m.oro, s * (W / 2 - 0.006), Y0 + H - 0.003, 0, scatola);
      B(W + 0.004, 0.006, 0.016, m.oro, 0, Y0 + H - 0.003, s * (D / 2 - 0.006), scatola);
    });
    B(W - 2 * SP, 0.004, D - 2 * SP, velluto, 0, Y0 + H - 0.03, 0, scatola);            // il velluto dentro
    B(0.004, 0.026, 0.05, vellutoSc, W / 2 - SP - 0.002, Y0 + H - 0.03, 0, scatola);     // il vano dei gioielli, davanti
    B(0.003, 0.022, 0.016, m.oro, W / 2 + 0.001, Y0 + 0.03, 0, scatola);                // la serratura
    B(0.004, 0.008, 0.004, noceSc, W / 2 + 0.003, Y0 + 0.036, 0, scatola);
    // il coperchio: incernierato dietro, aperto un po' oltre la verticale; dentro lo specchio, fuori un fregio dorato
    const coperchio = new THREE.Group(); coperchio.position.set(-W / 2, Y0 + H, 0); coperchio.rotation.z = 1.85; scatola.add(coperchio);
    B(W, 0.014, D, noce, W / 2, 0, 0, coperchio);
    B(W - 0.03, 0.003, D - 0.03, specchio, W / 2, -0.002, 0, coperchio);
    B(W - 0.05, 0.003, D - 0.05, m.oro, W / 2, 0.013, 0, coperchio);
    B(W - 0.062, 0.004, D - 0.062, noceSc, W / 2, 0.014, 0, coperchio);
    [-1, 1].forEach(function (s) { C(0.004, 0.03, 6, m.oro, 0, -0.015, s * (D / 2 - 0.03), coperchio).rotation.x = Math.PI / 2; });   // cerniere
    // la chiavetta a farfalla sul fianco
    const chiave = new THREE.Group(); chiave.position.set(-0.02, Y0 + 0.04, D / 2); scatola.add(chiave);
    C(0.004, 0.018, 6, m.oro, 0, 0, 0, chiave).rotation.x = Math.PI / 2;
    [-1, 1].forEach(function (s) { S(0.011, m.oro, 0, s * 0.011, 0.02, chiave, 0.35, 1, 0.7); });
    scatola.userData.chiave = chiave;
  }
  // (fase 71) LA BALLERINA del carillon, come quelle vere: in punta su una gamba, l'altra piegata col piede al
  // ginocchio (passé), il tutù a disco largo e piatto, il corpetto stretto in vita, il collo lungo, lo chignon, le
  // braccia ad arco sopra la testa con le mani che quasi si toccano. Gira sul perno dorato mentre il carillon suona.
  // Alta 9 cm, in pezzi a poche facce come tutto il resto della stanza. Guarda verso la stanza (+x).
  const ballerina = new THREE.Group(); ballerina.position.set(0, 0.09, 0); scatola.add(ballerina);
  {
    const V = THREE.Vector3, SU = new V(0, 1, 0);
    const corpetto = M(0xe0608e), scarpette = M(0xf0a6bf), capelli = M(0x5a3424);
    // un "arto": cilindro da a a b, raggio ra in a e rb in b
    const arto = function (a, b, ra, rb, mat, lati) {
      const d = new V().subVectors(b, a), l = d.length();
      const me = new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, l, lati || 5), mat);
      me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(SU, d.normalize());
      ballerina.add(me); return me;
    };
    const P = function (x, y, z) { return new V(x, y, z); };
    C(0.013, 0.006, 10, m.oro, 0, 0, 0, ballerina);                                       // il perno
    C(0.004, 0.003, 8, m.oro, 0, 0.006, 0, ballerina, 0.0025);
    // la gamba d'appoggio, in punta
    arto(P(0, 0.009, 0), P(0, 0.016, 0), 0.0014, 0.0019, scarpette);
    arto(P(0, 0.016, 0), P(0, 0.031, 0.0005), 0.0019, 0.0026, m.panna);
    arto(P(0, 0.031, 0.0005), P(0.0005, 0.047, 0.002), 0.0026, 0.0036, m.panna);
    // la gamba piegata: il ginocchio in fuori, il piede appoggiato al ginocchio dell'altra
    arto(P(0.0005, 0.047, 0.004), P(0.006, 0.039, 0.016), 0.0034, 0.0025, m.panna);
    arto(P(0.006, 0.039, 0.016), P(0.0015, 0.032, 0.003), 0.0025, 0.0017, m.panna);
    arto(P(0.0015, 0.032, 0.003), P(0.001, 0.031, 0.0005), 0.0017, 0.0013, scarpette);
    // il tutù: due dischi larghi e piatti, un po' irregolari, a strati
    const tutu = C(0.028, 0.0045, 11, m.bianco, 0, 0.044, 0, ballerina, 0.021); tutu.rotation.z = 0.06;
    const tutu2 = C(0.022, 0.004, 11, m.rosaCh, 0, 0.0475, 0, ballerina, 0.012); tutu2.rotation.z = 0.06;
    // il corpetto: stretto in vita, più largo al petto
    arto(P(0, 0.049, 0), P(0, 0.059, 0), 0.0042, 0.0046, corpetto, 6);
    arto(P(0, 0.059, 0), P(0, 0.066, 0), 0.0046, 0.0052, corpetto, 6);
    arto(P(0, 0.066, 0), P(0, 0.0675, 0), 0.0052, 0.0036, m.panna, 6);                    // le spalle
    arto(P(0, 0.067, 0), P(0, 0.073, 0.0003), 0.0017, 0.0016, m.panna);                   // il collo lungo
    S(0.0052, m.panna, 0.0004, 0.0775, 0, ballerina, 0.95, 1.12, 0.95);                    // la testa
    S(0.0052, capelli, -0.0012, 0.0792, 0, ballerina, 0.98, 0.96, 1.02);                   // i capelli raccolti
    S(0.0032, capelli, -0.0045, 0.0835, 0, ballerina);                                     // lo chignon
    // le braccia ad arco sopra la testa (quinta posizione): spalla, gomito, mano
    [-1, 1].forEach(function (s) {
      const sp = P(0, 0.0665, s * 0.0062), go = P(0.0015, 0.0805, s * 0.0118), ma = P(0.002, 0.0905, s * 0.0028);
      arto(sp, go, 0.0017, 0.0014, m.panna);
      arto(go, ma, 0.0014, 0.0011, m.panna);
      S(0.0014, m.panna, ma.x, ma.y, ma.z, ballerina);
    });
  }
  { const co = new THREE.Group(); co.position.set(-2.27, 0.75, 0.5); co.rotation.y = Math.PI / 2 - 0.25; gruppo.add(co); const mu = M(0xe39ab0, 0, null, 1);
    S(0.082, lana, 0, 0.09, 0, co, 1, 1.12, 0.9); S(0.064, lana, 0, 0.225, 0.01, co, 1.02, 1, 0.98); S(0.009, m.nero, -0.024, 0.235, 0.068, co); S(0.009, m.nero, 0.024, 0.235, 0.068, co); S(0.008, mu, 0, 0.218, 0.076, co, 1.3, 0.8, 0.7);
    [-1, 1].forEach(function (q) { const o = S(0.05, lana, q * 0.03, 0.34, -0.005, co, 0.38, 1.5, 0.24); o.rotation.z = -q * 0.14; const d = S(0.04, mu, q * 0.031, 0.34, 0.004, co, 0.26, 1.4, 0.18); d.rotation.z = -q * 0.14; S(0.03, lana, q * 0.045, 0.03, 0.075, co, 0.9, 0.85, 1.4); S(0.024, lana, q * 0.078, 0.12, 0.03, co, 0.8, 1.5, 0.8).rotation.z = q * 0.5; }); }
   // coniglietto di peluche
  B(0.02, 0.2, 0.15, m.panna, -2.4, 0.75, 0.62);                                       // cornice con foto

  // ---------- Porta (muro ovest) ----------
  const porta = new THREE.Group(); porta.position.set(-L + 0.03, 0, 1.6); gruppo.add(porta);
  B(0.07, 2.2, 1.05, m.panna, 0, 0, 0, porta);
  B(0.05, 2.1, 0.9, m.legno, 0.03, 0, 0, porta); [[0.18, 0.62], [0.95, 0.98]].forEach(function (q) { [-0.2, 0.2].forEach(function (z) { B(0.012, q[1], 0.3, m.legnoSc, 0.056, q[0], z, porta); B(0.012, q[1] - 0.06, 0.24, m.legno, 0.062, q[0] + 0.03, z, porta); }); }); S(0.0135, m.oro, 0.062, 1.03, 0.36, porta);
  const maniglia = B(0.06, 0.05, 0.14, M(0xe3b341, 0x3a2a00), 0.09, 1.0, 0.33, porta);
  const lucePorta = B(0.01, 2.1, 0.03, m.giallo, 0.06, 0, -0.43, porta); lucePorta.visible = false;
  const alonePorta = piano(0.9, 2.1, new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0.08, 1.05, 0, Math.PI / 2, 0, porta);

  // ---------- La ragazza: lo stesso modello del fantasma in strada (src/personaggi/ragazza.js), distesa sul pavimento,
  // con la pelle di colore naturale. Accanto alla testa, sul pavimento, la macchia di ketchup ----------
  const ragazza = new THREE.Group(); ragazza.position.set(-0.15, 0.012, 0.1); ragazza.rotation.y = 0.15; gruppo.add(ragazza);
  const ombra = new THREE.Mesh(new THREE.CircleGeometry(0.95, 10), new THREE.MeshBasicMaterial({ color: 0x1c0612, transparent: true, map: NUOVA ? PZ.ps1.alone(255, 255, 255, 3) : null, opacity: NUOVA ? 0.8 : 0.35, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  ombra.rotation.x = -Math.PI / 2; ombra.scale.set(1, 0.4, 1); ombra.position.set(0.12, 0.004, 0); ragazza.add(ombra);
  const modello = PZ.creaRagazza(scena, 'distesa', 3, { naturale: true });
  modello.gruppo.position.set(0.12, 0, 0); ragazza.add(modello.gruppo); modello.mostra();
  // ketchup: una pozza rossa irregolare con schizzi e una colatura, lucida, appoggiata sul pavimento (qui sopra il
  // tappeto) accanto alla tempia destra; il volto resta scoperto
  const texKetchup = tex(64, 64, function (g, w, h) {
    const rk = PZ.ps1.casuale(404);
    g.clearRect(0, 0, w, h);
    function macchia(cx, cy, r, colore) {
      g.fillStyle = colore; g.beginPath();
      for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2, q = r * (0.7 + 0.45 * rk()); const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q * 0.85; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.fill();
    }
    macchia(30, 32, 19, '#a3000c'); macchia(38, 36, 12, '#a3000c'); macchia(22, 26, 10, '#a3000c');
    g.strokeStyle = '#a3000c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, 40); g.lineTo(54, 47); g.lineTo(57, 53); g.stroke();   // colatura
    [[8, 14, 3], [52, 18, 2.5], [12, 50, 2], [57, 33, 2], [45, 56, 1.5], [6, 36, 1.5], [24, 8, 1.5]].forEach(function (p) { macchia(p[0], p[1], p[2], '#a3000c'); });   // schizzi
    macchia(30, 33, 13, '#7d0008'); macchia(34, 36, 7, '#5e0006');                    // più spessa e scura al centro
    g.fillStyle = 'rgba(255,190,176,.5)'; [[26, 27, 3.4, 0.9], [40, 37.5, 1.8, 0.5]].forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], -0.5, 0, 7); g.fill(); });   // riflessi lucidi
  });
  texKetchup.wrapS = texKetchup.wrapT = THREE.ClampToEdgeWrapping;
  const ketchup = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshPhongMaterial({ map: texKetchup, transparent: true, alphaTest: 0.5,
    color: NUOVA ? 0x9a8a8a : 0xffffff, emissive: NUOVA ? 0x0a0000 : 0x2a0002, specular: 0x886a66, shininess: 70, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  ketchup.rotation.set(-Math.PI / 2, 0, 0.6); ketchup.position.set(-0.6, 0.006, 0.3); ragazza.add(ketchup);
  blocco(-0.95, 0.85, -0.1, 0.4);

  // ---------- La pietra d'ambra, ben riconoscibile ----------
  const pietra = PZ.creaPietra(scena);
  pietra.visible = true; pietra.scale.setScalar(2.6);
  // (fase 23) il telefono di Ambra, a terra vicino al suo corpo: rosa, lo schermo acceso sulla chat con la mamma
  const telAmbra = new THREE.Group(); telAmbra.position.set(-0.25, 0.012, 0.62); telAmbra.rotation.y = 0.7; gruppo.add(telAmbra);
  // (fase 61) viola come il suo vestito, con il bordo un tono più chiaro
  B(0.075, 0.01, 0.15, M(0x5f4b69, 0x1a1020), 0, 0, 0, telAmbra);
  B(0.079, 0.006, 0.154, M(0x73607d, 0x1a1020), 0, -0.001, 0, telAmbra);
  piano(0.063, 0.135, lampada(0xffffff, tex(8, 16, function (g, w, h) {
    g.fillStyle = '#ffeaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c2487c'; g.fillRect(0, 0, w, 2);
    g.fillStyle = '#6e4a57'; g.fillRect(1, 4, 5, 2); g.fillRect(1, 7, 6, 2); g.fillRect(1, 10, 4, 2); g.fillRect(1, 13, 5, 2);
  })), 0, 0.0106, 0, 0, -Math.PI / 2, telAmbra).userData.schermo = true;   // (fase 61) sopra il corpo (prima ci finiva dentro)
  const posPietra = new V3(0.95, 0.3, 0.45);
  pietra.position.copy(posPietra);
  const raggio = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.2, 2.4, 8, 1, true), new THREE.MeshBasicMaterial({
    color: 0xffd84a, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  raggio.position.set(posPietra.x, 1.5, posPietra.z); gruppo.add(raggio);
  const luceAmbra = new THREE.PointLight(0xffb430, NUOVA ? 0.85 : 1.2, NUOVA ? 3.2 : 4, 2); luceAmbra.position.set(posPietra.x, 0.7, posPietra.z); gruppo.add(luceAmbra);
  const scintille = [];
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), lampada(0xffe680)); gruppo.add(s); scintille.push(s); }
  let pietraPresa = false;

  // ---------- Luci della stanza ----------
  if (!NUOVA) {
    scena.add(new THREE.HemisphereLight(0xffd9ea, 0x8a4f6a, 0.6));
    const centro = new THREE.PointLight(0xffe2b0, 0.4, 9, 2); centro.position.set(0, 2.4, 0.3); scena.add(centro);
    const lunaLuce = new THREE.PointLight(0xaab8ff, 0.35, 5, 2); lunaLuce.position.set(0.1, 1.6, -2.1); scena.add(lunaLuce);
  }
  const polvere = { p: null, uT: { value: 0 } };
  let rifaiOmbre = 0;
  if (NUOVA) {
    scena.add(new THREE.HemisphereLight(0xc48ad0, 0x5a2c44, 0.46));                    // il buio della stanza, appena rosato
    const cima = new THREE.PointLight(0xffc49a, 0.26, 7, 1.6); cima.position.set(0.1, 2.25, -1.4); scena.add(cima);   // le lucine
    const spec = new THREE.PointLight(0xffc890, 0.42, 3.4, 1.8); spec.position.set(2.05, 1.3, -0.5); scena.add(spec);   // le lampadine dello specchio
    // la luna: entra dalla finestra; quattro lastre invisibili attorno al vano fanno l'ombra del muro
    const luna = new THREE.SpotLight(0x8ea6ff, 0.62, 0, 0.3, 0.4, 0); luna.position.set(1.7, 5.3, -7.6); luna.target.position.set(-0.32, 0, 0.12); scena.add(luna); scena.add(luna.target);
    luna.castShadow = true; luna.shadow.mapSize.set(1024, 1024); luna.shadow.camera.near = 4; luna.shadow.camera.far = 13; luna.shadow.bias = -0.0008; luna.shadow.radius = 2.2;
    const buio = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    [[6, 0.9, 0.1, 0.45], [6, 3, 0.1, 3.62], [3, 1.3, -1.94, 1.5], [3, 1.3, 2.14, 1.5]].forEach(function (q) { const u = new THREE.Mesh(new THREE.BoxGeometry(q[0], q[1], 0.05), buio); u.position.set(q[2], q[3], -L - 0.06); u.castShadow = true; u.userData.fisso = true; gruppo.add(u); });
    luceLetto.castShadow = true; luceLetto.shadow.mapSize.set(512, 512); luceLetto.shadow.bias = -0.004; luceLetto.shadow.radius = 3; luceLetto.shadow.camera.near = 0.12; luceLetto.shadow.camera.far = 7;
    // un velo di luce che scende dalla finestra al pavimento
    const vel = new THREE.MeshBasicMaterial({ color: 0x8ea4ff, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, map: (function () { const t = tex(16, 32, function (g, w, h) { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#ffffff'); a.addColorStop(1, '#000000'); g.fillStyle = a; g.fillRect(0, 0, w, h); const b = g.createLinearGradient(0, 0, w, 0); b.addColorStop(0, '#000'); b.addColorStop(0.25, 'rgba(0,0,0,0)'); b.addColorStop(0.75, 'rgba(0,0,0,0)'); b.addColorStop(1, '#000'); g.fillStyle = b; g.fillRect(0, 0, w, h); }); return t; })() });
    [-0.24, -0.08, 0.08, 0.24, 0.4].forEach(function (d) { const g = new THREE.BufferGeometry(); const a = [d + 0.1, 2.08, -L + 0.05], b = [d + 0.1, 0.92, -L + 0.05], dx = -0.75, c = [d + 0.1 + dx * 0.55, 0.02, -L + 1.6], e = [d + 0.1 + dx, 0.02, -L + 3.0];
      g.setAttribute('position', new THREE.Float32BufferAttribute([].concat(a, b, c, a, c, e), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0.9, 1, 0.1, 1, 0.1, 0, 0.9, 1, 0.1, 0, 0.9, 0], 2)); const u = new THREE.Mesh(g, vel); u.renderOrder = 4; u.userData.fisso = true; gruppo.add(u); });
    // aloni: lucine, lampadine dello specchio, lampada, comodino (un solo disegno)
    gruppo.updateMatrixWorld(true);
    const pa = [], ca = [], sa = [], v = new V3(), alo = function (x, y, z, r0, c) { pa.push(x, y, z); c = new THREE.Color(c); ca.push(c.r, c.g, c.b); sa.push(r0); };
    lucine.forEach(function (b, i) { b.getWorldPosition(v); alo(v.x, v.y, v.z, i < 24 ? 0.34 : 0.26, i < 24 ? 0x7a4c14 : 0x5c3c18); }); alo(-1.28, 0.7, -2.3, 1.0, 0x4a2c0c); alo(-1.28, 0.7, -2.3, 0.4, 0x4a3010); alo(posPietra.x, 0.34, posPietra.z, 0.8, 0x3a2404);
    const ga = new THREE.BufferGeometry(); ga.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); ga.setAttribute('color', new THREE.Float32BufferAttribute(ca, 3)); ga.setAttribute('r', new THREE.Float32BufferAttribute(sa, 1));
    const pMat = function (fr, vs) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { alt: { value: 960 }, uT: polvere.uT }, vertexShader: vs, fragmentShader: fr }); };
    const aloni = new THREE.Points(ga, pMat('varying vec3 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = max(0.0, 1.0 - d); gl_FragColor = vec4(c * a * a, 1.0); }',
      'attribute float r; attribute vec3 color; varying vec3 c; uniform float alt, uT; void main() { c = color * (0.88 + 0.12 * sin(uT * 2.0 + position.x * 7.0)); vec4 q = modelViewMatrix * vec4(position, 1.0); q.z += 0.12; gl_Position = projectionMatrix * q; gl_PointSize = alt * projectionMatrix[1][1] * 0.5 * r * 2.0 / -q.z; }'));
    aloni.frustumCulled = false; aloni.userData.fisso = true; aloni.renderOrder = 5; gruppo.add(aloni); polvere.aloni = aloni;
    // polvere: granelli lenti; si accendono nel raggio di luna e vicino alla lampada e alla pietra
    const NP = 170, pp = []; for (let i = 0; i < NP; i++) { if (i < 90) { const t = rs(); pp.push(0.1 - 0.75 * t + (rs() - 0.5) * 0.8, 1.7 - 1.6 * t + rs() * 0.5, -L + 0.2 + 2.5 * t); } else pp.push((rs() - 0.5) * 4.6, rs() * 2.3, (rs() - 0.5) * 4.4); }
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
    polvere.p = new THREE.Points(gp, pMat('varying vec3 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(c * max(0.0, 1.0 - d * d), 1.0); }',
      'varying vec3 c; uniform float alt, uT; void main() { vec3 p = position + vec3(0.12 * sin(uT * 0.21 + position.z * 5.0), 0.1 * sin(uT * 0.17 + position.x * 7.0), 0.1 * cos(uT * 0.19 + position.y * 6.0)); float k = clamp((p.z + 2.5) / 3.0, 0.0, 1.0); float lu = exp(-6.0 * abs(p.x - 0.1 + 0.75 * k)) * step(p.y, 2.2 - 0.9 * k); float la = exp(-2.2 * distance(p, vec3(-1.28, 0.7, -2.3))), am = exp(-3.0 * distance(p, vec3(0.95, 0.4, 0.45))); c = vec3(0.5, 0.6, 1.0) * lu * 0.55 + vec3(1.0, 0.7, 0.35) * (la + am) * 0.9 + vec3(0.05, 0.035, 0.03); c *= 0.6 + 0.4 * sin(uT * 0.9 + position.x * 31.0); vec4 q = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = clamp(alt * 0.012 / -q.z, 1.0, 6.0); }'));
    polvere.p.frustumCulled = false; polvere.p.userData.fisso = true; polvere.p.renderOrder = 6; gruppo.add(polvere.p);
  }

  // ---------- Pezzi fermi uniti per materiale (fase 134): molti meno disegni ----------
  // restano a sé gli oggetti che si muovono, spariscono o si guardano da vicino
  if (NUOVA) {
    const sciolti = new Set([sveglia, sigarette, scatola, felpa, telAmbra, porta, ragazza, sagoma, vetro, raggio, alonePorta].concat(scintille, lucine, ante.map(function (a) { return a.perno; })));
    gruppo.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(gruppo.matrixWorld).invert(), M4 = new THREE.Matrix4(), sac = new Map(), via = [];
    (function scendi(o) {
      if (sciolti.has(o)) return;
      if (o.isMesh && !o.userData.fisso && !Array.isArray(o.material) && !o.material.transparent && !o.isInstancedMesh) {
        const k = o.material.uuid + (o.userData.noOmbra ? 'n' : 's'); if (!sac.has(k)) sac.set(k, { mat: o.material, no: !!o.userData.noOmbra, g: [] });
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(M4.multiplyMatrices(inv, o.matrixWorld)); sac.get(k).g.push(g); via.push(o);
      }
      o.children.slice().forEach(scendi);
    })(gruppo);
    via.forEach(function (o) { const p = o.parent; o.children.slice().forEach(function (c) { if (!sciolti.has(c)) return; }); if (!o.children.length || o.children.every(function (c) { return via.indexOf(c) >= 0; })) p.remove(o); else o.geometry = new THREE.BufferGeometry(); });
    sac.forEach(function (q) {
      let n = 0; q.g.forEach(function (g) { n += g.attributes.position.count; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2); let k = 0;
      q.g.forEach(function (g) { P.set(g.attributes.position.array, k * 3); if (g.attributes.normal) N.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) T.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2));
      const u = new THREE.Mesh(g, q.mat); u.userData.noOmbra = q.no; gruppo.add(u);
    });
    // chi fa ombra e chi la riceve. Il ragazzo no: la sua ombra segue i passi (gioco.js)
    gruppo.traverse(function (o) { if (!o.isMesh || o.userData.fisso) return; const t = [].concat(o.material)[0]; const luce = t.isMeshBasicMaterial || t.transparent; o.receiveShadow = !luce; o.castShadow = !luce && !o.userData.noOmbra; });
    [sveglia, telAmbra].forEach(function (g) { g.traverse(function (o) { o.castShadow = false; }); });
    rifaiOmbre = 3;
  }

  // ---------- Aggiornamento ----------
  let orologioFermo = true, tOrologio = 0, ore = 3.25;   // (fase 48) la sveglia è ferma da subito
  function aggiorna(t, dt, giocatorePos, renderer) {
    if (NUOVA) {
      polvere.uT.value = t; if (polvere.p) polvere.p.material.uniforms.alt.value = polvere.aloni.material.uniforms.alt.value = PZ.grafica.dim.h;
      // le ombre dei mobili si calcolano solo quando qualcosa si muove (all'inizio e quando si apre l'armadio)
      if (renderer) { const S0 = renderer.shadowMap; if (!S0.enabled) { S0.enabled = true; S0.type = THREE.PCFSoftShadowMap; S0.autoUpdate = false; } if (armadioVerso) rifaiOmbre = 2; if (rifaiOmbre > 0) { rifaiOmbre--; S0.needsUpdate = true; } }
    }
    // (fase 70) la ballerina gira e la chiavetta si svolge mentre il carillon suona
    if (PZ.audio.carillonSuona && PZ.audio.carillonSuona()) { ballerina.rotation.y += dt * 2.1; if (scatola.userData.chiave) scatola.userData.chiave.rotation.z -= dt * 0.6; }
    if (!pietraPresa) {                                                    // la pietra fluttua e brilla
      pietra.position.y = posPietra.y + Math.sin(t * 2) * 0.04; pietra.rotation.y = t * 0.8;
      pietra.brilla(1, t);
      raggio.material.opacity = 0.16 + 0.05 * Math.sin(t * 3);
      scintille.forEach(function (s, i) {
        const a = t * 1.1 + i * 1.047, r = 0.32 + 0.05 * Math.sin(t * 2 + i);
        s.position.set(posPietra.x + Math.cos(a) * r, 0.45 + 0.25 * Math.sin(t * 1.7 + i * 2), posPietra.z + Math.sin(a) * r);
        s.rotation.y = t * 3;
      });
    }
    lucine.forEach(function (b, i) { b.scale.setScalar(0.8 + 0.2 * Math.sin(t * 2 + i)); });
    // sveglia: le lancette corrono finché il protagonista non si avvicina alla pietra, poi restano ferme
    if (!orologioFermo && giocatorePos && Math.hypot(giocatorePos.x - posPietra.x, giocatorePos.z - posPietra.z) < 1.6) orologioFermo = true;
    if (!orologioFermo) { tOrologio += dt; ore += dt * 0.0016; }
    lancetteMin.rotation.z = -(ore % 1) * Math.PI * 2;
    lancetteOre.rotation.z = -(ore / 12) * Math.PI * 2;
    if (!orologioFermo) lancettaSec.rotation.z = -Math.floor(tOrologio) * Math.PI / 30;
    if (armadioVerso) {                                                            // (fase 60) le ante girano
      armadioApri = Math.max(0, Math.min(1, armadioApri + armadioVerso * dt / 0.9));
      const e = armadioApri * armadioApri * (3 - 2 * armadioApri), a = 2.0 * e;   // fino a 115 gradi: le ante si piegano verso il muro
      ante.forEach(function (x) { x.perno.rotation.y = -x.verso * a; });
      if (armadioApri === 0 || armadioApri === 1) armadioVerso = 0;
    }
    if (lucePorta.visible) alonePorta.material.opacity = 0.18 + 0.08 * Math.sin(t * 3);
  }

  return {
    gruppo: gruppo, colliders: colliders, limite: L - 0.3, aggiorna: aggiorna,
    pietra: pietra, posPietra: posPietra,
    prendiPietra: function () { pietraPresa = true; pietra.visible = false; raggio.visible = false; luceAmbra.intensity = 0; scintille.forEach(function (s) { s.visible = false; }); },
    orologioFermo: function () { return orologioFermo; }, ora: function () { return ore; },
    specchio: { vetro: vetro, normale: texRiflesso, anomalia: texAnomalia },
    sagoma: sagoma,
    // (fase 60) gli oggetti da guardare da vicino (si clonano) e l'armadio
    oggetti: { sveglia: sveglia, sigarette: sigarette, scatola: scatola, felpa: felpa, telAmbra: telAmbra },
    mostraFelpa: function (v) { felpa.visible = v; rifaiOmbre = 2; },             // (fase 143) addosso a lui: resta la gruccia vuota
    apriArmadio: function () { if (armadioApri < 1) armadioVerso = 1; }, armadioAperto: function () { return armadioApri >= 1; },
    punti: {
      armadio: new V3(1.5, 0, 1.2),
      specchio: new V3(2.0, 0, -0.5), telefono: new V3(2.1, 0, -2.0), orologio: new V3(-1.0, 0, -2.2),
      sigarette: new V3(1.0, 0, -1.98), telAmbra: new V3(-0.25, 0, 0.62), scatola: new V3(-2.27, 0, 0.0), porta: new V3(-2.45, 0, 1.6), pietra: posPietra
    },
    sblocca: function () { lucePorta.visible = true; maniglia.material = lampada(GIALLO); alonePorta.material.opacity = 0.22; }
  };
};
