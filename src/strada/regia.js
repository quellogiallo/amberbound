// (fase 136) LA REGIA DELLA CORSA: la telecamera e la strada che reagiscono a quello che succede. Non decide niente del
// gioco: legge velocità, salti, schivate, SWAG, Furia e vicinanza del demone, e risponde con immagine e luce.
//   - TELECAMERA (spenta: Genos la preferisce com'era; si riaccende da config.js): accompagna le corsie, si abbassa in velocità, molleggia quando atterri, trema col demone vicino;
//   - POZZANGHERE: le ruote alzano schizzi e lasciano cerchi nell'acqua (solo dove la pozza c'è davvero);
//   - LAMPIONI: quello vicino sfarfalla quando sfiori un'auto, o quando il demone ti è addosso;
//   - SWAG: scintille d'ambra, un'onda sull'asfalto, i lampioni avvampano. FURIA: l'onda corre per tutta la via e la tinge d'oro.
// Quanto forte: config.js -> grafica.regia (0 = spento, 1 = leggera). Chi ha chiesto al telefono "riduci movimento" non
// vede i movimenti di telecamera.
//   const R = PZ.creaRegia({ scena, citta, S, luce })   R.aggiorna(dt, { vic, boost, avanza })   R.cam   R.sfiorata()   R.riposo(dt)   R.reset()
PZ.creaRegia = function (o) {
  const S = o.S, citta = o.citta, C = PZ.CONFIG.grafica.regia || { telecamera: 1, ambiente: 1 }, G = PZ.grafica;
  let fermo = false; try { fermo = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  const KC = fermo ? 0 : C.telecamera, KA = C.ambiente, KS = fermo ? 0 : KA;            // KS: la scia ai bordi (immagine, non telecamera)
  const cam = { x: 0, y: 0, z: 0, gx: 0, roll: 0, fov: 0 }, post = G.regia;
  let t = 0, lato = 0, molla = 0, vMolla = 0, basso = 0, tremo = 0, spinta = 0, alto = 0, oro = 0, scatto = 0, percorso = 0, daSchizzo = 0, lampeggio = 0, attesaL = 0;
  let fasePrima = 'no', superPrima = false, swagPrima = 0, furiaPrima = 0, ondaLunga = false;
  const verso = function (a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); };

  // ---------- Gocce e scintille: un solo disegno; la scheda video calcola le traiettorie ----------
  const NP = 240, dove = new Float32Array(NP * 4).fill(-99), come = new Float32Array(NP * 4); let prossima = 0, sporco = false, gocce = null;
  const attiva = G.gl2() && o.luce && o.luce.uniformi, U = attiva ? o.luce.uniformi : null;
  if (attiva) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
    g.setAttribute('dove', new THREE.BufferAttribute(dove, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('come', new THREE.BufferAttribute(come, 4).setUsage(THREE.DynamicDrawUsage));
    gocce = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uP: { value: 0 }, h: { value: 960 }, uLampCol: U.uLampCol, uLampI: U.uLampI },
      vertexShader: 'attribute vec4 dove, come; uniform float uT, uP, h; varying float a, am; void main() { float e = uT - dove.w; am = step(come.w, 0.0); float vita = mix(0.55, 0.75, am); vec3 p = vec3(dove.x, dove.y, dove.z + uP) + come.xyz * e; p.y -= mix(4.9, 3.0, am) * e * e; a = (e < 0.0 || e > vita || p.y < 0.0) ? 0.0 : 1.0 - e / vita; vec4 q = viewMatrix * vec4(p, 1.0); gl_Position = a > 0.0 ? projectionMatrix * q : vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = clamp(h * abs(come.w) / max(0.3, -q.z), 1.0, h * mix(0.09, 0.03, am)); a *= mix(1.0, 0.16, smoothstep(0.05, 0.12, come.w)); }',
      fragmentShader: 'uniform vec3 uLampCol; uniform float uLampI; varying float a, am; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, s = max(0.0, 1.0 - d * d); vec3 c = mix(vec3(0.20, 0.21, 0.30) + uLampCol * uLampI * 0.35, vec3(2.4, 1.25, 0.22), am); gl_FragColor = vec4(c * a * s, 1.0); }' }));
    gocce.frustumCulled = false; gocce.renderOrder = 6; gocce.userData.senzaOmbra = true; o.scena.add(gocce);
  }
  function getta(x, y, z, vx, vy, vz, misura) { const i = prossima * 4; prossima = (prossima + 1) % NP; dove[i] = x; dove[i + 1] = y; dove[i + 2] = z - percorso; dove[i + 3] = t; come[i] = vx; come[i + 1] = vy; come[i + 2] = vz; come[i + 3] = misura; sporco = true; }
  const caso = Math.random;                                   // (solo immagine: la strada e gli ostacoli usano il loro generatore)
  function schizzi(n, forza, x, z) { for (let i = 0; i < n; i++) { const l = caso() < 0.5 ? -1 : 1; getta(x + l * 0.04, 0.03, z + (caso() - 0.5) * 0.3, l * (0.5 + caso() * 1.5) * forza, (0.9 + caso() * 1.7) * forza, 1 + caso() * 3, 0.01 + caso() * caso() * 0.03); if (i % 3 === 0) getta(x + l * 0.08, 0.05, z, l * (0.4 + caso() * 0.7) * forza, (0.5 + caso() * 0.6) * forza, 2 + caso() * 2, 0.14 + caso() * 0.14); } }   // gocce, e ogni tanto uno sbuffo d'acqua finissima
  function scintille(n, x, y, z) { for (let i = 0; i < n; i++) { const a = caso() * 6.283, v = 1 + caso() * 3.4; getta(x, y, z, Math.cos(a) * v, 0.6 + caso() * 3, Math.sin(a) * v, -(0.02 + caso() * 0.03)); } }

  // quanta acqua c'è sotto un punto della strada: la stessa immagine e lo stesso conto usati per disegnare le pozze
  const dati = attiva ? U.uRumore.value.image : null;
  function acqua(x, z) {
    let t0 = null; for (let i = 0; i < citta.attivi.length; i++) { const q = citta.attivi[i].position.z; if (z <= q && (t0 === null || q < t0)) t0 = q; }
    if (t0 === null) return 0;
    const N = dati.width, u = ((x / 12) % 1 + 1) % 1 * N, v = (((z - t0) / 12) % 1 + 1) % 1 * N, r = dati.data[(Math.floor(v) % N * N + Math.floor(u) % N) * 4] / 255;
    return Math.max(0, Math.min(1, (r - 0.55) / 0.1));
  }
  let onda = 0; function cerchio(x, z, forza) { const q = U.uOnde.value[onda]; onda = (onda + 1) % 3; q.set(x, z, 0.05, forza); }
  function botto(x, forza, tutto) { if (!attiva) return; U.uBotto.value.set(x, 0, 0.3, forza); ondaLunga = tutto; }

  // il lampione più vicino davanti: sfarfalla per un attimo
  function sfarfalla(forza) {
    if (!attiva || lampeggio > 0) return; let mz = 99, l = 1, z0 = 0;
    citta.attivi.forEach(function (g) { [[-1, -6], [1, -18]].forEach(function (s) { const z = g.position.z + s[1], d = Math.abs(z + 11); if (z < -3 && d < mz) { mz = d; l = s[0]; z0 = z; } }); });
    if (mz > 14) return; U.uGuasto.value.set(l, z0, 0); lampeggio = 0.55; U.uGuasto.value.w = forza;
  }
  function sfiorata() { sfarfalla(0.9); scatto = Math.max(scatto, 0.55); }

  function aggiorna(dt, q) {
    if (!(dt > 0)) return; t += dt; percorso += q.avanza;
    const s = S.salto, terra = (s.fase === 'no' || s.fase === 'atterra') && !(S.hVolo > 0.05), furia = S.furia > 0;
    // --- momenti ---
    if (s.fase === 'atterra' && fasePrima === 'aria') { vMolla -= superPrima ? 1.5 : 0.85; if (attiva && KA) { const a = acqua(S.x, 0); schizzi(superPrima ? 34 : a > 0.3 ? 20 : 8, superPrima ? 1.5 : 0.8 + 0.5 * a, S.x, 0.1); cerchio(S.x, 0.1, 1); } }
    if ((S.swag || 0) > swagPrima && KA) { botto(S.x, 0.8, false); if (attiva) scintille(44, S.x, 0.4, 0); }
    if (furia && !(furiaPrima > 0) && KA) { botto(S.x, 1.15, true); if (attiva) scintille(60, S.x, 0.8, 0); }
    fasePrima = s.fase; superPrima = !!s.super; swagPrima = S.swag || 0; furiaPrima = S.furia;
    // --- telecamera ---
    const v = Math.max(0, Math.min(1, ((S.velBici || S.vel) - 12) / 18)), vi = Math.max(0, Math.min(1, (q.vic - 0.45) / 0.55)), k = S.sguardo ? 0 : KC;
    lato = verso(lato, Math.max(-0.3, Math.min(0.3, S.vx * 0.045)), 7, dt); basso = verso(basso, v, 2.5, dt); tremo = verso(tremo, vi * vi, 3, dt); spinta = verso(spinta, q.boost, q.boost > spinta ? 9 : 3, dt); alto = verso(alto, s.h || 0, 10, dt);
    oro = verso(oro, furia ? 1 : 0, furia ? 5 : 2.6, dt); scatto = verso(scatto, 0, 5, dt);
    for (let r = dt; r > 0; r -= 0.012) { const e = Math.min(0.012, r); vMolla += (-170 * molla - 17 * vMolla) * e; molla += vMolla * e; }
    const T1 = Math.sin(t * 23) + 0.6 * Math.sin(t * 37 + 1), T2 = Math.sin(t * 29 + 2) + 0.6 * Math.sin(t * 41);
    cam.x = k * 0.016 * tremo * T1; cam.y = k * (0.15 * alto + molla - 0.13 * basso - 0.12 * spinta - 0.08 * oro + 0.013 * tremo * T2); cam.z = k * (0.22 * spinta + 0.1 * oro);
    cam.gx = k * lato; cam.roll = k * (-0.05 * lato + 0.0035 * tremo * T2); cam.fov = k * (4.5 * spinta + 3 * oro);
    // --- immagine: scia ai bordi in velocità, colori separati per un attimo quando sfiori ---
    post.scia = (S.sguardo ? 0 : KS) * (0.014 * basso * basso + 0.055 * spinta + 0.024 * oro); post.aberra = 0.05 * scatto * KS + 0.04 * spinta * KS; post.espo = 1 + 0.05 * oro * KA; post.oro = 0.55 * oro * KA;
    if (!attiva) return;
    // --- acqua ---
    if (KA && terra && S.invul <= 0.01) {
      daSchizzo += q.avanza;
      if (daSchizzo > 0.28) { daSchizzo = Math.min(daSchizzo - 0.28, 0.28); const a = acqua(S.x, -0.5); if (a > 0.35) { schizzi(2 + Math.round(3 * a), 0.45 + 0.4 * a, S.x, -0.45); if (caso() < 0.16) cerchio(S.x, -0.3, 0.7 * a); } }
    }
    for (let i = 0; i < 3; i++) { const w = U.uOnde.value[i]; if (w.w > 0) { w.y += q.avanza; w.z += dt * 2.2; w.w = Math.max(0, w.w - dt * 1.1); } }
    // --- l'onda di luce ---
    const b = U.uBotto.value; if (b.w > 0) { b.y += q.avanza * 0.4; b.z += dt * (ondaLunga ? 62 : 26); b.w = Math.max(0, b.w - dt * (ondaLunga ? 0.62 : 1.5)); } else if (!furia) b.z = 200;
    U.uOro.value = oro * KA;
    // --- lampioni ---
    U.uReaz.value = 1 + KA * (0.25 * oro + 0.6 * spinta);
    attesaL -= dt; if (vi > 0.3 && attesaL <= 0) { attesaL = 0.8 + caso() * 0.9; sfarfalla(0.5 + 0.5 * vi); }
    const g = U.uGuasto.value; g.y += q.avanza;
    if (lampeggio > 0) { lampeggio -= dt; g.z = lampeggio > 0 ? g.w * KA * (Math.sin(lampeggio * 61) * Math.sin(lampeggio * 23 + 1) > -0.1 ? 1 : 0.15) * Math.min(1, lampeggio * 6) : 0; }
    // --- gocce ---
    const m = gocce.material.uniforms; m.uT.value = t; m.uP.value = percorso; m.h.value = G.dim.h || 960;
    if (sporco) { gocce.geometry.attributes.dove.needsUpdate = gocce.geometry.attributes.come.needsUpdate = true; sporco = false; }
  }
  // fuori dalla corsa (cattura, sotterraneo, finale, menu): tutto torna normale piano piano
  function riposo(dt) {
    spinta = verso(spinta, 0, 5, dt); oro = verso(oro, 0, 5, dt); scatto = verso(scatto, 0, 5, dt); basso = verso(basso, 0, 3, dt);
    post.scia = KS * 0.055 * spinta; post.aberra = 0.05 * scatto * KS; post.espo = 1 + 0.05 * oro * KA; post.oro = 0.55 * oro * KA;
    if (attiva) { U.uOro.value = oro * KA; U.uReaz.value = 1 + KA * (0.25 * oro + 0.6 * spinta); U.uBotto.value.w = Math.max(0, U.uBotto.value.w - dt * 2); U.uGuasto.value.z = 0; lampeggio = 0; }
  }
  function reset() {
    lato = molla = vMolla = basso = tremo = spinta = alto = oro = scatto = lampeggio = 0; percorso = 0; fasePrima = 'no'; superPrima = false; swagPrima = 0; furiaPrima = 0;
    cam.x = cam.y = cam.z = cam.gx = cam.roll = cam.fov = 0; dove.fill(-99); sporco = true; riposo(0.001);
    if (attiva) { U.uBotto.value.set(0, 0, 200, 0); U.uOnde.value.forEach(function (w) { w.w = 0; }); }
  }
  reset();
  return { cam: cam, aggiorna: aggiorna, sfiorata: sfiorata, riposo: riposo, reset: reset, acqua: acqua, attiva: !!attiva };
};
