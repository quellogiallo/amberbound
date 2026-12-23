// IL FANTASMA DELLA RAGAZZA: un'allucinazione che compare in strada e ostacola il ragazzo.
// È la ragazza della cameretta (vestito viola, capelli scuri lunghi), fatta con gli stessi strumenti del protagonista
// (forme a sezioni sfaccettate e stoffe dipinte a pixel di sartoria.js, materiali opachi, ombreggiatura piatta):
// stesso mondo, stesse proporzioni da videogioco PS2. Il modello del ragazzo non è toccato.
// Pelle bianchissima, freddo bagliore attorno, una ferita rossa che cola dalla tempia destra, occhi segnati dal pianto.
//
// Sei pose (ogni ragazza nasce in una posa e resta in quella). Da SALTARE (basse, come una transenna):
//   'seduta'       seduta per terra, ginocchia al petto, il viso tra le mani, singhiozza;
//   'ginocchio'    in ginocchio sui talloni, piegata in avanti, il viso coperto: si dondola;
//   'rannicchiata' stesa su un fianco, rannicchiata, trema.
// Da EVITARE cambiando corsia (in piedi):
//   'piedi'        ti guarda e ti saluta con la mano;
//   'fissa'        immobile, braccia abbandonate, testa piegata: ti fissa, e ogni tanto la testa scatta;
//   'braccia'      ti tende le braccia come per fermarti.
// Più una posa per la cameretta: 'distesa', supina sul pavimento (con opzioni.naturale: la stessa ragazza, viva, con la
// pelle di colore naturale, senza bagliore freddo, senza alone e senza sfarfallio).
// Interfaccia uguale a quella delle sagome (demone.js): gruppo, visibile, larghezza, mostra, nascondi, appari,
// svanisci, aggiorna(dt, intensita). Per restare leggera i pezzi che non si muovono sono uniti per materiale.
PZ.creaRagazza = function (scena, posa, seme, opzioni) {
  const V3 = THREE.Vector3, S = PZ.sartoria;
  // (fase 134) braccia, gambe, gonna e capelli lunghi avevano le facce rivolte verso l'interno (si vedeva il guscio vuoto
  // e agli snodi restavano anelli scuri). Qui ogni forma si controlla: se è al rovescio si gira
  const L = function (sez, o) {
    const g = S.loft(sez, o), P = g.attributes.position.array, U = g.attributes.uv.array, n = P.length / 3;
    let cx = 0, cy = 0, cz = 0, vol = 0; for (let i = 0; i < P.length; i += 3) { cx += P[i] / n; cy += P[i + 1] / n; cz += P[i + 2] / n; }
    for (let i = 0; i < P.length; i += 9) {
      const ax = P[i] - cx, ay = P[i + 1] - cy, az = P[i + 2] - cz, bx = P[i + 3] - cx, by = P[i + 4] - cy, bz = P[i + 5] - cz, dx = P[i + 6] - cx, dy = P[i + 7] - cy, dz = P[i + 8] - cz;
      vol += ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx);
    }
    if (vol < 0) {
      for (let i = 0; i < P.length; i += 9) for (let c = 0; c < 3; c++) { const t = P[i + 3 + c]; P[i + 3 + c] = P[i + 6 + c]; P[i + 6 + c] = t; }
      for (let i = 0; i < U.length; i += 6) for (let c = 0; c < 2; c++) { const t = U[i + 2 + c]; U[i + 2 + c] = U[i + 4 + c]; U[i + 4 + c] = t; }
      g.computeVertexNormals();
    }
    return g;
  };
  const CHIUSI = posa === 'distesa';                       // gli occhi: chiusi nella cameretta, aperti altrove
  const PI = Math.PI, NATURALE = !!(opzioni && opzioni.naturale);

  // ---------- Materiali: stesse stoffe dipinte del ragazzo, nei colori della ragazza (sbiaditi) ----------
  const LUME = PZ.grafica && PZ.grafica.gl2() ? 0.62 : 1;      // (fase 134) col bagliore nuovo il fantasma brillava troppo e nascondeva il viso
  const fredda = function (m, k) { if (!NATURALE) m.emissive = new THREE.Color(0x1c2434).multiplyScalar((k || 1) * LUME); return m; };   // luce propria fredda (solo il fantasma)
  const VESTITO = [0x34263c, 0x4b3954, 0x5f4b69, 0x73607d];
  const vestito = fredda(S.materiale({ colori: VESTITO, pieghe: 14, piegheIn: [0.1, 0.9], pendenza: 0.7, coste: 2, cuciture: [0.25, 0.75], seme: 61 }));
  const gonna = fredda(S.materiale({ colori: VESTITO, pieghe: 18, piegheIn: [0, 1], pendenza: 0.15, coste: 2, seme: 62 }));
  const manica = fredda(S.materiale({ colori: VESTITO, pieghe: 10, pendenza: 0.9, coste: 3, seme: 63 }));
  // pelle: bianchissima per il fantasma; nella cameretta un incarnato naturale (stessi quattro toni, stesse ombre)
  const PELLE = NATURALE ? [0xc4927e, 0xdcab93, 0xedc1a8, 0xf7d5bf] : [0xaeb7c3, 0xc9d1da, 0xdde3e9, 0xeef2f6];
  const pelle = fredda(S.materiale({ materia: 'pelle', colori: [PELLE[1], PELLE[2], PELLE[2], PELLE[3]], pieghe: 0, seme: 64, dipingi: function (m, C, Lt, rnd) {
    for (let j = 0; j < Lt; j++) for (let i = 0; i < Lt; i++) if (rnd() < 0.06) m(i, j, C[1], 0.3);
  } }), 1.6);
  pelle.flatShading = false;
  const CAPELLI = [0x0b0710, 0x130c18, 0x1c1222, 0x2a1a2d];
  const capelli = fredda(S.materiale({ grezzo: true, colori: CAPELLI, pieghe: 22, piegheIn: [0, 1], pendenza: 0.05, seme: 65 }), 0.6);
  const scarpe = fredda(S.materiale({ colori: [0x0e0c12, 0x16131b, 0x201b26, 0x2c2633], pieghe: 2, seme: 66 }), 0.4);
  // (fase 134) il viso: stessa ragazza (occhi scuri e lucidi, occhiaie del pianto, trucco colato, bocca piegata in giù,
  // la ferita alla tempia destra), dipinta con sfumature vere al posto dei pixel. u attorno alla testa (davanti 0,5; la SUA
  // destra è u < 0,5), v dal mento in su. I rilievi (naso, labbra, orbite) sono nella forma della testa, qui sotto.
  const viso = (function () {
    const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'), rnd = S.caso(67), h = function (c) { return '#' + c.toString(16).padStart(6, '0'); };
    const X = function (u) { return u * N; }, Y = function (v) { return (1 - v) * N; };
    const sf = function (u, v, ru, rv, col, a) { g.save(); g.translate(X(u), Y(v)); g.scale(ru * N, rv * N); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(' + col + ',' + a + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    const li = function (pt, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(pt[0][0]), Y(pt[0][1])); if (pt.length === 3) g.quadraticCurveTo(X(pt[1][0]), Y(pt[1][1]), X(pt[2][0]), Y(pt[2][1])); else pt.slice(1).forEach(function (p) { g.lineTo(X(p[0]), Y(p[1])); }); g.stroke(); };
    g.fillStyle = h(PELLE[2]); g.fillRect(0, 0, N, N);
    const om = NATURALE ? '150,92,78' : '110,122,146', ro = NATURALE ? '214,120,108' : '150,130,160', lu = NATURALE ? '255,232,214' : '255,255,255';
    [0, 1].forEach(function (u) { const q = g.createLinearGradient(X(u), 0, X(u ? 0.68 : 0.32), 0); q.addColorStop(0, 'rgba(' + om + ',.55)'); q.addColorStop(1, 'rgba(' + om + ',0)'); g.fillStyle = q; g.fillRect(0, 0, N, N); });   // lati e nuca in ombra
    for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(' + om + ',.07)' : 'rgba(' + lu + ',.08)'; g.fillRect(rnd() * N, rnd() * N, 2, 2); }
    [-1, 1].forEach(function (s) { sf(0.5 + s * 0.105, 0.44, 0.06, 0.06, ro, 0.42); sf(0.5 + s * 0.072, 0.565, 0.062, 0.07, om, 0.6); sf(0.5 + s * 0.03, 0.5, 0.022, 0.08, om, 0.35); });   // guance, orbite, lati del naso
    sf(0.5, 0.47, 0.016, 0.07, lu, 0.5); sf(0.5, 0.41, 0.045, 0.012, om, 0.55); sf(0.5, 0.29, 0.05, 0.02, om, 0.4); sf(0.5, 0.7, 0.12, 0.07, lu, 0.28); sf(0.5, 0.23, 0.05, 0.035, lu, 0.25);
    [-1, 1].forEach(function (s) { sf(0.5 + s * 0.012, 0.418, 0.007, 0.007, '60,30,34', 0.75); });                             // narici
    [-1, 1].forEach(function (s) {
      const e = 0.5 + s * 0.072, w = 0.037, v = 0.555, inn = e - s * w, est = e + s * w;
      if (CHIUSI) {
        // palpebre abbassate: la curva morbida delle ciglia, la piega sopra, le ciglia
        sf(e, v + 0.012, 0.042, 0.03, lu, 0.35); sf(e, v - 0.004, 0.044, 0.018, om, 0.6);
        li([[inn, v], [e, v - 0.026], [est, v + 0.002]], 5, '#241620'); li([[inn, v + 0.022], [e, v + 0.034], [est, v + 0.018]], 1.6, 'rgba(' + om + ',.8)');
        for (let k = 0; k <= 8; k++) { const t = k / 8, x = inn + (est - inn) * t, y = v - 0.05 * t * (1 - t) + 0.001; li([[x, y], [x + s * 0.004 * (t - 0.2), y - 0.012 - 0.004 * t]], 1.7, '#1d1119'); }
      } else {
        g.save(); g.beginPath(); g.moveTo(X(inn), Y(v)); g.quadraticCurveTo(X(e), Y(v + 0.05), X(est), Y(v + 0.004)); g.quadraticCurveTo(X(e), Y(v - 0.03), X(inn), Y(v)); g.clip();
        g.fillStyle = NATURALE ? '#efe4e2' : '#dfe6f0'; g.fillRect(0, 0, N, N);
        const D = function (x, y, q, c) { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), q, 0, 7); g.fill(); };
        D(e, v + 0.006, 11.5, '#1a1016'); D(e, v + 0.006, 10, NATURALE ? '#4a2a1e' : '#2c2a40'); D(e, v + 0.006, 5.2, '#060408'); D(e + 0.007, v + 0.014, 3, '#ffffff'); D(e - 0.008, v - 0.004, 1.5, 'rgba(255,255,255,.7)');
        const q = g.createLinearGradient(0, Y(v + 0.03), 0, Y(v)); q.addColorStop(0, 'rgba(20,10,24,.75)'); q.addColorStop(1, 'rgba(20,10,24,0)'); g.fillStyle = q; g.fillRect(0, 0, N, N); g.restore();
        li([[inn, v], [e, v + 0.052], [est + s * 0.006, v + 0.004]], 5, '#160d16'); li([[inn, v], [e, v - 0.031], [est, v + 0.004]], 1.8, 'rgba(60,30,50,.8)'); li([[inn + s * 0.006, v + 0.028], [e, v + 0.052], [est, v + 0.024]], 1.5, 'rgba(' + om + ',.8)');
      }
      sf(e, v - 0.048, 0.042, 0.02, '92,70,104', NATURALE ? 0.32 : 0.55);                                                       // occhiaie
      li([[e - s * 0.036, v + 0.088], [e - s * 0.004, v + 0.104], [e + s * 0.044, v + 0.068]], 5.5, 'rgba(38,24,38,.85)');       // sopracciglia tristi
      // trucco colato: due righe sottili che si allungano sulle guance
      [[-0.012, 0.13], [0.012, 0.2]].forEach(function (c) { const x = e + s * c[0]; g.save(); const q = g.createLinearGradient(0, Y(v - 0.03), 0, Y(v - 0.03 - c[1])); q.addColorStop(0, 'rgba(44,32,56,.75)'); q.addColorStop(1, 'rgba(70,60,90,0)'); li([[x, v - 0.03], [x + s * 0.007, v - 0.03 - c[1] * 0.5], [x + s * 0.003, v - 0.03 - c[1]]], 3, q); g.restore(); });
    });
    // bocca piccola, socchiusa, piegata in giù
    const lb = NATURALE ? ['#a8565c', '#c06a6c'] : ['#7d6480', '#957a94'];
    g.fillStyle = lb[0]; g.beginPath(); g.moveTo(X(0.458), Y(0.328)); g.quadraticCurveTo(X(0.478), Y(0.357), X(0.493), Y(0.353)); g.lineTo(X(0.5), Y(0.348)); g.lineTo(X(0.507), Y(0.353)); g.quadraticCurveTo(X(0.522), Y(0.357), X(0.542), Y(0.328)); g.quadraticCurveTo(X(0.5), Y(0.345), X(0.458), Y(0.328)); g.fill();
    g.fillStyle = lb[1]; g.beginPath(); g.moveTo(X(0.462), Y(0.329)); g.quadraticCurveTo(X(0.5), Y(0.341), X(0.538), Y(0.329)); g.quadraticCurveTo(X(0.5), Y(0.286), X(0.462), Y(0.329)); g.fill(); sf(0.5, 0.313, 0.018, 0.008, lu, 0.4);
    li([[0.456, 0.326], [0.5, 0.346], [0.544, 0.326]], 2.6, 'rgba(50,18,28,.9)');
    // dietro le orecchie e sulla nuca, sotto la calotta: capelli (prima si vedeva la pelle)
    [[0, 0.215], [0.785, 1]].forEach(function (b, k) { const x0 = X(b[0]), x1 = X(b[1]), q = g.createLinearGradient(k ? x0 - 16 : x1 + 16, 0, k ? x0 + 6 : x1 - 6, 0); q.addColorStop(0, 'rgba(22,14,28,0)'); q.addColorStop(1, 'rgba(22,14,28,1)'); g.fillStyle = q; g.fillRect(k ? x0 - 16 : 0, 0, x1 - x0 + 16, N); });
    // la ferita sulla tempia destra
    sf(0.33, 0.62, 0.04, 0.045, '150,30,34', 0.55); [['#8a0f16', 0.016], ['#5c060c', 0.009]].forEach(function (c) { g.fillStyle = c[0]; g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * 6.283, q = c[1] * (0.75 + 0.5 * rnd()); g.lineTo(X(0.33 + Math.cos(a) * q), Y(0.62 + Math.sin(a) * q * 1.3)); } g.fill(); });
    li([[0.33, 0.61], [0.326, 0.5], [0.338, 0.37]], 4, '#8a0f16'); li([[0.337, 0.61], [0.345, 0.55], [0.343, 0.49]], 2.6, '#7a0c12');
    const t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping;
    return PZ.materia(fredda(new THREE.MeshPhongMaterial({ map: t, specular: 0x000000, shininess: 0, flatShading: false }), 1.6), 'pelle');
  })();
  const rosso = new THREE.MeshPhongMaterial({ color: 0x6e070c, emissive: 0x160002, specular: 0x552222, shininess: 30, flatShading: true });

  // ---------- Scheletro (articolazioni come quelle del ragazzo, un po' più piccole) ----------
  function gruppo(genitore, x, y, z) { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.order = 'YXZ'; genitore.add(o); return o; }
  function pezzo(genitore, geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; genitore.add(m); return m; }
  const radice = new THREE.Group(); radice.rotation.order = 'YXZ';
  const bacino = gruppo(radice, 0, 0.86, 0);
  const busto = gruppo(bacino, 0, 0.06, 0);
  const collo = gruppo(busto, 0, 0.44, 0);
  const testa = gruppo(collo, 0, 0.055, 0.008);
  const arti = {};
  [['sx', 1], ['dx', -1]].forEach(function (l) {
    const n = l[0], s = l[1];
    const spalla = gruppo(busto, s * 0.155, 0.4, -0.005), gomito = gruppo(spalla, 0, -0.26, 0), polso = gruppo(gomito, 0, -0.235, 0);
    const anca = gruppo(bacino, s * 0.082, -0.04, 0), ginocchio = gruppo(anca, 0, -0.41, 0), caviglia = gruppo(ginocchio, 0, -0.39, 0);
    arti[n] = { spalla: spalla, gomito: gomito, polso: polso, anca: anca, ginocchio: ginocchio, caviglia: caviglia, s: s };
    // braccio: manica lunga e stretta, polsino a coste; mano pallida
    pezzo(spalla, L([{ h: 0.034, rx: 0.008, rz: 0.008, x: s * -0.02 }, { h: 0.03, rx: 0.024, rz: 0.026, x: s * -0.014 }, { h: 0.018, rx: 0.037, rz: 0.039, x: s * -0.007 }, { h: 0.0, rx: 0.045, rz: 0.046, x: s * -0.002 }, { h: -0.035, rx: 0.048, rz: 0.048 }, { h: -0.12, rx: 0.044, rz: 0.043 }, { h: -0.22, rx: 0.038, rz: 0.037 }, { h: -0.275, rx: 0.034, rz: 0.034 }],
      { lati: 14, irregolare: 0.003, seme: 70 + s }), manica);
    pezzo(gomito, new THREE.IcosahedronGeometry(0.0375, 2), manica);
    pezzo(gomito, L([{ h: 0.02, rx: 0.034, rz: 0.034 }, { h: -0.07, rx: 0.036, rz: 0.035 }, { h: -0.15, rx: 0.031, rz: 0.029 }, { h: -0.205, rx: 0.029, rz: 0.026 }, { h: -0.228, rx: 0.031, rz: 0.027 }, { h: -0.234, rx: 0.024, rz: 0.02 }],
      { lati: 14, irregolare: 0.003, seme: 72 + s }), manica);
    // (fase 134) mano vera: palmo, quattro dita in due segmenti e il pollice. Rilassata, appena chiusa
    pezzo(polso, L([{ h: 0.02, rx: 0.022, rz: 0.017 }, { h: -0.012, rx: 0.025, rz: 0.016 }, { h: -0.045, rx: 0.034, rz: 0.015 }, { h: -0.078, rx: 0.033, rz: 0.0125 }, { h: -0.088, rx: 0.026, rz: 0.009 }], { lati: 12, esp: 2.5, seme: 74 + s }), pelle);
    // (fase 137) il pollice era dal lato sbagliato rispetto al palmo (mani scambiate): ora la sinistra è una sinistra e la
    // destra una destra. Il palmo guarda verso +z dell'osso; nelle pose in piedi il polso lo gira verso il corpo
    const cu = posa === 'distesa' ? 0.5 : posa === 'braccia' ? 0.12 : posa === 'piedi' ? 0.1 : 0.32;
    [[0.023, 0.052, 1.1], [0.008, 0.058, 1], [-0.008, 0.054, 1.08], [-0.023, 0.043, 1.25]].forEach(function (d, k) {
      const a = gruppo(polso, s * d[0], -0.083, 0); a.rotation.set(-cu * 0.6 * d[2], 0, s * d[0] * 3.2);
      pezzo(a, L([{ h: 0.008, rx: 0.0078, rz: 0.0078 }, { h: -d[1] * 0.28, rx: 0.0072, rz: 0.0072 }, { h: -d[1] * 0.52, rx: 0.0068, rz: 0.0068 }], { lati: 7, seme: 90 + k }), pelle);
      const b = gruppo(a, 0, -d[1] * 0.5, 0); b.rotation.set(-cu * 1.2 * d[2], 0, 0);
      pezzo(b, L([{ h: 0.006, rx: 0.0066, rz: 0.0068 }, { h: -d[1] * 0.3, rx: 0.006, rz: 0.006 }, { h: -d[1] * 0.46, rx: 0.0046, rz: 0.0046 }, { h: -d[1] * 0.5, rx: 0.0015, rz: 0.0015 }], { lati: 7, seme: 94 + k }), pelle);
    });
    const po = gruppo(polso, s * 0.026, -0.03, -0.004); po.rotation.set(-0.45, 0, s * 0.62);
    pezzo(po, L([{ h: 0.012, rx: 0.011, rz: 0.011 }, { h: -0.02, rx: 0.0098, rz: 0.0095 }, { h: -0.042, rx: 0.0082, rz: 0.0078 }, { h: -0.056, rx: 0.0055, rz: 0.005 }, { h: -0.06, rx: 0.0015, rz: 0.0015 }], { lati: 8, seme: 98 }), pelle);
    // gamba: nuda e pallida sotto la gonna, scarpette scure
    pezzo(anca, L([{ h: 0.02, rx: 0.066, rz: 0.07 }, { h: -0.08, rx: 0.065, rz: 0.069 }, { h: -0.2, rx: 0.056, rz: 0.06 }, { h: -0.32, rx: 0.046, rz: 0.049 }, { h: -0.385, rx: 0.0415, rz: 0.0445 }, { h: -0.41, rx: 0.0405, rz: 0.0435 }],
      { lati: 18, irregolare: 0, apertoSopra: true, apertoSotto: true, seme: 76 + s }), pelle);
    pezzo(ginocchio, new THREE.IcosahedronGeometry(0.0405, 3).scale(1, 1, 1.07), pelle);          // il ginocchio: niente più buchi quando si piega
    pezzo(ginocchio, L([{ h: 0.0, rx: 0.0405, rz: 0.0432 }, { h: -0.03, rx: 0.0405, rz: 0.043, z: -0.002 }, { h: -0.1, rx: 0.043, rz: 0.048, z: -0.009 }, { h: -0.17, rx: 0.04, rz: 0.045, z: -0.01 }, { h: -0.27, rx: 0.031, rz: 0.034, z: -0.005 }, { h: -0.35, rx: 0.0255, rz: 0.028 }, { h: -0.395, rx: 0.026, rz: 0.029 }],
      { lati: 18, irregolare: 0, apertoSopra: true, apertoSotto: true, seme: 78 + s }), pelle);
    // ballerina scura: tacco tondo, punta affusolata, scollo sul piede
    pezzo(caviglia, L([{ h: -0.064, rx: 0.012, rz: 0.012, y: -0.04 }, { h: -0.056, rx: 0.025, rz: 0.021, y: -0.038 }, { h: -0.03, rx: 0.032, rz: 0.029, y: -0.035 }, { h: 0.01, rx: 0.033, rz: 0.03, y: -0.038 }, { h: 0.06, rx: 0.038, rz: 0.026, y: -0.044 }, { h: 0.1, rx: 0.038, rz: 0.021, y: -0.049 },
      { h: 0.135, rx: 0.028, rz: 0.016, y: -0.054 }, { h: 0.15, rx: 0.01, rz: 0.009, y: -0.058 }], { lati: 14, esp: 2.3, asse: 'z', seme: 80 + s }), scarpe);
    pezzo(caviglia, L([{ h: 0.02, rx: 0.026, rz: 0.029 }, { h: -0.02, rx: 0.028, rz: 0.034, z: 0.006 }, { h: -0.035, rx: 0.028, rz: 0.044, z: 0.016 }], { lati: 12, seme: 88 }), pelle);
  });
  // busto: corpetto aderente, scollo tondo
  pezzo(busto, L([{ h: -0.07, rx: 0.12, rz: 0.085 }, { h: 0.05, rx: 0.115, rz: 0.08 }, { h: 0.2, rx: 0.14, rz: 0.098, z: 0.01 }, { h: 0.3, rx: 0.15, rz: 0.095 },
    { h: 0.375, rx: 0.164, rz: 0.088 }, { h: 0.408, rx: 0.155, rz: 0.08 }, { h: 0.43, rx: 0.12, rz: 0.069 }, { h: 0.446, rx: 0.075, rz: 0.057 }, { h: 0.452, rx: 0.05, rz: 0.048 }], { lati: 22, esp: 2.2, irregolare: 0.002, seme: 81 }), vestito);
  pezzo(busto, L([{ h: -0.085, rx: 0.126, rz: 0.09 }, { h: -0.075, rx: 0.131, rz: 0.095 }, { h: -0.045, rx: 0.129, rz: 0.094 }, { h: -0.035, rx: 0.122, rz: 0.087 }], { lati: 22, esp: 2.3, seme: 89 }), scarpe);   // la cintura sottile
  // gonna a campana fino al ginocchio, aperta sotto
  // (fase 134) con le pieghe vere, che si aprono verso l'orlo
  const PIEGHE = 11;
  const gonnaMesh = pezzo(bacino, L([{ h: 0.02, rx: 0.125, rz: 0.09 }, { h: -0.04, rx: 0.146, rz: 0.108 }, { h: -0.1, rx: 0.165, rz: 0.125 }, { h: -0.18, rx: 0.185, rz: 0.144 }, { h: -0.27, rx: 0.205, rz: 0.163 }, { h: -0.35, rx: 0.222, rz: 0.178 }, { h: -0.41, rx: 0.234, rz: 0.189 }, { h: -0.42, rx: 0.23, rz: 0.185 }],
    { lati: 44, esp: 2.05, irregolare: 0, seme: 82, apertoSotto: true, forma: function (p, a, h) { const k = Math.max(0, Math.min(1, (0 - h) / 0.42)), f = 1 + 0.075 * k * Math.sin(a * PIEGHE + 0.6 * Math.sin(a * 3)); p.x *= f; p.z *= f;
      if (posa === 'distesa') {                             // la stoffa si adagia: segue la gamba piegata di lato, si affloscia sopra e non entra nel pavimento
        const w = Math.max(0, Math.min(1, (-p.x + 0.03) / 0.17)); p.x -= 0.27 * k * w; if (p.z > 0) p.z *= 1 - 0.36 * k; p.z = Math.max(p.z, -0.102 + 0.004 * Math.sin(a * 9));
      }
      if (h < -0.38) p.y += 0.008 * Math.sin(a * PIEGHE + 1); } }), gonna);
  gonna.side = THREE.DoubleSide;
  pezzo(collo, L([{ h: -0.03, rx: 0.042, rz: 0.042 }, { h: 0.0, rx: 0.038, rz: 0.037 }, { h: 0.045, rx: 0.036, rz: 0.038 }, { h: 0.085, rx: 0.036, rz: 0.04 }], { lati: 20, apertoSopra: true, seme: 83 }), pelle);
  // testa: ovale (più minuta di quella del ragazzo), con il viso dipinto
  // (fase 134) scolpita: stesse misure di prima, più naso, labbra, orbite, zigomi e mento
  (function () {
    const T = [[-0.027, 0.004, 0.006, 0.024], [-0.022, 0.024, 0.03, 0.022], [-0.012, 0.041, 0.051, 0.018], [0.0, 0.055, 0.067, 0.012], [0.025, 0.069, 0.083, 0.005], [0.05, 0.079, 0.092, 0], [0.08, 0.0855, 0.097, 0], [0.11, 0.088, 0.1, 0], [0.16, 0.085, 0.097, 0], [0.2, 0.07, 0.08, 0], [0.225, 0.038, 0.045, 0], [0.235, 0.01, 0.012, 0]];
    const sez = [], N = 34;
    for (let k = 0; k <= N; k++) {
      const h = -0.027 + 0.262 * k / N; let i = 0; while (i < T.length - 2 && T[i + 1][0] < h) i++;
      const A = T[Math.max(0, i - 1)], B = T[i], C = T[i + 1], D = T[Math.min(T.length - 1, i + 2)], u = (h - B[0]) / (C[0] - B[0]);
      const cr = function (n) { const a = (C[n] - A[n]) / (C[0] - A[0]) * (C[0] - B[0]), b = (D[n] - B[n]) / (D[0] - B[0]) * (C[0] - B[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * B[n] + (u3 - 2 * u2 + u) * a + (3 * u2 - 2 * u3) * C[n] + (u3 - u2) * b; };
      sez.push({ h: h, rx: Math.max(0.004, cr(1)), rz: Math.max(0.006, cr(2)), z: cr(3) });
    }
    const G = function (x, s) { return Math.exp(-x * x / (s * s)); };
    const forma = function (p, a, h) {
      if (Math.abs(a) > 1.4) return; const b = Math.abs(a);
      let d = 0;
      d += 0.0165 * G(a, 0.13) * G(h - 0.09, 0.012) + 0.008 * G(a, 0.09) * G(h - 0.11, 0.018) + 0.004 * G(b - 0.13, 0.07) * G(h - 0.086, 0.007);   // naso e narici
      d -= 0.0065 * G(b - 0.42, 0.2) * G(h - 0.124, 0.014); d += 0.0035 * G(b - 0.42, 0.17) * G(h - 0.1195, 0.0085);                                  // orbite e palpebre
      d += 0.0035 * G(b - 0.4, 0.3) * G(h - 0.143, 0.01);                                                                                              // arcate
      d += 0.0042 * G(a, 0.17) * G(h - 0.066, 0.0045) + 0.005 * G(a, 0.15) * G(h - 0.0555, 0.005) - 0.0025 * G(a, 0.2) * G(h - 0.061, 0.002);          // labbra
      d -= 0.003 * G(a, 0.2) * G(h - 0.043, 0.008); d += 0.005 * G(a, 0.22) * G(h - 0.02, 0.014);                                                       // sotto il labbro, mento
      d += 0.0025 * G(b - 0.72, 0.25) * G(h - 0.09, 0.02); d -= 0.004 * G(b - 0.75, 0.25) * G(h - 0.045, 0.02);                                         // zigomi, guance magre
      const l = Math.hypot(p.x, p.z) || 1; p.x += p.x / l * d; p.z += p.z / l * d;
    };
    const g = L(sez, { lati: 44, esp: 2.0, irregolare: 0, seme: 84, forma: forma });
    // normali morbide (il viso non è sfaccettato): media tra i punti coincidenti
    pezzo(testa, g, viso);
  })();
  // la ferita: un piccolo grumo rosso in rilievo sulla tempia destra
  const grumo = pezzo(testa, new THREE.IcosahedronGeometry(0.012, 1).scale(0.35, 1.15, 0.9), rosso);
  grumo.position.set(-0.0785, 0.124, 0.043);
  // capelli: calotta sopra e dietro la testa (davanti lascia libero il viso, con una frangia di lato), lunghi dietro
  // fino a metà schiena e due ciocche ai lati del viso
  const sm = function (a, b, x) { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  pezzo(testa, L([{ h: 0.045, rx: 0.094, rz: 0.104, z: -0.006 }, { h: 0.1, rx: 0.098, rz: 0.11, z: -0.006 }, { h: 0.16, rx: 0.094, rz: 0.106, z: -0.008 },
    { h: 0.205, rx: 0.08, rz: 0.09, z: -0.01 }, { h: 0.235, rx: 0.05, rz: 0.058, z: -0.012 }, { h: 0.252, rx: 0.012, rz: 0.014, z: -0.014 }],
    { lati: 14, esp: 2.0, irregolare: 0.008, seme: 85, apertoSotto: true, forma: function (p, a, h) {
      const davanti = 1 - sm(0.7, 1.25, Math.abs(a)), basso = 1 - sm(0.17, 0.215, h);
      p.z -= davanti * basso * Math.max(0, p.z + 0.01) * (a > 0 ? 1 : 0.55);   // il viso resta scoperto (frangia di lato)
    } }), capelli);
  const capelliDietro = pezzo(testa, L([{ h: 0.13, rx: 0.09, rz: 0.03, z: -0.085 }, { h: 0.0, rx: 0.098, rz: 0.035, z: -0.095 }, { h: -0.18, rx: 0.105, rz: 0.03, z: -0.1 },
    { h: -0.36, rx: 0.09, rz: 0.02, z: -0.095 }, { h: -0.42, rx: 0.06, rz: 0.012, z: -0.09 }], { lati: 10, esp: 2.6, irregolare: 0.012, seme: 86 }), capelli);
  const ciocche = [];
  [-1, 1].forEach(function (s) {
    ciocche[s > 0 ? 1 : 0] = pezzo(testa, L([{ h: 0.12, rx: 0.016, rz: 0.022, x: s * 0.088, z: 0.03 }, { h: 0.0, rx: 0.019, rz: 0.024, x: s * 0.094, z: 0.03 },
      { h: -0.16, rx: 0.016, rz: 0.02, x: s * 0.1, z: 0.02 }, { h: -0.22, rx: 0.008, rz: 0.01, x: s * 0.1, z: 0.015 }], { lati: 6, irregolare: 0.006, seme: 87 + s }), capelli);
  });

  // ---------- Le due pose ----------
  const A = arti;
  let animati;
  if (posa === 'seduta') {
    bacino.position.set(0, 0.13, -0.05);
    ['sx', 'dx'].forEach(function (n) {
      const a = A[n];
      a.anca.rotation.set(-2.3, a.s * 0.12, -a.s * 0.12);          // ginocchia al petto, un po' aperte
      a.ginocchio.rotation.set(2.55, 0, 0);
      a.caviglia.rotation.set(-0.3, 0, 0);
      a.spalla.rotation.set(-1.0, 0, a.s * 0.35);                    // braccia avanti, verso il viso
      a.gomito.rotation.set(-1.85, 0, -a.s * 0.25);
      a.polso.rotation.set(-0.3, 0, 0);
    });
    busto.rotation.set(0.62, 0, 0);                                  // curva sulle ginocchia
    collo.rotation.set(0.35, 0, 0); testa.rotation.set(0.45, 0.1, 0.06);   // il viso tra le mani
    animati = [busto];
  } else if (posa === 'ginocchio') {
    // in ginocchio, seduta sui talloni, piegata in avanti con il viso coperto dalle mani: si dondola
    bacino.position.set(0, 0.19, -0.12);
    ['sx', 'dx'].forEach(function (n) {
      const a = A[n];
      a.anca.rotation.set(-1.35, a.s * 0.1, -a.s * 0.08);
      a.ginocchio.rotation.set(2.92, 0, 0);
      a.caviglia.rotation.set(1.45, 0, 0);
      a.spalla.rotation.set(-0.55, 0, a.s * 0.3);
      a.gomito.rotation.set(-2.05, 0, -a.s * 0.3);
      a.polso.rotation.set(-0.25, 0, 0);
    });
    busto.rotation.set(0.95, 0, 0);
    collo.rotation.set(0.3, 0, 0); testa.rotation.set(0.35, -0.08, -0.05);
    animati = [busto];
  } else if (posa === 'rannicchiata') {
    // stesa su un fianco in mezzo alla corsia, rannicchiata, le braccia attorno alle ginocchia: trema
    // (è la posa raccolta della ragazza seduta, girata su un fianco; la gonna è più corta per non sporgere)
    bacino.position.set(0.1, 0.165, -0.1); bacino.rotation.set(0, 0, Math.PI / 2);
    gonnaMesh.scale.set(0.85, 0.5, 0.85);
    ['sx', 'dx'].forEach(function (n) {
      const a = A[n];
      a.anca.rotation.set(-2.35, a.s * 0.08, -a.s * 0.06);
      a.ginocchio.rotation.set(2.6, 0, 0);
      a.caviglia.rotation.set(-0.35, 0, 0);
      a.spalla.rotation.set(-0.95, 0, a.s * 0.25);
      a.gomito.rotation.set(-1.15, 0, -a.s * 0.35);
    });
    busto.rotation.set(0.55, 0, 0);
    collo.rotation.set(0.3, 0, 0); testa.rotation.set(0.4, 0, 0.1);
    animati = [busto];
  } else if (posa === 'distesa') {
    // supina sul pavimento, la testa verso -x: un braccio aperto sul pavimento, l'altro sul fianco, il viso girato
    // appena verso chi guarda (verso +z), le gambe distese e un po' piegate
    bacino.position.set(0, 0.105, 0); bacino.rotation.set(-PI / 2, 0, PI / 2);
    // la gonna resta piena (le gambe ci stanno dentro: schiacciata, le cosce la attraversavano); la parte che finirebbe
    // sotto il pavimento è nascosta dal pavimento; si vede anche dall'interno, dall'orlo verso le gambe
    // (fase 134) posa da persona caduta, non da bambola: una gamba distesa, l'altra piegata e abbandonata di lato, un
    // braccio aperto col palmo in su, l'altra mano sul ventre. Ogni osso si punta verso una direzione della stanza
    // (testa verso -x, viso in su = +y), con le quote calcolate per appoggiare sul pavimento senza entrarci
    const qg = new THREE.Quaternion(), mB = new THREE.Matrix4(), bY = new V3(), bZ = new V3(), bX = new V3();
    const punta = function (o, d, fr) {
      radice.updateMatrixWorld(true);
      bY.fromArray(d).normalize().negate(); bZ.fromArray(fr); bZ.addScaledVector(bY, -bZ.dot(bY)).normalize(); bX.crossVectors(bY, bZ);
      o.quaternion.setFromRotationMatrix(mB.makeBasis(bX, bY, bZ)).premultiply(o.parent.getWorldQuaternion(qg).invert());
    };
    busto.rotation.set(0.02, 0.05, 0.05);
    collo.rotation.set(-0.06, -0.1, 0.05); testa.rotation.set(-0.1, -0.5, 0.06);
    punta(A.sx.spalla, [-0.3, -0.18, -0.95], [0, 1, 0]); punta(A.sx.gomito, [-0.88, -0.07, -0.46], [0.1, 1, -0.2]); punta(A.sx.polso, [-0.93, 0.0, -0.15], [0.1, 1, -0.25]);
    punta(A.dx.spalla, [0.86, -0.12, 0.42], [-0.3, 0.8, 0.5]); punta(A.dx.gomito, [0.5, 0.6, -0.72], [0.2, 0.2, -0.9]); punta(A.dx.polso, [0.42, -0.1, -0.9], [0.05, -1, 0.05]);
    punta(A.sx.anca, [0.99, -0.085, -0.09], [0, 1, -0.12]); punta(A.sx.ginocchio, [0.99, -0.02, -0.06], [0, 1, -0.2]); punta(A.sx.caviglia, [0.95, -0.25, -0.1], [0.45, 0.8, -0.5]);
    punta(A.dx.anca, [0.82, -0.06, 0.57], [-0.35, 0.62, 0.7]); punta(A.dx.ginocchio, [0.78, -0.075, -0.6], [0.45, 0.35, 0.8]); punta(A.dx.caviglia, [0.5, -0.05, -0.85], [0.85, 0.1, 0.45]);
    animati = [];
  } else if (posa === 'fissa') {
    // in piedi, immobile, le braccia abbandonate lungo i fianchi, la testa piegata di lato: ti fissa
    bacino.position.set(0, 0.86, 0);
    ['sx', 'dx'].forEach(function (n) {
      const a = A[n];
      a.anca.rotation.set(0, 0, -a.s * 0.02); a.ginocchio.rotation.set(0.03, 0, 0); a.caviglia.rotation.set(-0.03, 0, 0);
      a.spalla.rotation.set(0.04, 0, a.s * 0.05); a.gomito.rotation.set(-0.06, 0, 0); a.polso.rotation.set(0, -a.s * 1.3, a.s * 0.1);
    });
    busto.rotation.set(-0.03, 0, 0);
    testa.rotation.set(0.12, 0, 0.42);
    animati = [testa];
  } else if (posa === 'braccia') {
    // in piedi, ti tende le braccia come per fermarti
    bacino.position.set(0, 0.86, 0);
    ['sx', 'dx'].forEach(function (n) {
      const a = A[n];
      a.anca.rotation.set(0.02, 0, -a.s * 0.03); a.ginocchio.rotation.set(0.05, 0, 0); a.caviglia.rotation.set(-0.06, 0, 0);
      a.spalla.rotation.set(-1.3, -a.s * 0.12, a.s * 0.12); a.gomito.rotation.set(-0.25, 0, 0); a.polso.rotation.set(0.2, -a.s * 1.3, 0);
    });
    busto.rotation.set(0.1, 0, 0);
    testa.rotation.set(0.05, 0, -0.1);
    animati = [A.sx.spalla, A.dx.spalla, testa];
  } else {
    bacino.position.set(0, 0.86, 0);
    ['sx', 'dx'].forEach(function (n) {
      const a = A[n];
      a.anca.rotation.set(0.02, 0, -a.s * 0.03); a.ginocchio.rotation.set(0.05, 0, 0); a.caviglia.rotation.set(-0.06, 0, 0);
    });
    A.sx.spalla.rotation.set(0.05, 0, 0.12); A.sx.gomito.rotation.set(-0.15, 0, 0); A.sx.polso.rotation.y = -1.3;            // braccio sinistro lungo il fianco
    A.dx.spalla.rotation.set(-0.15, 0, -2.35); A.dx.gomito.rotation.set(0, 0, -0.5);            // il destro alzato: saluta
    testa.rotation.set(0.08, 0, 0.16);                               // testa inclinata, guarda il ragazzo
    animati = [testa, A.dx.gomito];
  }
  // (fase 81b) SOLO PER IL MENU (opzioni.cammina): cammina mano nella mano. Ossa libere (gambe, braccia, bacino,
  // busto, testa) da posizione neutra, e le correzioni di geometria che servono in movimento (src/menu.js)
  if (opzioni && opzioni.cammina) {
    bacino.position.set(0, 0.86, 0); [bacino, busto, collo, testa].forEach(function (o) { o.rotation.set(0, 0, 0); });
    ['sx', 'dx'].forEach(function (n) { ['spalla', 'gomito', 'polso', 'anca', 'ginocchio', 'caviglia'].forEach(function (k) { A[n][k].rotation.set(0, 0, 0); }); });
    animati = [bacino, busto, testa];
    ['sx', 'dx'].forEach(function (n) { ['spalla', 'gomito', 'polso', 'anca', 'ginocchio', 'caviglia'].forEach(function (k) { animati.push(A[n][k]); }); });
    radice.updateMatrixWorld(true);
  }
  // (fase 134) capelli lunghi e ciocche aderenti a nuca, schiena e petto: prima solo nel menu, ora in tutte le pose dritte
  if (posa !== 'distesa') {
    const sposta = function (m, f) { const Pp = m.geometry.attributes.position.array; for (let i = 0; i < Pp.length; i += 3) f(Pp, i); };
    // i capelli lunghi stavano dentro la nuca e dentro la schiena: scendono un poco più indietro, aderenti
    sposta(capelliDietro, function (Pp, i) { const y = Pp[i + 1]; Pp[i + 2] -= 0.022 + 0.03 * Math.max(0, Math.min(1, (0.06 - y) / 0.2)); });
    // all'altezza della nuca si allargano e girano un poco attorno alla testa (prima da dietro di lato si vedeva il cranio);
    // in cima, dove entrano sotto la calotta, si stringono: gli angoli non sporgono più di lato
    const lis = function (a, b, x) { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    sposta(capelliDietro, function (Pp, i) {
      const y = Pp[i + 1], w = lis(-0.14, -0.04, y) * (1 - lis(0.06, 0.12, y)), su = lis(0.07, 0.13, y);
      Pp[i] *= (1 + 0.2 * w) * (1 - 0.45 * su);
      Pp[i + 2] += 0.05 * Math.min(1, Math.pow(Pp[i] / 0.11, 2)) * w;
    });
    // le ciocche ai lati del viso entravano nelle spalle: sotto il mento scivolano davanti, sopra il petto
    ciocche.forEach(function (m) { sposta(m, function (Pp, i) { const y = Pp[i + 1], u = Math.max(0, Math.min(1, (-0.02 - y) / 0.15)); Pp[i + 2] += 0.088 * u * u * (3 - 2 * u);
      Pp[i] += Math.sign(Pp[i]) * 0.018 * (1 - u); }); });   // in alto appena più in fuori: non escono più dalla guancia
    [gonnaMesh, capelliDietro, ciocche[0], ciocche[1]].forEach(function (m) { m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); });
  }
  // distesa: le ciocche ai lati del viso ricadono verso il pavimento invece di restare rigide a mezz'aria
  if (posa === 'distesa') ciocche.forEach(function (m) { const Pp = m.geometry.attributes.position.array; for (let i = 0; i < Pp.length; i += 3) { const u = Math.max(0, Math.min(1, (0.09 - Pp[i + 1]) / 0.2)); Pp[i + 2] -= 0.085 * u * (2 - u); Pp[i] += Math.sign(Pp[i]) * 0.02 * u; } m.geometry.computeVertexNormals(); });
  // unisce per materiale tutti i pezzi che dipendono dallo stesso gruppo (fermo o animato): poche chiamate di disegno
  radice.updateMatrixWorld(true);
  function cuoci(radiceCottura, salta) {
    const perMat = new Map(), inv = new THREE.Matrix4().copy(radiceCottura.matrixWorld).invert(), M = new THREE.Matrix4();
    const via = [];
    radiceCottura.traverse(function (o) {
      if (!o.isMesh) return;
      let x = o.parent; while (x && x !== radiceCottura) { if (salta.indexOf(x) >= 0) return; x = x.parent; }
      M.multiplyMatrices(inv, o.matrixWorld);
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(M);
      if (!perMat.has(o.material)) perMat.set(o.material, []);
      perMat.get(o.material).push(g); via.push(o);
    });
    via.forEach(function (o) { o.parent.remove(o); });
    perMat.forEach(function (geos, mat) {
      const n = geos.reduce(function (s, g) { return s + g.attributes.position.count; }, 0);
      const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2); let k = 0;
      geos.forEach(function (g) {
        pos.set(g.attributes.position.array, k * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, k * 2);
        k += g.attributes.position.count;
      });
      const r = new THREE.BufferGeometry();
      r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      r.computeVertexNormals();
      if (mat === viso || mat === pelle) {                    // pelle liscia: ogni punto prende la media delle facce che lo toccano
        const NN = r.attributes.normal.array, som = new Map(), ch = [];
        for (let i = 0; i < pos.length; i += 3) { const c = Math.round(pos[i] * 4000) + ',' + Math.round(pos[i + 1] * 4000) + ',' + Math.round(pos[i + 2] * 4000); ch.push(c); const q = som.get(c) || [0, 0, 0]; q[0] += NN[i]; q[1] += NN[i + 1]; q[2] += NN[i + 2]; som.set(c, q); }
        for (let i = 0, j = 0; i < pos.length; i += 3, j++) { const q = som.get(ch[j]), l = Math.hypot(q[0], q[1], q[2]) || 1; NN[i] = q[0] / l; NN[i + 1] = q[1] / l; NN[i + 2] = q[2] / l; }
      }
      const m = new THREE.Mesh(r, mat); m.castShadow = true; radiceCottura.add(m);
      if (!NATURALE) radiceCottura.add(contorno(r));
    });
  }
  // (fase 59) CONTORNO SPETTRALE: la stessa forma gonfiata di pochi centimetri, disegnata solo dal lato interno, in
  // bianco-azzurro e senza nebbia: attorno alla sagoma resta un filo di luce che la stacca dalla strada anche di corsa
  const matContorno = new THREE.MeshBasicMaterial({ color: LUME < 1 ? 0x9db8e6 : 0xcfe4ff, side: THREE.BackSide, fog: false, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 60 });
  function contorno(geo) {
    const P = geo.attributes.position.array, N = geo.attributes.normal.array, somma = new Map(), chiave = [];
    for (let i = 0; i < P.length; i += 3) {
      const k = Math.round(P[i] * 500) + ',' + Math.round(P[i + 1] * 500) + ',' + Math.round(P[i + 2] * 500);
      chiave.push(k); const s = somma.get(k) || [0, 0, 0]; s[0] += N[i]; s[1] += N[i + 1]; s[2] += N[i + 2]; somma.set(k, s);
    }
    const Q = new Float32Array(P.length), SP = LUME < 1 ? 0.015 : 0.03;
    for (let i = 0, j = 0; i < P.length; i += 3, j++) {
      const s = somma.get(chiave[j]), l = Math.hypot(s[0], s[1], s[2]) || 1;
      Q[i] = P[i] + s[0] / l * SP; Q[i + 1] = P[i + 1] + s[1] / l * SP; Q[i + 2] = P[i + 2] + s[2] / l * SP;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Q, 3));
    const m = new THREE.Mesh(g, matContorno); m.renderOrder = -1; return m;
  }
  animati.forEach(function (g) { cuoci(g, animati.filter(function (x) { return x !== g; })); });
  cuoci(radice, animati);

  // alone freddo alle spalle: la stacca dal buio come le sagome, ma bianco-azzurro
  const BASSA = { seduta: 0.85, ginocchio: 0.75, rannicchiata: 0.6, distesa: 0.5 };
  const hA = BASSA[posa] || 1.65;
  const alone = new THREE.Sprite(new THREE.SpriteMaterial({ map: PZ.ps1.alone(190, 215, 255, 5), blending: THREE.AdditiveBlending, depthWrite: false,
    transparent: true, opacity: 0.4 }));
  alone.position.set(0, hA * 0.55, -0.25); alone.scale.set(hA * 1.1, hA * 1.35, 1);
  if (!NATURALE) radice.add(alone);
  // (fase 39) NEBBIA GRIGIA LUMINESCENTE attorno a lei (così si vede bene come ostacolo): un alone grigio largo e
  // qualche sbuffo di nebbia che le gira intorno piano, più uno strato basso ai suoi piedi
  const texNebbia = PZ.ps1.alone(200, 200, 205, 7), nebbia = [];
  const grande = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNebbia, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.32 }));
  grande.position.set(0, hA * 0.5, 0.1); grande.scale.set(hA * 2.4, hA * 2.0, 1);
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNebbia, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.22 }));
    sp.userData = { a: i * 1.26, r: 0.35 + 0.12 * (i % 3), h: hA * (0.15 + 0.17 * i), v: 0.35 + 0.1 * i, s: 0.7 + 0.15 * (i % 2) };
    nebbia.push(sp);
  }
  const terra = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNebbia, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.3 }));
  terra.position.set(0, 0.12, 0.1); terra.scale.set(hA * 1.6 + 0.6, 0.5, 1);
  // (fase 59) la sua impronta sulla strada: una macchia di luce fredda larga quanto la parte che urta (la "hitbox"),
  // così si capisce subito quale corsia occupa
  const impronta = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: PZ.ps1.alone(200, 225, 255, 4),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55, fog: false }));
  impronta.rotation.x = -Math.PI / 2; impronta.position.set(0, 0.03, 0);
  { const LG = { seduta: 0.8, piedi: 0.66, ginocchio: 0.72, rannicchiata: 1.0, fissa: 0.62, braccia: 0.72 }[posa] || 0.66; impronta.scale.set(LG * 2.6, 1.6, 1); }
  if (!NATURALE) radice.add(impronta);
  if (!NATURALE) { radice.add(grande); radice.add(terra); nebbia.forEach(function (sp) { radice.add(sp); }); }
  radice.visible = false;
  scena.add(radice);

  // ---------- Comparsa, sparizione, movimento ----------
  const rnd = PZ.ps1.casuale((seme || 5) * 97 + (posa === 'seduta' ? 13 : 0));
  let t = rnd() * 10, comparsa = 1, verso = 0, sfarfalla = 0;
  const LARGA = { seduta: 0.8, piedi: 0.66, ginocchio: 0.72, rannicchiata: 1.0, fissa: 0.62, braccia: 0.72 };
  // salto: true = si salta (come una transenna), false = si evita cambiando corsia
  const R = { gruppo: radice, posa: posa, visibile: false, larghezza: LARGA[posa] || 0.66, salto: !!BASSA[posa] };
  R.mostra = function () { R.visibile = true; radice.visible = true; comparsa = 1; verso = 0; radice.scale.set(1, 1, 1); };
  R.nascondi = function () { R.visibile = false; radice.visible = false; verso = 0; };
  R.appari = function (durata) { R.mostra(); comparsa = 0; verso = 1 / (durata || 0.45); radice.scale.set(1, 0.05, 1); };
  R.svanisci = function (durata) { verso = -1 / (durata || 0.3); };
  const b0 = busto.rotation.x, t0 = testa.rotation.clone(), g0 = A.dx.gomito.rotation.z;
  const sp0 = [A.sx.spalla.rotation.x, A.dx.spalla.rotation.x];
  let scatto = 0, prossimoScatto = 1 + rnd() * 2, versoScatto = 1;
  R.aggiorna = function (dt, intensita) {
    if (!R.visibile) return;
    t += dt;
    if (verso !== 0) {          // compare e sparisce come le altre allucinazioni: sale dal suolo e tremola
      comparsa = Math.max(0, Math.min(1, comparsa + verso * dt));
      radice.scale.set(1 - 0.25 * (1 - comparsa), Math.max(0.03, comparsa), 1 - 0.25 * (1 - comparsa));
      radice.visible = comparsa > 0.97 || Math.sin(t * 57) > -0.3;
      if (comparsa >= 1 && verso > 0) { verso = 0; radice.visible = true; }
      if (comparsa <= 0 && verso < 0) { R.nascondi(); return; }
    } else {                    // ogni tanto sfarfalla per un attimo: è un'allucinazione
      sfarfalla -= dt;
      if (sfarfalla < -2.5 - rnd() * 4) sfarfalla = 0.12;
      radice.visible = sfarfalla <= 0 || Math.sin(t * 70) > 0;
    }
    if (posa === 'seduta') {    // singhiozzi: scosse irregolari del busto e delle spalle
      const sing = Math.max(0, Math.sin(t * 7.3)) * (0.5 + 0.5 * Math.sin(t * 1.3 + 1)) + 0.15 * Math.sin(t * 23);
      busto.rotation.x = b0 + 0.06 * sing;
      busto.position.y = 0.06 + 0.012 * sing;
    } else if (posa === 'ginocchio') {   // si dondola avanti e indietro, con qualche singhiozzo
      const sing = Math.max(0, Math.sin(t * 6.1)) * Math.max(0, Math.sin(t * 0.9 + 2)) * 0.6;
      busto.rotation.x = b0 + 0.14 * Math.sin(t * 2.3) + 0.05 * sing;
    } else if (posa === 'rannicchiata') {   // trema e ogni tanto un singulto le scuote le spalle
      const sing = Math.pow(Math.max(0, Math.sin(t * 1.7)), 8);
      busto.rotation.x = b0 + 0.012 * Math.sin(t * 37) + 0.08 * sing;
      busto.rotation.z = 0.01 * Math.sin(t * 29 + 1);
    } else if (posa === 'fissa') {          // ferma; ogni tanto la testa scatta di lato e torna, come un'immagine che salta
      prossimoScatto -= dt;
      if (prossimoScatto <= 0) { scatto = 0.14; versoScatto = -versoScatto; prossimoScatto = 1.4 + rnd() * 2.6; }
      if (scatto > 0) scatto -= dt;
      const sc = scatto > 0 ? 1 : 0;
      testa.rotation.set(t0.x + 0.15 * sc, t0.y + 0.35 * sc * versoScatto, t0.z - 0.6 * sc + 0.015 * Math.sin(t * 1.3));
    } else if (posa === 'braccia') {        // le braccia tese salgono e scendono piano, la testa ondeggia
      A.sx.spalla.rotation.x = sp0[0] + 0.12 * Math.sin(t * 1.4);
      A.dx.spalla.rotation.x = sp0[1] + 0.12 * Math.sin(t * 1.4 + 0.8);
      testa.rotation.set(t0.x + 0.04 * Math.sin(t * 0.8), t0.y + 0.1 * Math.sin(t * 0.5), t0.z + 0.05 * Math.sin(t * 1.0));
    } else {                  // saluta: l'avambraccio va avanti e indietro; la testa ondeggia appena
      A.dx.gomito.rotation.z = g0 + 0.45 * Math.sin(t * 6.5);
      testa.rotation.set(t0.x + 0.03 * Math.sin(t * 0.9), t0.y + 0.08 * Math.sin(t * 0.6), t0.z + 0.04 * Math.sin(t * 1.1));
    }
    const k = intensita === undefined ? 0.5 : intensita;
    alone.material.opacity = (0.3 + 0.2 * k + 0.08 * Math.sin(t * 2.1)) * LUME;
    grande.material.opacity = (0.42 + 0.08 * Math.sin(t * 1.3)) * LUME * LUME;
    terra.material.opacity = (0.42 + 0.08 * Math.sin(t * 0.9 + 1)) * LUME * LUME;
    matContorno.opacity = 0.72 + 0.18 * Math.sin(t * 3.1); impronta.material.opacity = (0.5 + 0.12 * Math.sin(t * 2.2)) * LUME;   // (fase 59) respirano piano
    nebbia.forEach(function (sp) {
      const u = sp.userData, an = u.a + t * u.v;
      sp.position.set(Math.cos(an) * u.r, u.h + 0.08 * Math.sin(t * 0.7 + u.a), Math.sin(an) * u.r * 0.6 + 0.1);
      const sc = hA * u.s * (1 + 0.15 * Math.sin(t * 0.8 + u.a)); sp.scale.set(sc, sc * 0.8, 1);
      sp.material.opacity = (0.28 + 0.1 * Math.sin(t * 1.1 + u.a)) * LUME * LUME;
    });
  };
  R.ossa = { A: A, bacino: bacino, busto: busto, collo: collo, testa: testa };   // (fase 81) per farla camminare nel menu
  return R;
};

// Le ragazze in strada: sempre le stesse, riciclate (come le sagome). quante = { posa: numero }.
// prendi(posa) prende una ragazza libera in quella posa; prendiUna(['seduta', 'ginocchio'], rnd) una a caso tra quelle.
PZ.POSE_SALTO = ['seduta', 'ginocchio', 'rannicchiata'];
PZ.POSE_PIEDI = ['piedi', 'fissa', 'braccia'];
PZ.creaRagazze = function (scena, quante) {
  const tutte = [];
  let seme = 1;
  Object.keys(quante).forEach(function (posa) { for (let i = 0; i < quante[posa]; i++) tutte.push(PZ.creaRagazza(scena, posa, seme++)); });
  const occupate = [];
  function libera(r) { return occupate.indexOf(r) < 0 && !r.visibile; }
  return {
    tutte: tutte,
    prendi: function (posa) {
      for (let i = 0; i < tutte.length; i++) { const r = tutte[i]; if (r.posa === posa && libera(r)) { occupate.push(r); return r; } }
      return null;
    },
    prendiUna: function (pose, rnd) {
      const ok = tutte.filter(function (r) { return pose.indexOf(r.posa) >= 0 && libera(r); });
      if (!ok.length) return null;
      const r = ok[Math.floor(rnd() * ok.length)]; occupate.push(r); return r;
    },
    rilascia: function (r) { const i = occupate.indexOf(r); if (i >= 0) occupate.splice(i, 1); },
    reset: function () { tutte.forEach(function (r) { r.nascondi(); }); occupate.length = 0; }
  };
};
