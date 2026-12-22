// (fase 132) DENTRO LE VETRINE. Un'unica immagine con le scene di negozio; luce.js le mette dentro una stanza finta
// ma profonda (pareti, pavimento e oggetti si spostano mentre passi, come dietro un vetro vero) senza oggetti in più.
//
// Sei negozi appartengono all'universo di AMBRA e si trovano in giro per la città:
//   0 OROLOGI     tutti fermi alla stessa ora: 1:15 (15/1, la data dello spettacolo dal vivo)
//   1 PIETRE      la pietra d'ambra sul piedistallo
//   2 CICLI       la bici gialla
//   3 GIOCATTOLI  il carillon con la ballerina e l'orsetto della cameretta
//   4 SARTORIA    la felpa nera del ragazzo e il vestito grigio della ragazza
//   5 DISCHI      i vinili gialli
// gli altri sono negozi normali: 6 pane, 7 cassette di frutta, 8 flaconi, 9 poltrona d'albergo, 10 lavatrici, 11 scatole,
// 12 e 13 il bar (bancone e tavolino).
PZ.VETRINE = { AMBRA: [0, 1, 2, 3, 4, 5], SEGNO: [8, 9, 10, 11, 12, 13], NORMALI: { 1: 6, 2: 7, 3: 11, 4: 8, 5: 9, 6: 6, 7: 10 } };
PZ.textureVetrine = function (K) {
  const W = 256, H = 380, c = document.createElement('canvas'); c.width = 4 * W * K; c.height = 4 * H * K;
  const g = c.getContext('2d'), r = PZ.ps1.casuale(515);
  const R = function (x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const D = function (x, y, q, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); };
  const P = function (pt, col) { g.fillStyle = col; g.beginPath(); pt.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); };
  const L = function (pt, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pt.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); };
  const alone = function (x, y, q, a) { const gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,190,50,' + a + ')'); gr.addColorStop(1, 'rgba(255,150,20,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, 2 * q, 2 * q); };
  const base = function (x, y, w, col) { R(x, y, w, H - y, col || '#3a2418'); R(x - 5, y, w + 10, 9, '#6b4630'); };
  const scaffali = function (yy) { yy.forEach(function (y) { R(10, y, W - 20, 8, '#5a3a24'); R(10, y + 8, W - 20, 4, '#22130b'); }); };
  const orologio = function (x, y, q, cassa) {
    D(x, y, q, cassa); D(x, y, q * 0.84, '#f6e6bd');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; L([[x + Math.sin(a) * q * 0.68, y - Math.cos(a) * q * 0.68], [x + Math.sin(a) * q * 0.77, y - Math.cos(a) * q * 0.77]], k % 3 ? 1.5 : 3.4, '#241508'); }
    const ore = (1.25 / 12) * 2 * Math.PI, mi = Math.PI / 2;
    L([[x, y], [x + Math.sin(ore) * q * 0.42, y - Math.cos(ore) * q * 0.42]], q * 0.1, '#160c05'); L([[x, y], [x + Math.sin(mi) * q * 0.66, y - Math.cos(mi) * q * 0.66]], q * 0.065, '#160c05'); D(x, y, q * 0.08, '#160c05');
  };
  const pietra = function (x, y, s) {
    alone(x, y, s * 2.1, 0.75);
    P([[x - s * 0.62, y + s * 0.5], [x - s, y - s * 0.05], [x - s * 0.45, y - s * 0.72], [x + s * 0.2, y - s], [x + s * 0.9, y - s * 0.3], [x + s * 0.7, y + s * 0.5]], '#d98a10');
    P([[x - s, y - s * 0.05], [x - s * 0.45, y - s * 0.72], [x - s * 0.15, y - s * 0.05], [x - s * 0.62, y + s * 0.5]], '#ffb81e');
    P([[x - s * 0.45, y - s * 0.72], [x + s * 0.2, y - s], [x + s * 0.4, y - s * 0.3], [x - s * 0.15, y - s * 0.05]], '#ffe58a');
    P([[x + s * 0.4, y - s * 0.3], [x + s * 0.9, y - s * 0.3], [x + s * 0.7, y + s * 0.5], [x + s * 0.15, y + s * 0.5]], '#a85f08');
  };
  const SCENE = [
    function () {                                                              // 0 orologi
      orologio(76, 84, 52, '#4a2c16'); orologio(188, 62, 38, '#c99a34'); orologio(196, 160, 46, '#26201e'); orologio(70, 190, 34, '#8a5a24');
      R(100, 226, 60, 154, '#4a2a16'); R(108, 262, 44, 92, '#1a0e07'); orologio(130, 244, 25, '#c99a34'); L([[130, 268], [130, 322]], 3, '#d9a93a'); D(130, 326, 11, '#f0c050');
      base(12, 316, 76); base(174, 316, 72); orologio(50, 290, 24, '#c99a34'); orologio(210, 290, 24, '#8a2f22');
    },
    function () {                                                              // 1 pietre
      base(84, 250, 88, '#1c1418'); base(14, 306, 58, '#1c1418'); base(186, 306, 56, '#1c1418');
      pietra(128, 188, 54); pietra(42, 288, 17); pietra(214, 286, 19);
      L([[40, 40], [40, 92]], 1.5, '#caa040'); pietra(40, 104, 11); L([[214, 40], [214, 120]], 1.5, '#caa040'); pietra(214, 132, 12);
    },
    function () {                                                              // 2 la bici gialla
      R(0, 352, W, 28, '#24170f'); const y = 292, a = [62, y], b = [198, y];
      [a, b].forEach(function (p) { g.strokeStyle = '#121214'; g.lineWidth = 9; g.beginPath(); g.arc(p[0], p[1], 50, 0, 7); g.stroke(); g.strokeStyle = '#c8ccd2'; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], 43, 0, 7); g.stroke(); for (let k = 0; k < 12; k++) { const q = k * Math.PI / 6; L([p, [p[0] + Math.cos(q) * 43, p[1] + Math.sin(q) * 43]], 1, 'rgba(220,224,230,.75)'); } });
      const s = [106, 206], m = [120, 296], t = [180, 204]; [[a, s], [a, m], [s, m], [m, t], [s, t], [t, b]].forEach(function (q) { L(q, 9, '#f5cf12'); L([[q[0][0] - 1, q[0][1] - 2], [q[1][0] - 1, q[1][1] - 2]], 2.5, '#fff2a0'); });
      L([s, [100, 184]], 6, '#c8ccd2'); L([[80, 182], [118, 180]], 12, '#1a1214'); L([t, [174, 176], [196, 168], [206, 178]], 6, '#c8ccd2'); D(120, 296, 12, '#8a8e94'); L([[120, 296], [132, 322]], 5, '#8a8e94');
      L([[40, 20], [40, 60]], 2, '#555'); g.strokeStyle = '#1a1a1c'; g.lineWidth = 7; [[52, 96, 32], [128, 80, 28], [206, 98, 34]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, 7); g.stroke(); });
    },
    function () {                                                              // 3 carillon e orsetto
      scaffali([150]); base(16, 312, 224);
      P([[34, 246], [150, 246], [150, 312], [34, 312]], '#d56a92'); R(34, 246, 116, 8, '#f3c24a'); R(34, 304, 116, 8, '#f3c24a'); P([[34, 246], [150, 246], [142, 176], [42, 176]], '#8d3458'); P([[48, 238], [136, 238], [131, 186], [53, 186]], '#c9d6ea');
      D(92, 196, 7, '#f2c8a8'); D(92, 189, 5, '#2a1812'); P([[86, 203], [98, 203], [96, 220], [88, 220]], '#f7a8c6'); P([[68, 226], [116, 226], [98, 214], [86, 214]], '#ffd3e4'); L([[92, 226], [92, 245]], 3, '#f2c8a8'); L([[88, 206], [78, 190], [90, 178]], 3, '#f2c8a8'); L([[96, 206], [106, 190], [94, 178]], 3, '#f2c8a8');
      const o = '#7a4a26'; D(202, 284, 27, o); D(202, 240, 22, o); D(185, 222, 9, o); D(219, 222, 9, o); D(202, 247, 9, '#b98352'); D(194, 236, 3, '#140a05'); D(210, 236, 3, '#140a05'); D(202, 243, 3, '#140a05'); D(180, 302, 11, o); D(224, 302, 11, o); P([[190, 262], [202, 268], [214, 262], [214, 274], [202, 268], [190, 274]], '#f3c212');
      D(50, 128, 20, '#c43a2c'); D(50, 128, 9, '#f4d9a0'); R(92, 108, 40, 40, '#e8b526'); R(98, 72, 28, 34, '#3c6aa8'); P([[160, 148], [226, 148], [214, 116], [172, 116]], '#4c7a48'); D(176, 146, 9, '#1a1a1c'); D(212, 146, 9, '#1a1a1c');
    },
    function () {                                                              // 4 felpa e vestito
      R(0, 356, W, 24, '#24170f'); [70, 188].forEach(function (x) { R(x - 2, 270, 4, 90, '#8a6a3a'); R(x - 24, 356, 48, 6, '#8a6a3a'); });
      P([[46, 132], [94, 132], [122, 166], [130, 262], [110, 262], [104, 196], [106, 284], [34, 284], [36, 196], [30, 262], [10, 262], [18, 166]], '#141216'); g.fillStyle = '#1d1a20'; g.beginPath(); g.ellipse(70, 112, 28, 34, 0, 0, 7); g.fill(); g.fillStyle = '#060507'; g.beginPath(); g.ellipse(70, 118, 17, 24, 0, 0, 7); g.fill(); L([[62, 142], [60, 176]], 2.5, '#e8c22a'); L([[78, 142], [80, 172]], 2.5, '#e8c22a'); P([[44, 226], [96, 226], [102, 258], [38, 258]], '#0b0a0d');
      D(188, 104, 15, '#d8b48e'); R(183, 116, 10, 16, '#d8b48e'); P([[164, 134], [212, 134], [208, 196], [168, 196]], '#5d5a66'); P([[168, 196], [208, 196], [230, 290], [146, 290]], '#4a4752'); for (let k = 0; k < 6; k++) L([[172 + k * 6.5, 198], [154 + k * 14, 288]], 1.6, 'rgba(20,18,26,.55)'); R(166, 192, 44, 7, '#c99a34');
    },
    function () {                                                              // 5 dischi
      const disco = function (x, y, q, col) { D(x, y, q, '#0c0b0d'); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; for (let k = 0.45; k < 0.98; k += 0.1) { g.beginPath(); g.arc(x, y, q * k, 0, 7); g.stroke(); } D(x, y, q * 0.34, col); D(x, y, q * 0.05, '#000'); };
      scaffali([126, 244]); [[14, 34], [96, 34], [178, 34]].forEach(function (p, i) { disco(p[0] + 52, p[1] + 44, 38, '#f3c212'); R(p[0], p[1], 64, 88, ['#f0bd16', '#17131a', '#7a2036'][i]); pietra(p[0] + 32, p[1] + 44, 13); });
      D(70, 194, 47, '#f3c212'); g.strokeStyle = 'rgba(120,70,0,.45)'; for (let k = 20; k < 46; k += 5) { g.lineWidth = 1.2; g.beginPath(); g.arc(70, 194, k, 0, 7); g.stroke(); } D(70, 194, 15, '#17131a'); D(70, 194, 2.5, '#f3c212'); disco(184, 194, 47, '#c43a2c');
      R(14, 306, 228, 74, '#4a2c18'); for (let k = 0; k < 20; k++) R(20 + k * 11, 276 + r() * 14, 9, 60, ['#f0bd16', '#8e2a2a', '#28304a', '#d8cbb0', '#17131a', '#5a3a68'][Math.floor(r() * 6)]); R(14, 320, 228, 60, '#5a3620');
    },
    function () { scaffali([120, 210]); [92, 182].forEach(function (y) { for (let k = 0; k < 5; k++) { g.fillStyle = ['#c98338', '#b06a28', '#dca050'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(36 + k * 46, y + 14, 22, 14, 0, 0, 7); g.fill(); for (let q = -1; q < 2; q++) L([[30 + k * 46 + q * 10, y + 6], [38 + k * 46 + q * 10, y + 16]], 2, '#f0cf92'); } }); base(14, 296, 228, '#6b4630'); for (let k = 0; k < 7; k++) L([[34 + k * 14, 294], [46 + k * 15, 224]], 11, k % 2 ? '#c98338' : '#dca050'); R(24, 262, 122, 40, '#7a5230'); [[176, 276], [212, 278]].forEach(function (p) { D(p[0], p[1], 20, '#e2b060'); D(p[0], p[1], 8, '#7a2a1c'); }); },
    function () { scaffali([128]); for (let k = 0; k < 9; k++) { R(20 + k * 25, 84 - (k % 3) * 8, 17, 46 + (k % 3) * 8, ['#2f5a32', '#8e2a2a', '#c9a24a'][k % 3]); R(20 + k * 25, 102, 17, 14, '#ece0c4'); } [[18, 230], [138, 230], [18, 306], [138, 306]].forEach(function (p, i) { const col = ['#d9471f', '#e8b526', '#6f9a34', '#a02838'][i]; for (let k = 0; k < 14; k++) D(p[0] + 12 + (k % 7) * 13, p[1] + 2 - Math.floor(k / 7) * 9 + r() * 4, 8, col); R(p[0], p[1] + 4, 102, 44, '#8a6238'); R(p[0], p[1] + 18, 102, 3, '#4a3018'); R(p[0], p[1] + 34, 102, 3, '#4a3018'); }); },
    function () { scaffali([110, 190, 270]); [110, 190, 270].forEach(function (y) { for (let x = 22; x < 230; x += 24) { const h = 24 + r() * 26, col = ['#d8ecdf', '#6fc08a', '#f0f0ea', '#c98a3a', '#7ab0c8'][Math.floor(r() * 5)]; R(x, y - h, 15, h, col); R(x + 4, y - h - 7, 7, 8, '#3a3a40'); R(x, y - h * 0.6, 15, h * 0.28, '#2c8a4c'); } }); base(14, 322, 228, '#d8d8cc'); R(116, 336, 24, 38, '#2fae5a'); R(109, 343, 38, 24, '#2fae5a'); },
    function () { P([[60, 210], [168, 210], [174, 330], [54, 330]], '#7a2430'); R(40, 262, 26, 80, '#8e2c3a'); R(162, 262, 26, 80, '#8e2c3a'); R(56, 296, 116, 30, '#a83a48'); R(50, 342, 8, 26, '#2a180e'); R(170, 342, 8, 26, '#2a180e'); L([[216, 366], [216, 170]], 5, '#c99a34'); P([[196, 122], [236, 122], [248, 172], [184, 172]], '#ffe0a0'); alone(216, 156, 84, 0.6); R(74, 70, 84, 62, '#8a6220'); R(80, 76, 72, 50, '#28304a'); P([[80, 126], [112, 92], [152, 126]], '#6b4a68'); D(134, 92, 8, '#f3c212'); R(0, 366, W, 14, '#5a1a24'); },
    function () { [[14, 210], [132, 210], [14, 60], [132, 60]].forEach(function (p) { R(p[0], p[1], 110, 142, '#d6d6d0'); R(p[0], p[1], 110, 24, '#b4b4b0'); D(p[0] + 92, p[1] + 12, 6, '#c43a2c'); D(p[0] + 55, p[1] + 84, 41, '#8a8e94'); D(p[0] + 55, p[1] + 84, 33, '#1c2a3a'); D(p[0] + 46, p[1] + 96, 16, ['#e8b526', '#7a2436', '#d8d8e0', '#3a5a8a'][Math.floor(r() * 4)]); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(p[0] + 55, p[1] + 84, 26, 3.6, 4.7); g.stroke(); }); R(0, 356, W, 24, '#4a4a50'); },
    function () { scaffali([118, 206, 294]); [118, 206, 294].forEach(function (y) { let x = 16; while (x < 222) { const w = 14 + r() * 24, h = 22 + r() * 42; R(x, y - h, w, h, ['#8e2a2a', '#c9a24a', '#28304a', '#d8cbb0', '#4a5a38', '#6a3a22'][Math.floor(r() * 6)]); R(x, y - h * 0.65, w, 4, 'rgba(255,240,200,.6)'); x += w + 3; } }); base(14, 330, 228); },
    function () {                                                              // 12 bar: bottiglie e bancone
      scaffali([112, 178]); [112, 178].forEach(function (y) { for (let x = 22; x < 230; x += 17) { const h = 30 + r() * 16, col = ['#7a3a14', '#2f5a32', '#c98a1e', '#d8d0bc', '#7a2030'][Math.floor(r() * 5)]; R(x, y - h, 10, h, col); R(x + 3, y - h - 11, 4, 12, col); R(x, y - h * 0.6, 10, h * 0.3, 'rgba(255,240,205,.7)'); } });
      R(8, 270, 240, 110, '#4a2614'); R(2, 260, 252, 12, '#8a5a30'); for (let k = 0; k < 6; k++) R(16 + k * 39, 284, 30, 82, '#38190c');
      R(156, 212, 74, 50, '#b8bcc2'); R(156, 212, 74, 10, '#7a2030'); D(178, 240, 6, '#26262a'); D(206, 240, 6, '#26262a'); R(30, 240, 14, 20, '#ece4d4'); R(52, 244, 12, 16, '#ece4d4');
      [64, 192].forEach(function (x) { L([[x, 0], [x, 34]], 2, '#1a1210'); P([[x - 18, 56], [x + 18, 56], [x + 7, 32], [x - 7, 32]], '#c98a1e'); alone(x, 62, 46, 0.6); });
    },
    function () {                                                              // 13 bar: tavolino, sedie, quadro con la luna gialla
      R(66, 60, 124, 92, '#6b4a20'); R(74, 68, 108, 76, '#1a1430'); D(140, 100, 22, '#f3c212'); D(150, 94, 18, '#1a1430'); P([[74, 144], [74, 126], [110, 112], [150, 130], [182, 118], [182, 144]], '#0c0a16');
      const se = '#5a2a18'; [[44, 1], [212, -1]].forEach(function (q) { const x = q[0], v = q[1]; R(x - v * 16 - 3, 208, 7, 158, se); R(Math.min(x - 16, x + 16), 284, 34, 9, se); R(x + v * 12 - 3, 290, 7, 76, se); R(Math.min(x - v * 16, x - v * 16), 222, 6, 40, se); });
      R(76, 268, 104, 9, '#d8cbb0'); R(124, 276, 9, 86, '#2a1a10'); R(98, 358, 62, 8, '#2a1a10'); R(94, 250, 18, 18, '#ece4d4'); R(144, 246, 11, 22, '#c98a1e'); D(130, 244, 7, '#f3c212'); R(128, 250, 4, 18, '#4a5a2a');
      L([[128, 0], [128, 22]], 2, '#1a1210'); alone(128, 40, 60, 0.55); D(128, 34, 13, '#ffe2a0');
    }
  ];
  SCENE.forEach(function (f, i) { g.save(); g.scale(K, K); g.translate((i % 4) * W, Math.floor(i / 4) * H); g.beginPath(); g.rect(2, 2, W - 4, H - 4); g.clip(); f(); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
};
