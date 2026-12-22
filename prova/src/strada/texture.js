// (fase 130) Le stesse immagini, stesse misure e stesso schema (finestre, negozi, insegne sono dov'erano), ma disegnate
// da 8 a 16 volte più grandi: vetri con riflessi, tende, cornici, persiane a stecche, intonaco macchiato, vetrine piene.
// Texture della città, disegnate a pixel su piccoli canvas (stile PS1): asfalto, marciapiede, facciate con finestre
// accese e persiane, negozi al piano terra, insegne e cartelli stradali, aloni di luce.
// Tutte le misure sono potenze di due, così si ripetono bene anche sui telefoni più vecchi.
PZ.textureCitta = function () {
  const rnd = PZ.ps1.casuale(2024);

  // K = quante volte più grande è l'immagine rispetto al disegno originale (le misure nel codice restano quelle)
  const KF = PZ.grafica && PZ.grafica.telefono() ? 4 : 8;
  function canvas(w, h, disegna, K) {
    K = K || 1;
    const c = document.createElement('canvas');
    c.width = w * K; c.height = h * K;
    const g = c.getContext('2d'); g.scale(K, K);
    disegna(g, w, h);
    return c;
  }
  const aniso = PZ.grafica && PZ.grafica.renderer ? Math.min(8, PZ.grafica.renderer.capabilities.getMaxAnisotropy()) : 1;
  function tex(c, ripeti) {
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = aniso;
    if (ripeti) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  // macchie morbide (intonaco, cemento) e grana fine
  function macchie(g, x, y, w, h, n, r, col, a) { for (let i = 0; i < n; i++) { const X = x + r() * w, Y = y + r() * h, R = (0.06 + r() * 0.22) * Math.min(w, h), gr = g.createRadialGradient(X, Y, 0, X, Y, R); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(Math.max(x, X - R), Math.max(y, Y - R), Math.min(x + w, X + R) - Math.max(x, X - R), Math.min(y + h, Y + R) - Math.max(y, Y - R)); } }
  function sfuma(g, x, y, w, h, c0, c1, orizz) { const gr = orizz ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
  function px(g, x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
  // schiarisce/scurisce un colore (k > 1 più chiaro)
  function tono(n, k) {
    const r = Math.min(255, Math.round(((n >> 16) & 255) * k)), gg = Math.min(255, Math.round(((n >> 8) & 255) * k)), b = Math.min(255, Math.round((n & 255) * k));
    return (r << 16) | (gg << 8) | b;
  }

  // ---------- Asfalto: scuro, con la ghiaia fine, le toppe e qualche crepa (si ripete senza giunte) ----------
  function ovunque(g, w, h, f) { for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) { g.save(); g.translate(dx, dy); f(); g.restore(); } }
  const asfalto = tex(canvas(32, 32, function (g, w, h) {
    g.fillStyle = '#26262b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h, R = 3 + rnd() * 6, c = rnd() < 0.5 ? '18,18,22' : '58,57,62'; ovunque(g, w, h, function () { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(' + c + ',.28)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
    for (let i = 0; i < 15000; i++) { const k = rnd(); g.fillStyle = k < 0.45 ? 'rgba(12,12,15,.5)' : k < 0.88 ? 'rgba(78,77,82,.4)' : 'rgba(150,145,140,.42)'; const q = 0.06 + rnd() * 0.12; g.fillRect(rnd() * w, rnd() * h, q, q); }
    for (let c = 0; c < 3; c++) { let x = rnd() * w, y = rnd() * h, a = rnd() * 6.28; const pt = [[x, y]]; for (let k = 0; k < 16; k++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * 0.8; y += Math.sin(a) * 0.8; pt.push([x, y]); }
      ovunque(g, w, h, function () { g.strokeStyle = 'rgba(8,8,10,.75)'; g.lineWidth = 0.13; g.beginPath(); pt.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); }); }
  }, 16), true);

  // ---------- Marciapiede: lastre di pietra, ognuna di un tono, con le fughe scure ----------
  const marciapiede = tex(canvas(32, 32, function (g, w, h) {
    g.fillStyle = '#4c4a4a'; g.fillRect(0, 0, w, h);
    [[0, 0, 16, 16], [16, 0, 16, 16], [-8, 16, 16, 16], [8, 16, 16, 16], [24, 16, 16, 16]].forEach(function (l) {
      const k = l[0] === 24 || l[0] === -8 ? 0.97 : 0.9 + rnd() * 0.16; g.fillStyle = hex(tono(0x86827e, k)); g.fillRect(l[0] + 0.3, l[1] + 0.3, l[2] - 0.6, l[3] - 0.6);
      g.fillStyle = 'rgba(255,250,240,.13)'; g.fillRect(l[0] + 0.3, l[1] + 0.3, l[2] - 0.6, 0.25); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(l[0] + 0.3, l[1] + l[3] - 0.55, l[2] - 0.6, 0.25);
    });
    macchie(g, 0, 0, w, h, 22, rnd, '30,28,30', 0.16);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.55 ? 'rgba(40,38,38,.22)' : 'rgba(190,185,178,.2)'; const q = 0.06 + rnd() * 0.12; g.fillRect(rnd() * w, rnd() * h, q, q); }
  }, 16), true);

  // ---------- Facciate: un unico atlante 512 x 128 con 8 intonaci diversi, ognuno largo 64 pixel = 4 campate,
  // alto 128 = 8 piani (16 x 16 pixel per finestra). Una seconda texture contiene solo le finestre accese:
  // è "emissiva", cioè brilla anche al buio. Colori tipici di una città italiana.
  const PALETTE = [
    { base: 0xd2a35e, persiane: 0x3f5b38 },   // ocra, persiane verdi
    { base: 0xc0704f, persiane: 0x5a3a26 },   // terracotta, persiane marroni
    { base: 0xe2cf98, persiane: 0x3f5b38 },   // giallo paglia
    { base: 0xd99a83, persiane: 0x6b4a33 },   // rosa salmone
    { base: 0xe6dcc6, persiane: 0x46525c },   // crema, persiane grigie
    { base: 0x9fa9ae, persiane: 0x3a3f45 },   // grigio azzurro (palazzo più moderno)
    { base: 0xb9b08e, persiane: 0x4c5a3a },   // grigio verde
    { base: 0xcf8f5a, persiane: 0x3f5b38 }    // arancio
  ];
  const accese = [];
  const vetro = '#1a2130', vetroRiflesso = '#2c3850', acceso = ['#ffd27a', '#ffc35e', '#ffe2a6', '#f5b85a'];
  // (gli stessi numeri a caso di prima, chiesti nello stesso ordine: le finestre accese restano dov'erano)
  const finestre = [];
  const atlanteF = canvas(512, 128, function (g) {
    PALETTE.forEach(function (P, i) {
      const r = PZ.ps1.casuale(100 + i * 17), r2 = PZ.ps1.casuale(900 + i * 13), X0 = i * 64;
      g.save(); g.beginPath(); g.rect(X0, 0, 64, 128); g.clip();
      g.fillStyle = hex(tono(P.base, 0.94)); g.fillRect(X0, 0, 64, 128);
      for (let k = 0; k < 500; k++) { r(); r(); r(); }
      macchie(g, X0, 0, 64, 128, 34, r2, '60,40,24', 0.13); macchie(g, X0, 0, 64, 128, 20, r2, '255,240,210', 0.1);
      for (let k = 0; k < 2600; k++) { g.fillStyle = r2() < 0.5 ? 'rgba(40,26,16,.12)' : 'rgba(255,244,220,.1)'; g.fillRect(X0 + r2() * 64, r2() * 128, 0.12 + r2() * 0.25, 0.12 + r2() * 0.2); }
      for (let f = 0; f < 8; f++) {
        const y0 = 128 - (f + 1) * 16;
        g.fillStyle = hex(tono(P.base, 1.08)); g.fillRect(X0, y0 + 14.6, 64, 0.5); g.fillStyle = hex(tono(P.base, 0.62)); g.fillRect(X0, y0 + 15.1, 64, 0.35); sfuma(g, X0, y0 + 15.45, 64, 0.55, 'rgba(20,10,6,.45)', 'rgba(20,10,6,0)');   // marcapiano con la sua ombra
        for (let b = 0; b < 4; b++) {
          const x0 = X0 + b * 16, q = r();
          // colature di pioggia sotto il davanzale, cornice in rilievo con l'ombra
          sfuma(g, x0 + 4.4, y0 + 12.9, 0.5, 2.4, 'rgba(35,24,18,.4)', 'rgba(35,24,18,0)'); sfuma(g, x0 + 11.1, y0 + 12.9, 0.5, 2.2, 'rgba(35,24,18,.35)', 'rgba(35,24,18,0)');
          g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(x0 + 4.3, y0 + 2.3, 8, 11);
          g.fillStyle = hex(tono(P.base, 1.14)); g.fillRect(x0 + 4, y0 + 2, 8, 11); g.fillStyle = hex(tono(P.base, 1.24)); g.fillRect(x0 + 3.7, y0 + 1.7, 8.6, 0.5);
          const persiana = function (x, w, k) { g.fillStyle = hex(tono(P.persiane, 0.55)); g.fillRect(x, y0 + 3, w, 9); for (let y = y0 + 3.35; y < y0 + 11.8; y += 0.52) { g.fillStyle = hex(tono(P.persiane, k)); g.fillRect(x + 0.18, y, w - 0.36, 0.34); } g.strokeStyle = hex(tono(P.persiane, k * 1.12)); g.lineWidth = 0.2; g.strokeRect(x + 0.1, y0 + 3.1, w - 0.2, 8.8); };
          const vetri = function () { g.fillStyle = 'rgba(28,18,12,.95)'; g.fillRect(x0 + 7.86, y0 + 3, 0.28, 9); g.fillRect(x0 + 5, y0 + 5.9, 6, 0.24); g.strokeStyle = 'rgba(30,20,14,.95)'; g.lineWidth = 0.35; g.strokeRect(x0 + 5.17, y0 + 3.17, 5.66, 8.66); };
          if (q < 0.24) {
            const col = acceso[Math.floor(r() * acceso.length)];
            sfuma(g, x0 + 5, y0 + 3, 6, 9, col, '#b9742c');
            const tenda = r() < 0.5;
            vetri(); persiana(x0 + 2.9, 2, 1); persiana(x0 + 11.1, 2, 1);
            accese.push([x0 + 5, y0 + 3, col, tenda, r2()]);
          } else if (q < 0.6) {
            sfuma(g, x0 + 5, y0 + 3, 6, 9, '#38405a', '#10131d');
            g.fillStyle = 'rgba(190,200,230,.2)'; g.beginPath(); g.moveTo(x0 + 5, y0 + 7.5); g.lineTo(x0 + 8.6, y0 + 3); g.lineTo(x0 + 10, y0 + 3); g.lineTo(x0 + 5, y0 + 9.4); g.fill();
            vetri(); persiana(x0 + 2.9, 2, 1); persiana(x0 + 11.1, 2, 1);
          } else { persiana(x0 + 5, 3, 0.95); persiana(x0 + 8, 3, 0.9); }
          g.fillStyle = hex(tono(P.base, 1.28)); g.fillRect(x0 + 3.6, y0 + 12.1, 8.8, 0.55); g.fillStyle = 'rgba(20,10,6,.4)'; g.fillRect(x0 + 3.8, y0 + 12.65, 8.4, 0.3);
        }
      }
      g.restore();
    });
  }, KF);
  const atlanteFL = canvas(512, 128, function (g) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 128);
    accese.forEach(function (a) {
      const x = a[0], y = a[1];
      g.save(); g.beginPath(); g.rect(x, y, 6, 9); g.clip();
      sfuma(g, x, y, 6, 9, a[2], '#a8621e');
      const gr = g.createRadialGradient(x + 3, y + 2.4, 0, x + 3, y + 2.4, 5); gr.addColorStop(0, 'rgba(255,246,214,.95)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(x, y, 6, 9);   // la lampada nella stanza
      if (a[3]) { g.fillStyle = 'rgba(70,30,12,.72)'; [[x, 0], [x + 6, 1]].forEach(function (t) { g.beginPath(); g.moveTo(t[0], y); g.quadraticCurveTo(t[0] + (t[1] ? -3.4 : 3.4), y + 3, t[0] + (t[1] ? -1 : 1), y + 9); g.lineTo(t[0], y + 9); g.fill(); }); }
      if (a[4] < 0.3) { g.fillStyle = 'rgba(14,6,4,.92)'; g.beginPath(); g.arc(x + 3.2, y + 5.1, 0.85, 0, 7); g.fill(); g.fillRect(x + 1.9, y + 5.9, 2.6, 4); }              // qualcuno che guarda
      else if (a[4] < 0.55) { g.fillStyle = 'rgba(20,12,6,.8)'; for (let k = 0; k < 4; k++) g.fillRect(x + 0.8 + k * 1.2, y + 7 - (k % 2) * 0.7, 0.8, 3); }
      g.fillStyle = '#0a0502'; g.fillRect(x + 2.86, y, 0.28, 9); g.fillRect(x, y + 2.9, 6, 0.24); g.strokeStyle = '#0a0502'; g.lineWidth = 0.35; g.strokeRect(x + 0.17, y + 0.17, 5.66, 8.66);
      g.restore();
    });
  }, KF);
  const facciate = { mappa: tex(atlanteF), luce: tex(atlanteFL), palette: PALETTE, n: PALETTE.length };

  // ---------- Piano terra (4 righe da 16 pixel, ognuna 64 pixel = 4 campate) ----------
  // 0 vetrine illuminate, 1 serrande abbassate, 2 bar con tenda a strisce, 3 portone e finestrelle con grata
  const negoziLuci = [];
  // una vetrina: luce calda dall'alto, ripiani e sagome della merce; luce = true disegna solo ciò che brilla
  function vetrina(g, x, y, w, h, tipo, luce) {
    const r = PZ.ps1.casuale(Math.round(x * 7 + y * 13 + w));
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    sfuma(g, x, y, w, h, '#ffe9bd', luce ? '#7a4a1c' : '#c08a48');
    for (let k = 0; k < Math.max(1, Math.round(w / 6)); k++) { const X = x + (k + 0.5) * w / Math.max(1, Math.round(w / 6)), gr = g.createRadialGradient(X, y, 0, X, y, h * 0.9); gr.addColorStop(0, 'rgba(255,250,226,1)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
    g.fillStyle = 'rgba(44,22,8,.88)';
    if (tipo === 'v') { [0.24, 0.72].forEach(function (k) { const X = x + w * k, b = y + h; g.beginPath(); g.arc(X, b - 7.4, 0.62, 0, 7); g.fill(); g.beginPath(); g.moveTo(X - 1.15, b - 6.4); g.lineTo(X + 1.15, b - 6.4); g.lineTo(X + 0.8, b - 3.8); g.lineTo(X + 1.3, b - 1); g.lineTo(X - 1.3, b - 1); g.lineTo(X - 0.8, b - 3.8); g.fill(); g.fillRect(X - 0.12, b - 1.2, 0.24, 1.2); }); g.fillRect(x, y + h - 0.7, w, 0.7); }
    if (tipo === 'b') { for (let q = 0; q < 2; q++) { g.fillRect(x, y + 3 + q * 2.1, w, 0.25); for (let X = x + 0.6; X < x + w - 0.6; X += 0.75) { const a = 0.9 + r() * 0.7; g.fillStyle = ['rgba(60,30,8,.85)', 'rgba(110,40,16,.8)', 'rgba(40,50,20,.8)'][Math.floor(r() * 3)]; g.fillRect(X, y + 3 + q * 2.1 - a, 0.42, a); } g.fillStyle = 'rgba(44,22,8,.88)'; } g.fillRect(x + 1, y + h - 3, w * 0.72, 3); [0.3, 0.55, 0.86].forEach(function (k) { g.beginPath(); g.arc(x + w * k, y + h - 4.2, 0.6, 0, 7); g.fill(); g.fillRect(x + w * k - 0.8, y + h - 3.7, 1.6, 4); }); }
    if (!luce) { g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x, y + h * 0.7); g.lineTo(x + h * 0.6, y); g.lineTo(x + h * 0.85, y); g.lineTo(x, y + h); g.fill(); }
    g.restore();
    g.strokeStyle = luce ? '#050302' : '#17151a'; g.lineWidth = 0.4; g.strokeRect(x, y, w, h); g.fillStyle = g.strokeStyle; for (let k = 1; k < Math.round(w / 6); k++) g.fillRect(x + k * w / Math.round(w / 6) - 0.15, y, 0.3, h);
  }
  const NV = [[3, 4.6, 11, 11, 'v'], [22, 5.8, 6, 4.4, ''], [35, 4.6, 11, 11, 'v'], [51, 4.6, 11, 11, 'v'], [3, 38, 38, 9.6, 'b'], [47, 38, 8, 5, '']];
  const negozi = canvas(64, 64, function (g) {
    const r = PZ.ps1.casuale(77), r2 = PZ.ps1.casuale(78);
    const muro = function (y, col) { g.fillStyle = col; g.fillRect(0, y, 64, 16); g.save(); g.beginPath(); g.rect(0, y, 64, 16); g.clip(); macchie(g, 0, y, 64, 16, 16, r2, '14,10,8', 0.22); macchie(g, 0, y, 64, 16, 8, r2, '255,236,205', 0.08); g.restore(); for (let yy = y + 4; yy < y + 16; yy += 3) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, yy, 64, 0.16); } };
    muro(0, '#4e453d'); muro(16, '#5c564c'); muro(32, '#443c36'); muro(48, hex(0x7e7365));
    // riga 0: vetrine
    g.fillStyle = '#1d1a1a'; g.fillRect(21, 5, 8, 11); g.fillStyle = '#2c2420'; g.fillRect(21.4, 10.6, 7.2, 5.4); g.fillStyle = '#c9a24a'; g.fillRect(27.6, 11, 0.35, 1.6);
    // riga 1: serrande a stecche, con i graffiti di prima
    [1, 17, 33, 49].forEach(function (x) {
      g.fillStyle = '#26262a'; g.fillRect(x - 0.4, 19.6, 14.8, 12.4);
      for (let y = 20; y < 32; y += 0.62) sfuma(g, x, y, 14, 0.56, '#868a90', '#4c4f55');
      // (fase 132) firme con la bomboletta, nel font del gioco
      if (r() < 0.6) { const t = x === 1 ? 'GENOS' : x === 17 ? 'AMBRA' : x === 33 ? 'OCCHI' : 'GENOS'; g.save(); g.translate(x + 7, 29.4); g.rotate(-0.07 + (x % 3) * 0.05); g.textAlign = 'center'; g.font = '8px OcchiAddossoUrlo, Impact, sans-serif'; const k = 10.5 / Math.max(1, g.measureText(t).width); g.scale(k, 1); g.lineJoin = 'round'; g.lineWidth = 0.7; g.strokeStyle = 'rgba(8,6,8,.75)'; g.strokeText(t, 0.25, 0.2); g.fillStyle = x === 33 ? 'rgba(214,206,190,.6)' : 'rgba(214,164,24,.78)'; g.fillText(t, 0, 0); g.restore(); }
      g.fillStyle = '#1b1b1e'; g.fillRect(x + 6.4, 31.2, 1.2, 0.5);
    });
    g.fillStyle = '#1c1c20'; g.fillRect(0, 0, 64, 3); g.fillRect(0, 16, 64, 3); g.fillStyle = 'rgba(255,240,210,.1)'; g.fillRect(0, 0, 64, 0.3); g.fillRect(0, 16, 64, 0.3);
    // riga 2: bar, tenda a strisce con le onde e l'ombra sotto
    g.fillStyle = '#15131a'; g.fillRect(2, 37, 40, 11); g.fillRect(46, 37, 10, 11);
    // riga 3: portone ad arco a riquadri, finestrelle con la grata
    g.fillStyle = '#a89a86'; g.beginPath(); g.moveTo(22.6, 64); g.lineTo(22.6, 54); g.quadraticCurveTo(32, 46.4, 41.4, 54); g.lineTo(41.4, 64); g.fill();
    g.fillStyle = '#3e2415'; g.beginPath(); g.moveTo(24, 64); g.lineTo(24, 54.4); g.quadraticCurveTo(32, 48.2, 40, 54.4); g.lineTo(40, 64); g.fill();
    [[25, 1], [32.6, 1]].forEach(function (q) { [55.2, 59.8].forEach(function (y) { sfuma(g, q[0], y, 6.4, 3.7, '#23130a', '#57341f'); g.strokeStyle = 'rgba(12,6,3,.9)'; g.lineWidth = 0.2; g.strokeRect(q[0], y, 6.4, 3.7); }); });
    g.fillStyle = '#120a06'; g.fillRect(31.85, 51.4, 0.3, 13); g.fillStyle = '#d9b04e'; [30.6, 33.4].forEach(function (x) { g.beginPath(); g.arc(x, 59, 0.42, 0, 7); g.fill(); });
    [6, 48].forEach(function (x) { sfuma(g, x, 53, 8, 6, '#2c3448', '#0c0f16'); g.fillStyle = '#8f8472'; g.fillRect(x - 0.6, 59, 9.2, 0.6); g.fillStyle = '#17171a'; for (let i = 0.6; i < 8; i += 1.15) g.fillRect(x + i, 53, 0.26, 6); g.fillRect(x, 55.8, 8, 0.26); });
    NV.forEach(function (v) { vetrina(g, v[0], v[1], v[2], v[3], v[4], false); });
    sfuma(g, 0, 36, 64, 3, 'rgba(0,0,0,.65)', 'rgba(0,0,0,0)');
    g.fillStyle = '#1d1816'; g.fillRect(0, 32, 64, 3.6); g.fillStyle = 'rgba(255,240,210,.08)'; g.fillRect(0, 35.3, 64, 0.3);   // (fase 132) la tenda ora è un oggetto vero (citta.js)
    [0, 16, 48].forEach(function (y) { sfuma(g, 0, y + 14.2, 64, 1.8, 'rgba(0,0,0,0)', 'rgba(0,0,0,.42)'); });
  }, KF * 2);
  const negoziL = canvas(64, 64, function (g) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64);
    NV.forEach(function (v) { vetrina(g, v[0], v[1], v[2], v[3], v[4], true); });
    // le finestrelle delle porte: più tenui delle vetrine
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(22, 5.8, 6, 4.4); g.fillRect(47, 38, 8, 5);
  }, KF * 2);

  // ---------- Insegne e cartelli (atlante 128 x 128; la metà bassa è della fase 132) ----------
  // Carattere a pixel 3 x 5 (M e N più larghe) per le scritte
  const FONT = {
    A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
    E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], H: ['101', '101', '111', '101', '101'],
    I: ['111', '010', '010', '010', '111'], L: ['100', '100', '100', '100', '111'], M: ['10001', '11011', '10101', '10001', '10001'],
    N: ['1001', '1101', '1011', '1001', '1001'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
    R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
    U: ['101', '101', '101', '101', '111'], D: ['110', '101', '101', '101', '110'], G: ['011', '100', '101', '101', '011'], V: ['101', '101', '101', '101', '010'], Z: ['111', '001', '010', '100', '111'], '0': ['111', '101', '101', '101', '111'],
    '3': ['111', '001', '011', '001', '111'], ' ': ['0', '0', '0', '0', '0']
  };
  // (fase 130) le scritte nel font OCCHI ADDOSSO URLO; se non è ancora arrivato, con quello a pixel di prima
  const conFont = (function () { try { return document.fonts.check('20px OcchiAddossoUrlo'); } catch (e) { return false; } })();
  function larghezza(testo) { let w = 0; for (const ch of testo) w += (FONT[ch] || FONT[' '])[0].length + 1; return w - 1; }
  function scrivi(g, testo, x, y, col) {
    g.fillStyle = col; const L = larghezza(testo);
    if (conFont) { g.save(); g.font = '7.4px OcchiAddossoUrlo'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(testo), h = m.actualBoundingBoxAscent || 5.4; g.translate(x + L / 2, y + 5.4); g.scale(Math.min(1.9, L * 1.06 / m.width), 5.9 / h); g.fillText(testo, 0, 0); g.restore(); return L; }
    let cx = x;
    for (const ch of testo) {
      const gl = FONT[ch] || FONT[' '];
      for (let r = 0; r < 5; r++) for (let c = 0; c < gl[r].length; c++) if (gl[r][c] === '1') g.fillRect(cx + c, y + r, 1, 1);
      cx += gl[0].length + 1;
    }
    return L;
  }
  const R = {};   // regioni dell'atlante in pixel: [x, y, w, h]
  const atl = canvas(128, 128, function (g) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
    function disco(cx, cy, r, col) { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
    // Zona 30 (cerchio bianco con bordo rosso)
    disco(8, 8, 7.5, '#c8202a'); disco(8, 8, 5.5, '#f4f4f0'); scrivi(g, '30', 5, 6, '#111'); R.zona30 = [0, 0, 16, 16];
    // Divieto di sosta (azzurro con bordo e barra rossi)
    disco(24, 8, 7.5, '#c8202a'); disco(24, 8, 5.5, '#2459b8');
    g.strokeStyle = '#c8202a'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 4); g.lineTo(28, 12); g.stroke(); R.sosta = [16, 0, 16, 16];
    // Attraversamento pedonale (quadrato blu, triangolo bianco)
    g.fillStyle = '#2459b8'; g.fillRect(33, 1, 14, 14); g.fillStyle = '#f4f4f0';
    g.beginPath(); g.moveTo(40, 3); g.lineTo(46, 13); g.lineTo(34, 13); g.fill();
    g.fillStyle = '#111'; g.fillRect(40, 6, 1, 1); g.fillRect(39, 7, 2, 3); g.fillRect(38, 10, 1, 2); g.fillRect(41, 10, 1, 2); R.pedoni = [32, 0, 16, 16];
    // Parcheggio (P bianca su blu)
    g.fillStyle = '#2459b8'; g.fillRect(49, 1, 14, 14); g.fillStyle = '#f4f4f0'; g.fillRect(53, 4, 2, 9); g.fillRect(55, 4, 3, 2); g.fillRect(55, 8, 3, 2); g.fillRect(57, 5, 2, 4); R.parcheggio = [48, 0, 16, 16];
    // Farmacia: croce verde luminosa
    g.fillStyle = '#0c1a10'; g.fillRect(64, 0, 16, 16); g.fillStyle = '#29d65a'; g.fillRect(70, 2, 4, 12); g.fillRect(66, 6, 12, 4);
    g.fillStyle = '#9dffb6'; g.fillRect(71, 3, 2, 10); g.fillRect(67, 7, 10, 2); R.farmacia = [64, 0, 16, 16];
    // Tabacchi: T bianca su fondo blu scuro
    g.fillStyle = '#16233f'; g.fillRect(80, 0, 16, 16); g.fillStyle = '#f4f4f0'; g.fillRect(83, 3, 10, 2); g.fillRect(87, 5, 2, 9); R.tabacchi = [80, 0, 16, 16];
    // Fermata autobus
    g.fillStyle = '#f4f4f0'; g.fillRect(96, 0, 32, 16); g.fillStyle = '#2459b8'; g.fillRect(97, 1, 30, 14);
    scrivi(g, 'BUS', 106, 6, '#f4f4f0'); R.bus = [96, 0, 32, 16];
    // Insegne dei negozi (64 x 8): scritte a pixel
    const insegne = [['BAR', '#a8322e', '#fff4e0'], ['PIZZERIA', '#20301c', '#ffe6a0'], ['ALIMENTARI', '#1d3f73', '#f4f4f0'],
      ['TABACCHI', '#16233f', '#f4f4f0'], ['FARMACIA', '#0c3a1a', '#9dffb6'], ['HOTEL', '#3a1c40', '#ffd9f2'], ['PANIFICIO', '#5a3a1c', '#ffe6c0'], ['LAVANDERIA', '#e9e2d4', '#2459b8'],
      // (fase 132) i negozi dell'universo di Ambra (vetrine.js)
      ['OROLOGI', '#14100c', '#ffcf2e'], ['PIETRE', '#1a1218', '#ffb21e'], ['CICLI', '#f0c414', '#141210'], ['GIOCATTOLI', '#5a1f3e', '#ffd9a0'], ['SARTORIA', '#121014', '#e8dcc4'], ['DISCHI', '#0e0c10', '#ffd21e']];
    insegne.forEach(function (s, i) {
      const x = (i % 2) * 64, y = i < 8 ? 16 + Math.floor(i / 2) * 8 : 64 + Math.floor((i - 8) / 2) * 8;
      g.fillStyle = s[1]; g.fillRect(x, y, 64, 8);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, 64, 1);
      const w = larghezza(s[0]);
      scrivi(g, s[0], x + Math.floor((64 - w) / 2), y + 2, s[2]);
      R['insegna' + i] = [x, y, 64, 8];
    });
    // Cartello col nome della via, sui palazzi (lastra bianca)
    g.fillStyle = '#e9e6dc'; g.fillRect(0, 48, 64, 12); g.fillStyle = '#9a968a'; g.fillRect(0, 59, 64, 1);
    scrivi(g, 'VIA DELL AMBRA', 4, 51, '#2a2a2a'); R.via = [0, 48, 64, 12];
    // Taxi
    g.fillStyle = '#f4f4f0'; g.fillRect(64, 48, 32, 8); scrivi(g, 'TAXI', 70, 49, '#111'); R.taxi = [64, 48, 32, 8];
  }, KF * 2);
  // da regione in pixel a coordinate uv [u0, v0, u1, v1] (v cresce verso l'alto)
  function uv(r) { return [r[0] / 128, 1 - (r[1] + r[3]) / 128, (r[0] + r[2]) / 128, 1 - r[1] / 128]; }

  // ---------- Aloni: pozza di luce dei lampioni sull'asfalto e bagliore dei fari ----------
  const pozza = tex(canvas(32, 32, function (g) {
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  }));
  const fari = tex(canvas(64, 16, function (g) {
    [16, 48].forEach(function (cx) {
      const gr = g.createRadialGradient(cx, 8, 0, cx, 8, 9);
      gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.3, 'rgba(255,240,200,0.75)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
      g.fillStyle = gr; g.fillRect(cx - 10, 0, 20, 16);
    });
  }));
  const alone = tex(canvas(16, 16, function (g) {
    const gr = g.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.4, 'rgba(255,220,150,0.5)'); gr.addColorStop(1, 'rgba(255,210,140,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 16);
  }));

  return {
    asfalto: asfalto, marciapiede: marciapiede, facciate: facciate,
    negozi: tex(negozi, true), negoziLuce: tex(negoziL, true),
    insegne: tex(atl), uv: uv, R: R, pozza: pozza, fari: fari, alone: alone, tono: tono
  };
};
