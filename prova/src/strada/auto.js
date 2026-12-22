// Automobili di città: utilitaria, berlina, station wagon, furgone e taxi. Costruite con PZ.Costruttore.
// Davanti = +z, terra a y = 0. Le stesse forme servono per le auto parcheggiate e per quelle in arrivo (fari accesi).
// (fase 132) Forme nuove, STESSE misure di prima (lunghezza, larghezza e altezza: le collisioni non cambiano):
// carrozzeria modellata a sezioni (muso basso, spalle smussate, coda), montanti e finestrini, passaruota, cerchi.
// C.tipo(n) dice alla luce della strada (luce.js) di che cosa è fatto un pezzo: 2 vernice, 3 vetro, 5 fanale acceso.
PZ.auto = (function () {
  const TIPI = {
    //            lunghezza, larghezza, raggio ruota, cima carrozzeria, tetto, base abitacolo [dietro, davanti], tetto [dietro, davanti]
    utilitaria: { L: 3.6, W: 1.6, r: 0.29, corpo: 0.9, tetto: 1.5, cab: [-1.62, 0.5], tet: [-1.5, -0.3] },
    berlina: { L: 4.45, W: 1.7, r: 0.31, corpo: 0.86, tetto: 1.42, cab: [-1.3, 0.72], tet: [-0.9, -0.02] },
    station: { L: 4.3, W: 1.72, r: 0.32, corpo: 0.94, tetto: 1.58, cab: [-2.05, 0.62], tet: [-1.98, -0.12] },
    furgone: { L: 5.0, W: 1.76, r: 0.32, corpo: 1.05, tetto: 2.28, cab: [-2.5, 1.6], tet: [-2.5, 0.95], furgone: true },
    taxi: { L: 4.45, W: 1.7, r: 0.31, corpo: 0.86, tetto: 1.42, cab: [-1.3, 0.72], tet: [-0.9, -0.02], taxi: true }
  };
  // Colori realistici (pochi accesi: le auto vere sono soprattutto bianche, grigie e nere)
  const COLORI = [0xe8e8e4, 0xb9bec4, 0x6c7178, 0x2a2c31, 0x8e2a2a, 0x2c3f6b, 0x3f5a48, 0xc9b99a, 0x9a4a2c, 0xd6d0c2, 0x4d5c70];
  const VETRO = 0x141a26, SCURO = 0x1d1e22, GOMMA = 0x101114, CERCHIO = 0x9a9ea4, CROMO = 0xb8bcc2;
  const VERNICE = 2, VETRI = 3, FANALE = 5;

  function costruisci(C, nome, colore, x, z, ry, accesa) {
    const T = TIPI[nome], L = T.L, W = T.W, hL = L / 2, hW = W / 2, cB = T.corpo;
    const col = T.taxi ? 0xf2f2ee : colore;
    C.base(x, 0, z, ry || 0);
    const kLuci = accesa ? 'luci' : 'colori', kM = accesa ? 'colori' : 'minuti';   // i particolari delle auto ferme si vedono solo da vicino
    const zr = T.cab[0], zf = T.cab[1], tr = T.tet[0], tf = T.tet[1];
    // quadrilatero sui due fianchi: punti [x, y, z] visti dal lato destro, specchiati a sinistra
    const due = function (a, b, c, d, cl) {
      C.quad('colori', a, b, c, d, null, cl);
      const m = function (p) { return [-p[0], p[1], p[2]]; };
      C.quad('colori', m(b), m(a), m(d), m(c), null, cl);
    };

    // ---- carrozzeria: sezioni da dietro a davanti [z, mezza larghezza, sotto, spalla, cima] ----
    C.tipo(VERNICE);
    const mu = T.furgone ? 0.1 : 0.2, sez = [
      [-hL, hW - (T.furgone ? 0.04 : 0.12), 0.36, cB - 0.26, cB - (T.furgone ? 0.02 : 0.12)], [-hL + 0.14, hW, 0.28, cB - 0.15, cB - 0.01],
      [Math.max(zr, -hL + 0.16), hW, 0.28, cB - 0.14, cB], [zf, hW, 0.28, cB - 0.14, cB],
      [hL - 0.24, hW - 0.02, 0.28, cB - 0.12 - mu * 0.6, cB - mu * 0.55], [hL, hW - 0.13, 0.36, cB - 0.16 - mu, cB - mu]];
    const anello = function (s) { return [[s[1] - 0.05, s[2]], [s[1], s[2] + 0.14], [s[1], s[3]], [s[1] - 0.07, s[4]]]; };
    for (let i = 0; i < sez.length - 1; i++) {
      const R = anello(sez[i]), F = anello(sez[i + 1]), z0 = sez[i][0], z1 = sez[i + 1][0];
      if (z1 - z0 < 0.005) continue;
      for (let k = 0; k < 3; k++) due([F[k][0], F[k][1], z1], [R[k][0], R[k][1], z0], [R[k + 1][0], R[k + 1][1], z0], [F[k + 1][0], F[k + 1][1], z1], col);
      C.quad('colori', [-F[3][0], F[3][1], z1], [F[3][0], F[3][1], z1], [R[3][0], R[3][1], z0], [-R[3][0], R[3][1], z0], null, col);
    }
    [[anello(sez[sez.length - 1]), hL, 1], [anello(sez[0]), -hL, -1]].forEach(function (q) {
      for (let k = 0; k < 3; k++) { const a = q[0][k], b = q[0][k + 1], s = q[2]; C.quad('colori', [-s * a[0], a[1], q[1]], [s * a[0], a[1], q[1]], [s * b[0], b[1], q[1]], [-s * b[0], b[1], q[1]], null, col); }
    });
    C.tipo();
    C.scatola('colori', W - 0.16, 0.12, L - 0.5, 0, 0.2, 0, 0x0c0c0e);                      // sottoscocca
    C.scatola('colori', W - 0.14, 0.16, 0.14, 0, 0.29, hL - 0.03, SCURO);                  // paraurti
    C.scatola('colori', W - 0.14, 0.16, 0.14, 0, 0.29, -hL + 0.03, SCURO);
    [1, -1].forEach(function (s) { C.scatola('colori', 0.018, 0.05, L * 0.52, s * (hW + 0.004), 0.44, 0, SCURO); });   // modanature

    // ---- davanti: calandra, fari, targa ----
    const yf = cB - mu - 0.2;
    C.scatola('colori', W * 0.4, 0.13, 0.03, 0, yf + 0.005, hL + 0.004, 0x0e0f12);
    C.scatola(kM, W * 0.4, 0.015, 0.035, 0, yf + 0.07, hL + 0.008, CROMO);
    if (!accesa) C.tipo(VETRI);
    [1, -1].forEach(function (s) { C.scatola(kLuci, 0.3, 0.13, 0.08, s * (hW - 0.31), yf + 0.01, hL - 0.02, accesa ? 0xfff3d2 : 0xaab0b8); });
    C.tipo();
    C.scatola('colori', 0.42, 0.1, 0.02, 0, 0.32, hL + 0.05, 0xd8d8d0);
    // ---- dietro: fanali e targa. Alcune auto parcheggiate hanno le luci di posizione accese ----
    const h = Math.abs(Math.sin(x * 12.9 + z * 7.31) * 437.5) % 1, posizione = accesa || h < 0.35;
    C.tipo(posizione ? FANALE : VETRI);
    [1, -1].forEach(function (s) {
      if (T.furgone) C.scatola('colori', 0.13, 0.42, 0.05, s * (hW - 0.12), cB - 0.36, -hL - 0.005, posizione ? 0xb01a12 : 0x5a1012);
      else { C.scatola('colori', 0.32, 0.12, 0.06, s * (hW - 0.3), cB - 0.33, -hL + 0.005, posizione ? 0xb01a12 : 0x5a1012); C.scatola('colori', 0.06, 0.12, 0.16, s * (hW - 0.085), cB - 0.33, -hL + 0.07, posizione ? 0xb01a12 : 0x5a1012); }
    });
    C.tipo();
    C.scatola('colori', 0.42, 0.1, 0.02, 0, 0.45, -hL - 0.012, 0xd8d8d0);

    // ---- ruote: passaruota scuro, gomma, cerchio a cinque razze ----
    [hL - 0.78, -hL + 0.78].forEach(function (zw) {
      [1, -1].forEach(function (s) {
        const gy = s * Math.PI / 2;
        C.geo('colori', DISCO, s * (hW + 0.006), T.r + 0.02, zw, 0, gy, 0, 0x08080a, T.r * 1.2, T.r * 1.2, 1);
        C.cilindro('colori', T.r, 0.2, 12, s * (hW - 0.075), T.r, zw, GOMMA, undefined, 0, Math.PI / 2);
        C.geo('colori', DISCO, s * (hW + 0.031), T.r, zw, 0, gy, 0, 0x2c2e33, T.r * 0.64, T.r * 0.64, 1);
        for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; C.geo(kM, PIANO, s * (hW + 0.038), T.r + Math.cos(a) * T.r * 0.32, zw + s * Math.sin(a) * T.r * 0.32, 0, gy, a, CERCHIO, 0.05, T.r * 0.62, 1); }
      });
    });

    // ---- abitacolo: telaio del colore dell'auto, vetri incassati ----
    const yb = cB, yt = T.tetto, wb = hW - 0.07, wt = hW - (T.furgone ? 0.09 : 0.19), wm = wt - 0.06, ym = yt + 0.035;
    // punto sulla faccia di quattro angoli (s lungo, t in alto), spostato in fuori di e
    const su = function (q, s, t, e) {
      const f = function (i) { return (q[0][i] * (1 - s) + q[1][i] * s) * (1 - t) + (q[3][i] * (1 - s) + q[2][i] * s) * t; };
      return [f(0) + e[0], f(1) + e[1], f(2) + e[2]];
    };
    const foro = function (q, s0, s1, t0, t1, e, spec, cl) {
      const p = [su(q, s0, t0, e), su(q, s1, t0, e), su(q, s1, t1, e), su(q, s0, t1, e)];
      if (spec) due(p[0], p[1], p[2], p[3], cl); else C.quad('colori', p[0], p[1], p[2], p[3], null, cl);
    };
    const lato = [[wb, yb, zf], [wb, yb, zr], [wt, yt, tr], [wt, yt, tf]], fronte = [[-wb, yb, zf], [wb, yb, zf], [wt, yt, tf], [-wt, yt, tf]], retro = [[wb, yb, zr], [-wb, yb, zr], [-wt, yt, tr], [wt, yt, tr]];
    C.tipo(VERNICE);
    // tetto leggermente bombato: il centro più alto dei bordi
    const tz0 = tr + 0.12, tz1 = tf - 0.1;
    C.quad('colori', [-wm, ym, tz1], [wm, ym, tz1], [wm, ym, tz0], [-wm, ym, tz0], null, col);
    due([wt, yt, tf], [wt, yt, tr], [wm, ym, tz0], [wm, ym, tz1], col);
    C.quad('colori', [-wt, yt, tf], [wt, yt, tf], [wm, ym, tz1], [-wm, ym, tz1], null, col);
    C.quad('colori', [wt, yt, tr], [-wt, yt, tr], [-wm, ym, tz0], [wm, ym, tz0], null, col);
    due(lato[0], lato[1], lato[2], lato[3], col);
    C.quad('colori', fronte[0], fronte[1], fronte[2], fronte[3], null, col);
    C.quad('colori', retro[0], retro[1], retro[2], retro[3], null, col);
    C.tipo(VETRI);
    foro(fronte, 0.05, 0.95, 0.05, 0.93, [0, 0.006, 0.01], false, VETRO);
    if (T.furgone) {
      foro(lato, 0.05, 0.27, 0.1, 0.74, [0.01, 0, 0], true, VETRO);
      [0.27, 0.73].forEach(function (s) { foro(retro, s - 0.17, s + 0.17, 0.36, 0.74, [0, 0, -0.01], false, VETRO); });
    } else {
      foro(retro, 0.08, 0.92, 0.12, 0.88, [0, 0.006, -0.01], false, VETRO);
      foro(lato, 0.1, 0.5, 0.1, 0.88, [0.01, 0.004, 0], true, VETRO);
      foro(lato, 0.545, nome === 'station' ? 0.76 : 0.88, 0.1, 0.88, [0.01, 0.004, 0], true, VETRO);
      if (nome === 'station') foro(lato, 0.8, 0.95, 0.1, 0.88, [0.01, 0.004, 0], true, VETRO);
    }
    C.tipo();
    // ---- particolari: portiere, maniglie, specchietti, tergicristallo, barre sul tetto, antenna ----
    const zp = T.furgone ? [0.55, -0.4, -1.9] : [zf - 0.12, (zf + zr) / 2 - 0.02];
    [1, -1].forEach(function (s) {
      zp.forEach(function (q) { C.scatola(kM, 0.008, cB - 0.44, 0.014, s * (hW + 0.001), 0.36, q, 0x09090b); });
      C.scatola(kM, 0.02, 0.03, 0.13, s * (hW + 0.008), cB - 0.24, zp[T.furgone ? 1 : 1] + 0.12, CROMO);
      C.scatola(kM, 0.05, 0.03, 0.05, s * (wb + 0.04), yb + 0.07, zf - 0.2, SCURO);
      C.tipo(VERNICE); C.scatola('colori', 0.13, 0.1, 0.08, s * (wb + 0.11), yb + 0.06, zf - 0.2, col); C.tipo();
      if (nome === 'station') C.scatola('colori', 0.03, 0.03, (tf - tr) * 0.8, s * (wt - 0.05), yt + 0.06, (tf + tr) / 2, CROMO);
    });
    if (T.furgone) C.scatola(kM, 0.014, yt - 0.6, 0.012, 0, 0.5, -hL - 0.006, 0x09090b);   // le due ante dietro
    if (T.taxi) C.scatola(kLuci, 0.5, 0.15, 0.2, 0, yt + 0.03, (tr + tf) / 2, accesa ? 0xfff8e0 : 0xe8e4d4);   // insegna TAXI
    C.base();
    return T;
  }
  const PIANO = new THREE.PlaneGeometry(1, 1), DISCO = new THREE.CircleGeometry(1, 12);
  // la stessa auto ridotta all'osso, solo per proiettare l'ombra a terra
  function sagoma(C, nome, x, z, ry) {
    const T = TIPI[nome], hL = T.L / 2, hW = T.W / 2, yb = T.corpo, yt = T.tetto, wb = hW - 0.07, wt = hW - (T.furgone ? 0.09 : 0.19), zr = T.cab[0], zf = T.cab[1], tr = T.tet[0], tf = T.tet[1], q = function (a, b, c, d) { C.quad('colori', a, b, c, d, null, 0); };
    C.base(x, 0, z, ry || 0);
    C.scatola('colori', T.W, T.corpo - 0.36, T.L - 0.12, 0, 0.28, 0, 0);
    q([-wt, yt, tf], [wt, yt, tf], [wt, yt, tr], [-wt, yt, tr]); q([-wb, yb, zf], [wb, yb, zf], [wt, yt, tf], [-wt, yt, tf]); q([wb, yb, zr], [-wb, yb, zr], [-wt, yt, tr], [wt, yt, tr]);
    q([wb, yb, zf], [wb, yb, zr], [wt, yt, tr], [wt, yt, tf]); q([-wb, yb, zr], [-wb, yb, zf], [-wt, yt, tf], [-wt, yt, tr]);
    [hL - 0.78, -hL + 0.78].forEach(function (zw) { [1, -1].forEach(function (s) { C.geo('colori', DISCO, s * hW, T.r, zw, 0, s * Math.PI / 2, 0, 0, T.r, T.r, 1); }); });
    C.base();
  }

  const nomi = Object.keys(TIPI);
  return { TIPI: TIPI, COLORI: COLORI, nomi: nomi, costruisci: costruisci, sagoma: sagoma };
})();
