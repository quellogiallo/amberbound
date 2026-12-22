// (fase 130) GRAFICA PREMIUM. Tutto ciò che sta tra "disegna la scena" e lo schermo, in un posto solo.
//
//   PZ.grafica.avvia(renderer, stage)            una volta sola, all'inizio
//   PZ.grafica.disegna(scena, camera, profilo)   al posto di renderer.render(scena, camera); profilo = una voce di
//                                                config.js -> grafica.profili (menu, cameretta, strada, sotto, scogliera)
//
// Tre livelli:
//   alta   nitida (fino a 1080 x 1920 su computer, 720 x 1280 su telefono), bordi lisci, luce HDR con bagliore,
//          colore da cinema (ombre viola, luci ambra), asfalto che riflette davvero la strada
//   media  come alta ma con meno pixel e riflessi più piccoli
//   base   niente effetti e niente riflessi: per i telefoni vecchi (le luci e i materiali nuovi restano)
// Il livello si sceglie da solo; se durante il gioco i fotogrammi sono lenti scende di uno, e se scendere non serve
// (per esempio telefono in risparmio energetico, fermo a 30 al secondo) torna su e riprova più avanti.
// Prove: ?grafica=alta  ?grafica=media  ?grafica=base
//
// Se qualcosa di questo file non funziona su un dispositivo (niente WebGL 2, niente immagini HDR, un errore) si passa a
// "base": il gioco si vede sempre.
PZ.grafica = (function () {
  const C = PZ.CONFIG.grafica, ORDINE = ['base', 'media', 'alta'];
  let R = null, stage = null, livello = 'base', fissato = false, gl2 = false, telefono = false, hdr = true;
  let rt = null, catena = [], quad = null, ortho = null, scenaQ = null, mat = {}, tempo = 0;
  const ascolta = [], puntiVisti = new WeakSet(), punti = [];
  const dim = { w: 360, h: 640 };

  // (fase 134) che cosa sa fare questo telefono: serve già prima di costruire la cameretta
  function conosci(renderer) {
    gl2 = !!renderer.capabilities.isWebGL2;
    try { telefono = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); } catch (e) {}
  }
  function avvia(renderer, st) {
    R = renderer; stage = st; gl2 = !!R.capabilities.isWebGL2;
    try { telefono = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); } catch (e) {}
    const ex = R.extensions; hdr = gl2 && (ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float'));
    const m = /[?&]grafica=(alta|media|base)/.exec(location.search);
    let l = 'alta';
    if (!gl2) l = 'base';
    else if (telefono && ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && !/iPhone|iPad/i.test(navigator.userAgent)))) l = 'media';
    try { const s = localStorage.getItem('ambra.grafica2'); if (gl2 && ORDINE.indexOf(s) >= 0) l = s; } catch (e) {}
    if (m && (gl2 || m[1] === 'base')) { l = m[1]; fissato = true; }
    imposta(l);
    let att = 0; window.addEventListener('resize', function () { clearTimeout(att); att = setTimeout(function () { imposta(livello); }, 180); });
  }
  function imposta(l) {
    livello = l;
    const L = C.livelli[l], dpr = Math.min(3, window.devicePixelRatio || 1);
    const css = stage.clientHeight || 640, max = telefono ? L.altezzaTelefono : L.altezzaComputer;
    let h = Math.max(640, Math.min(max, Math.round(css * dpr)));
    if (!gl2) h = 640;
    h = Math.round(h / 16) * 16; dim.h = h; dim.w = Math.round(h * 9 / 16);
    R.setSize(dim.w, dim.h, false); PZ.ps1.risoluzione.value.set(dim.w, dim.h);
    libera();
    if (l !== 'base') { try { crea(L); } catch (e) { console.warn('[grafica]', e); libera(); livello = 'base'; } }
    punti.forEach(taraPunti);
    stage.classList.toggle('nitido', true);
    ascolta.forEach(function (f) { f(livello, C.livelli[livello]); });
  }
  function libera() { if (rt) rt.dispose(); rt = null; catena.forEach(function (c) { c.giu.dispose(); if (c.su) c.su.dispose(); }); catena = []; }

  // ---------- Le immagini di lavoro: la scena in HDR (con i bordi lisci) e la catena del bagliore ----------
  function crea(L) {
    const tipo = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: tipo, stencilBuffer: true, depthBuffer: true, generateMipmaps: false };
    rt = L.bordi ? new THREE.WebGLMultisampleRenderTarget(dim.w, dim.h, o) : new THREE.WebGLRenderTarget(dim.w, dim.h, o);
    if (L.bordi) rt.samples = L.bordi;
    const o2 = Object.assign({}, o, { stencilBuffer: false, depthBuffer: false });
    let w = dim.w >> 1, h = dim.h >> 1;
    for (let i = 0; i < 5; i++) { catena.push({ giu: new THREE.WebGLRenderTarget(w, h, o2), su: i < 4 ? new THREE.WebGLRenderTarget(w, h, o2) : null, w: w, h: h }); w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); }
    if (!quad) preparaPassi();
  }
  function preparaPassi() {
    ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); scenaQ = new THREE.Scene();
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scenaQ.add(quad);
    const V = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const fa = function (un, frag) { return new THREE.ShaderMaterial({ uniforms: un, vertexShader: V, fragmentShader: 'varying vec2 u;\n' + frag, depthTest: false, depthWrite: false }); };
    // 1. solo le luci forti (soglia morbida), a metà dei pixel; la media "pesata" toglie i puntini che lampeggiano
    mat.soglia = fa({ t: { value: null }, px: { value: new THREE.Vector2() }, soglia: { value: 0.8 } },
      'uniform sampler2D t; uniform vec2 px; uniform float soglia;\n' +
      'vec4 k(vec2 o) { vec3 c = clamp(texture2D(t, u + o * px).rgb, 0.0, 6.0); float l = max(c.r, max(c.g, c.b)); float s = clamp(l - soglia + 0.25, 0.0, 0.5); s = s * s * 2.0; c *= max(s, l - soglia) / max(l, 1e-4); return vec4(c, 1.0) / (1.0 + l); }\n' +
      'void main() { vec4 s = k(vec2(-1.0)) + k(vec2(1.0, -1.0)) + k(vec2(-1.0, 1.0)) + k(vec2(1.0)); gl_FragColor = vec4(s.rgb / max(s.a, 1e-4), 1.0); }');
    // 2. sempre più piccola e sfocata
    mat.giu = fa({ t: { value: null }, px: { value: new THREE.Vector2() } },
      'uniform sampler2D t; uniform vec2 px; void main() { vec3 c = texture2D(t, u).rgb * 4.0; c += texture2D(t, u + px * vec2(-1.0, -1.0)).rgb + texture2D(t, u + px * vec2(1.0, -1.0)).rgb + texture2D(t, u + px * vec2(-1.0, 1.0)).rgb + texture2D(t, u + px * vec2(1.0, 1.0)).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }');
    // 3. e poi risalendo si sommano: un alone stretto e luminoso dentro uno largo e tenue
    mat.su = fa({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.9 } },
      'uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float k; void main() { vec3 c = vec3(0.0);\n' +
      'c += texture2D(t, u + px * vec2(-1.0, 0.0)).rgb * 2.0 + texture2D(t, u + px * vec2(1.0, 0.0)).rgb * 2.0 + texture2D(t, u + px * vec2(0.0, -1.0)).rgb * 2.0 + texture2D(t, u + px * vec2(0.0, 1.0)).rgb * 2.0;\n' +
      'c += texture2D(t, u + px * vec2(-1.0, -1.0)).rgb + texture2D(t, u + px * vec2(1.0, -1.0)).rgb + texture2D(t, u + px * vec2(-1.0, 1.0)).rgb + texture2D(t, u + px).rgb + texture2D(t, u).rgb * 4.0;\n' +
      'gl_FragColor = vec4(texture2D(b, u).rgb + c / 16.0 * k, 1.0); }');
    // 4. l'immagine finale: bagliore, curva da pellicola (le luci forti sfumano verso il bianco invece di "tagliarsi"),
    //    ombre viola e luci ambra, angoli più scuri, grana finissima (toglie le fasce di colore nel cielo)
    mat.fine = fa({ t: { value: null }, b: { value: null }, tempo: { value: 0 }, bagliore: { value: 1 }, vignetta: { value: 0.2 }, grana: { value: 0.02 }, aberra: { value: 0 },
      contrasto: { value: 1 }, satura: { value: 1 }, ombre: { value: new THREE.Color() }, luci: { value: new THREE.Color(1, 1, 1) }, espo: { value: 1 }, scia: { value: 0 }, oro: { value: 0 }, passa: { value: 0 }, asp: { value: 0.5 } },
      'uniform sampler2D t; uniform sampler2D b; uniform float tempo, bagliore, vignetta, grana, aberra, contrasto, satura, espo, scia, oro, passa, asp; uniform vec3 ombre, luci;\n' +
      'float caso(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\n' +
      'float nube(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(caso(i), caso(i + vec2(1.0, 0.0)), f.x), mix(caso(i + vec2(0.0, 1.0)), caso(i + 1.0), f.x), f.y); }\n' +
      'void main() { vec2 d = u - 0.5; float r2 = dot(d, d);\n' +
      '  vec3 c = texture2D(t, u).rgb;\n' +
      '  if (aberra > 0.0) { vec2 o = d * r2 * aberra; c.r = texture2D(t, u - o).r; c.b = texture2D(t, u + o).b; }\n' +
      // (fase 136) la scia della velocità: solo verso i bordi, al centro la strada resta nitida
      '  if (scia > 0.001) { vec2 k = d * smoothstep(0.07, 0.36, r2) * mix(0.25, 1.0, smoothstep(-0.25, 0.12, d.y)) * scia * (0.6 + 0.8 * caso(gl_FragCoord.xy + 7.0)); c = (c + min(texture2D(t, u - k).rgb, 3.0) + min(texture2D(t, u - k * 2.0).rgb, 3.0) + min(texture2D(t, u - k * 3.0).rgb, 3.0)) * 0.25; }\n' +
      '  c = max(c, 0.0) * espo + texture2D(b, u).rgb * bagliore;\n' +
      '  vec3 alto = 0.72 + 0.28 * (1.0 - exp(-(c - 0.72) / 0.28)); c = mix(c, alto, step(0.72, c));\n' +
      '  float l = dot(c, vec3(0.299, 0.587, 0.114));\n' +
      '  c = mix(vec3(l), c, satura);\n' +
      '  c += ombre * (1.0 - smoothstep(0.0, 0.45, l)); c *= mix(vec3(1.0), luci, smoothstep(0.25, 0.9, l));\n' +
      '  c = mix(c, c * c * (3.0 - 2.0 * c), contrasto);\n' +
      '  c *= 1.0 - vignetta * smoothstep(0.12, 0.5, r2);\n' +
      '  c += (caso(gl_FragCoord.xy + fract(tempo) * 61.7) - 0.5) * grana;\n' +
      '  if (oro > 0.001) { float lo = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(c, vec3(1.18, 0.92, 0.34) * lo * 1.1, oro * 0.42 * smoothstep(0.03, 0.4, lo)); }\n' +
      // (fase 136) IL PASSAGGIO tra una scena e l'altra: il nero brucia l'immagine dai bordi, con un orlo di brace d'ambra
      '  if (passa > 0.001) { vec2 q = vec2(u.x * asp, u.y); float n = 0.62 * nube(q * 7.0) + 0.27 * nube(q * 19.0 + 3.0) + 0.11 * nube(q * 47.0 + 8.0); float e = 0.42 * n + 0.58 * (1.0 - sqrt(r2) * 1.41), s = passa * 1.12 - 0.08, x = e - s;\n' +
      '    c *= smoothstep(0.0, 0.05, x); float vv = smoothstep(0.0, 0.12, passa) * (1.0 - smoothstep(0.86, 1.0, passa)); c += vv * (vec3(1.25, 0.62, 0.10) * exp(-abs(x - 0.012) * 95.0) + vec3(0.55, 0.16, 0.02) * exp(-abs(x) * 24.0) * (0.5 + 0.5 * n)); }\n' +
      '  gl_FragColor = vec4(c, 1.0); }');
  }
  function passo(m, dove) { quad.material = m; R.setRenderTarget(dove || null); R.render(scenaQ, ortho); }

  // le stelle e gli altri punti a grandezza fissa: con più pixel vanno ingranditi, se no spariscono
  function taraPunti(m) { m.size = m.userData.base * dim.h / 640; }
  function registraPunti(scena) {
    if (puntiVisti.has(scena)) return; puntiVisti.add(scena);
    scena.traverse(function (o) { if (o.isPoints && o.material.isPointsMaterial && !o.material.sizeAttenuation && !o.material.userData.base) { o.material.userData.base = o.material.size; punti.push(o.material); taraPunti(o.material); } });
  }

  let guasto = false;
  // (fase 136) la regia della corsa scrive qui; i passaggi: verso(1, s) brucia fino al nero, verso(0, s) riapre
  const regia = { scia: 0, aberra: 0, espo: 1, oro: 0 }, pas = { a: 0, b: 0, t: 0, d: 1, quando: 0 };
  function valorePassa() {
    const ora = performance.now() / 1000; if (pas.b > 0 && ora - pas.quando > pas.d + 1.5) { pas.a = pas.b = 0; }      // mai restare al nero per errore: il nero vero lo tiene la pagina
    let k = Math.max(0, Math.min(1, (ora - pas.t) / pas.d)); k = k * k * (3 - 2 * k); return pas.a + (pas.b - pas.a) * k;
  }
  PZ.passaggio = {
    attivo: function () { return !!rt && !guasto; },
    verso: function (b, sec, da) { const ora = performance.now() / 1000; pas.a = da === undefined ? valorePassa() : da; pas.b = b; pas.t = pas.quando = ora; pas.d = Math.max(0.01, sec); },
    valore: function (v) { pas.a = pas.b = v; pas.t = pas.quando = performance.now() / 1000; pas.d = 0.01; }
  };
  function disegna(scena, camera, nome) {
    registraPunti(scena);
    if (PZ.camG) { camera.getWorldPosition(PZ.camG.value); PZ.tempoM.value = performance.now() / 1000 % 1000; const pb = C.profili[nome]; if (pb && pb.bordo) PZ.bordoM.value.fromArray(pb.bordo); }   // per i materiali dei personaggi
    if (!rt || guasto) { R.setRenderTarget(null); R.render(scena, camera); misura(); return; }
    const P = C.profili[nome] || C.profili.strada, U = mat.fine.uniforms;
    try {
      const ac = R.autoClear; R.autoClear = true;
      R.setRenderTarget(rt); R.render(scena, camera);
      // (fase 131) dalla seconda volta si ricopia solo il colore: profondità e maschera non servono più, e sui telefoni pesano
      if (rt.isWebGLMultisampleRenderTarget) rt.depthBuffer = rt.stencilBuffer = false;
      R.autoClear = false;
      mat.soglia.uniforms.t.value = rt.texture; mat.soglia.uniforms.px.value.set(1 / dim.w, 1 / dim.h); mat.soglia.uniforms.soglia.value = P.soglia; passo(mat.soglia, catena[0].giu);
      for (let i = 1; i < 5; i++) { const s = catena[i - 1]; mat.giu.uniforms.t.value = s.giu.texture; mat.giu.uniforms.px.value.set(1 / s.w, 1 / s.h); passo(mat.giu, catena[i].giu); }
      let sotto = catena[4].giu;
      for (let i = 3; i >= 0; i--) { const s = catena[i], g = catena[i + 1]; mat.su.uniforms.t.value = sotto.texture; mat.su.uniforms.b.value = s.giu.texture; mat.su.uniforms.px.value.set(1 / g.w, 1 / g.h); passo(mat.su, s.su); sotto = s.su; }
      tempo = (tempo + 0.0137) % 1;
      U.t.value = rt.texture; U.b.value = sotto.texture; U.tempo.value = tempo; U.bagliore.value = P.bagliore; U.vignetta.value = P.vignetta; U.grana.value = P.grana; U.aberra.value = P.aberra || 0;
      U.contrasto.value = P.contrasto; U.satura.value = P.satura; U.ombre.value.fromArray(P.ombre); U.luci.value.fromArray(P.luci); U.espo.value = P.espo || 1;
      const rg = nome === 'strada' ? regia : null; U.scia.value = rg ? rg.scia : 0; U.oro.value = rg ? rg.oro : 0; if (rg) { U.aberra.value += rg.aberra; U.espo.value *= rg.espo; }
      U.passa.value = pas.b > 0 || pas.a > 0 ? valorePassa() : 0; U.asp.value = dim.w / dim.h;
      passo(mat.fine, null);
      R.autoClear = ac;
    } catch (e) { console.warn('[grafica]', e); guasto = true; R.autoClear = true; R.setRenderTarget(null); R.render(scena, camera); }
    misura();
  }

  // ---------- Qualità automatica ----------
  // (fase 131) Si guardano due cose su 90 fotogrammi: quanto dura quello tipico e quanti saltano. In risparmio energetico
  // l'iPhone si ferma a 30 al secondo (33 ms) qualunque cosa si faccia: lì conta solo se i fotogrammi saltano. Se scendere
  // di livello non serve si torna su, ma si riprova più avanti (prima ci si arrendeva per sempre alla prima prova).
  const Q = { ultimo: 0, dt: [], lente: 0, prima: 0, prova: false, attesa: 0, fallite: 0 };
  function misura() {
    if (fissato || Q.fallite > 1 || document.hidden) return;
    const ora = performance.now(), d = ora - Q.ultimo; Q.ultimo = ora;
    if (d > 250 || d < 2) return;                          // pausa, cambio scena, due disegni nello stesso fotogramma
    Q.dt.push(d); if (Q.dt.length < 90) return;
    const v = Q.dt.sort(function (a, b) { return a - b; }), med = v[45]; Q.dt = [];
    let salti = 0; v.forEach(function (x) { if (x > Math.max(25, med * 1.45)) salti++; }); salti /= 90;
    const fermo30 = med > 31 && med < 35.5 && v[70] < 36.5;  // 30 al secondo regolari: è il limite del telefono
    const voto = (fermo30 ? 16.7 : med) * (1 + 3 * salti);   // più è alto, peggio scorre
    if (Q.prova) {                                          // appena scesi: è servito?
      if (Q.prova === 1) { Q.prova = 2; return; }           // il primo giro conta anche lo scatto del cambio
      Q.prova = false;
      if (voto > Q.prima * 0.92) { Q.fallite++; Q.attesa = ora + 45000; imposta(Q.da); }
      else try { localStorage.setItem('ambra.grafica2', livello); } catch (e) {}
      return;
    }
    if (ora < Q.attesa) return;
    Q.lente = voto > C.lento ? Q.lente + 1 : 0;
    const i = ORDINE.indexOf(livello);
    if (Q.lente >= 2 && i > 0) { Q.lente = 0; Q.prima = voto; Q.da = livello; Q.prova = 1; imposta(ORDINE[i - 1]); }
  }

  return { regia: regia, avvia: avvia, conosci: conosci, imposta: imposta, disegna: disegna, dim: dim, suCambio: function (f) { ascolta.push(f); if (R) f(livello, C.livelli[livello]); },
    livello: function () { return livello; }, telefono: function () { return telefono; }, gl2: function () { return gl2; }, hdr: function () { return hdr; }, get renderer() { return R; } };
})();
