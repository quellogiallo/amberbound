// (fase 130) LA LUCE DELLA STRADA. I materiali della città restano gli stessi, ma ricevono luce vera:
//   - i LAMPIONI illuminano asfalto, muri, auto e ragazzo mentre ci passi sotto (prima erano macchie disegnate a terra);
//   - i FARI delle quattro auto più vicine illuminano la strada davanti a loro;
//   - l'ASFALTO È BAGNATO: riflette la strada capovolta (un secondo disegno, più piccolo), nitida nelle pozzanghere e
//     strisciata dove è solo umido;
//   - carrozzerie e vetri riflettono cielo, lampioni e finestre che scorrono;
//   - angoli e basi dei palazzi più scuri (dove la luce arriva meno), nebbia bassa, bordo di luce della luna sulle figure;
//   - fasci di luce nella foschia sotto i lampioni e davanti alle auto, granelli di polvere ambrata nell'aria.
// I lampioni sono in posizioni regolari (uno ogni 24 m per lato, vedi citta.js), quindi per la scheda video "tutti" i
// lampioni costano come due. Non tocca il gioco: niente posizioni, collisioni o tempi.
PZ.creaLuceStrada = function (o) {
  const scena = o.scena, citta = o.citta, traffico = o.traffico, MAT = citta.materiali, CL = PZ.CONFIG.grafica.strada;
  const G = PZ.grafica, attiva = G.gl2();
  if (!attiva) return { prima: function () {}, dopo: function () {}, veste: function () {} };
  const XT = citta.BORDO + 0.75, V4 = THREE.Vector4, V3 = THREE.Vector3;
  const U = {
    uCamG: PZ.camG, uLampZ: { value: 0 }, uLampI: { value: 1 }, uLampCol: { value: new THREE.Color(CL.lampione) },
    uFari: { value: [new V4(), new V4(), new V4(), new V4()] }, uFaroCol: { value: new THREE.Color(CL.faro) },
    uLunaDir: { value: new V3(4, 15.5, -118).normalize() }, uLunaCol: { value: new THREE.Color(CL.luna) },
    uRifl: { value: null }, uRiflM: { value: new THREE.Matrix4() }, uRiflOn: { value: 0 }, uRumore: { value: rumore() }, uTempoL: { value: 0 }, uBuioL: { value: 0 },
    uOnde: { value: [new V4(0, 0, 0, 0), new V4(0, 0, 0, 0), new V4(0, 0, 0, 0)] }, uBotto: { value: new V4(0, 0, 200, 0) }, uGuasto: { value: new V4() }, uOro: { value: 0 }, uReaz: { value: 1 },   // (fase 136) li muove src/strada/regia.js
    uOggetti: { value: PZ.textureVetrine ? PZ.textureVetrine(G.telefono() ? 1 : 2) : null }, uVetrI: { value: MAT.negozi.emissive }
  };

  // un'immagine di rumore morbido che si ripete senza giunte: R = macchie larghe (pozzanghere), G e B = increspature
  function rumore() {
    const N = 256, r = PZ.ps1.casuale(4242), dati = new Uint8Array(N * N * 4), can = [];
    for (let c = 0; c < 3; c++) {
      const f = new Float32Array(N * N); let amp = 1, tot = 0;
      for (let p = c === 0 ? 4 : 16, k = 0; k < 4; k++, p *= 2) {
        const g = new Float32Array(p * p); for (let i = 0; i < p * p; i++) g[i] = r();
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const fx = x / N * p, fy = y / N * p, x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = (x0 + 1) % p, y1 = (y0 + 1) % p;
          let a = fx - x0, b = fy - y0; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
          f[y * N + x] += amp * ((g[y0 * p + x0] * (1 - a) + g[y0 * p + x1] * a) * (1 - b) + (g[y1 * p + x0] * (1 - a) + g[y1 * p + x1] * a) * b);
        }
        tot += amp; amp *= 0.5;
      }
      for (let i = 0; i < f.length; i++) f[i] /= tot; can.push(f);
    }
    for (let i = 0; i < N * N; i++) { for (let c = 0; c < 3; c++) dati[i * 4 + c] = Math.max(0, Math.min(255, ((can[c][i] - 0.5) * 1.7 + 0.5) * 255)); dati[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(dati, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  }

  const F = function (n) { return n.toFixed(3); }, NR = G.telefono() ? 4 : 6;     // quante letture sfumano il riflesso
  const TESTA = [
    'uniform vec3 uCamG, uLampCol, uFaroCol, uLunaDir, uLunaCol; uniform float uLampZ, uLampI, uRiflOn, uTempoL, uBuioL; uniform vec4 uFari[4];',
    'uniform sampler2D uRifl, uRumore; uniform mat4 uRiflM; varying vec3 vWG; varying vec3 vLG; varying vec2 vUG; uniform sampler2D uOggetti; uniform vec3 uVetrI;',
    'uniform vec4 uOnde[3], uBotto, uGuasto; uniform float uOro;',
    'float dzLamp(float z, float s) { return mod(z - uLampZ - (s < 0.0 ? -6.0 : -18.0) + 12.0, 24.0) - 12.0; }',
    // luce dei lampioni e dei fari nel punto p con la faccia rivolta verso n
    'vec3 luceG(vec3 p, vec3 n) { vec3 c = vec3(0.0);',
    '  for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec3 L = vec3(s * ' + F(XT) + ' - p.x, 6.5 - p.y, -dzLamp(p.z, s)); float d2 = dot(L, L); L *= inversesqrt(d2);',
    '    c += uLampCol * uLampI * (1.0 - uGuasto.z * step(0.0, s * uGuasto.x) * step(abs(p.z - dzLamp(p.z, s) - uGuasto.y), 3.0)) * (0.25 + 0.75 * max(dot(n, L), 0.0)) * smoothstep(0.30, 0.92, L.y) / (0.35 + d2 * 0.028); }',
    '  for (int i = 0; i < 4; i++) { vec4 f = uFari[i]; if (f.w <= 0.0) continue; vec3 v = p - vec3(f.x, 0.62, f.z); float d = length(v); v /= max(d, 0.01);',
    '    float cono = smoothstep(0.86, 0.985, v.z) * smoothstep(0.0, 1.2, p.z - f.z); float bas = smoothstep(0.16, -0.02, v.y);',
    '    c += uFaroCol * f.w * cono * bas * (0.35 + 0.65 * max(dot(n, -v), 0.0)) / (0.6 + d * d * 0.045); }',
    '  return c; }',
    // cosa si vede guardando dal punto p nella direzione r: cielo, luna, lampioni, finestre accese che scorrono
    'vec3 ambienteG(vec3 p, vec3 r, vec3 neb) { vec3 c = mix(neb * 1.25, neb * 0.22, smoothstep(0.0, 0.5, abs(r.y)));',
    '  c += uLunaCol * 0.4 * pow(clamp(dot(r, uLunaDir), 0.0, 1.0), 140.0);',
    '  if (r.y > 0.04) { float k = (6.6 - p.y) / r.y; vec3 q = p + r * k; for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec2 d = vec2(q.x - s * ' + F(XT) + ', dzLamp(q.z, s) * 0.5); c += uLampCol * uLampI * 2.2 * exp(-dot(d, d) * 1.6); } }',
    '  if (abs(r.x) > 0.12) { float k = (' + F(citta.MURO) + ' - p.x * sign(r.x)) / abs(r.x); vec3 q = p + r * k; vec2 g = vec2((q.z - uLampZ) / 2.6, (q.y - 0.9) / 3.1), f = abs(fract(g) - 0.5), id = floor(g);',
    '    float acc = step(0.62, fract(sin(dot(id, vec2(12.99, 78.23)) + sign(r.x) * 3.0) * 4375.5)); if (q.y > 0.3 && q.y < 14.0 && k < 60.0) c += vec3(1.0, 0.72, 0.34) * 0.55 * acc * smoothstep(0.3, 0.22, f.x) * smoothstep(0.38, 0.3, f.y) * (1.0 - uBuioL); }',
    '  return c; }', ''
  ].join('\n');

  // (fase 132) il vento tra le foglie (solo i pezzi di tipo 4)
  const VENTO = 'if (uv.x > 3.5 && uv.x < 4.5) { float fo = uTempoL * 1.25 + position.x * 0.8 + position.z * 0.6; float su = clamp((position.y - 2.6) * 0.5, 0.25, 1.4); transformed += su * vec3(0.05 * sin(fo) + 0.022 * sin(fo * 3.1 + position.y * 4.0), 0.018 * sin(fo * 2.3 + position.x * 5.0), 0.04 * cos(fo * 0.8) + 0.02 * sin(fo * 2.7 + position.z * 4.0)); }\n';
  // (fase 132) DENTRO LA VETRINA. Il raggio dello sguardo entra dal vetro e incontra gli oggetti (vicini al vetro) oppure
  // una parete della stanza: mentre passi, oggetti e stanza scorrono in modo diverso. Costa come una texture normale.
  // Il colore del vertice porta il numero della scena (vetrine.js) e un numero a caso.
  const VETRINA = [
    'float latoG = sign(vWG.x); vec2 dV = vec2(1.79, 2.65), pV = vUG * dV; vec3 vv = -vG; vec3 dd = vec3(vv.z * latoG, vv.y, max(vv.x * latoG, 0.06)); vec2 aV = dd.xy / dd.z;',
    'float tx = (aV.x > 0.0 ? dV.x - pV.x : -pV.x) / (abs(aV.x) < 1e-3 ? 1e-3 : aV.x), ty = (aV.y > 0.0 ? dV.y - pV.y : -pV.y) / (abs(aV.y) < 1e-3 ? 1e-3 : aV.y);',
    'float tV = min(1.15, min(abs(tx), abs(ty))); vec2 qV = pV + aV * tV; float fondo = tV / 1.15;',
    'float scG = floor(vColor.r * 16.0), caG = vColor.g; vec3 paret = scG == 1.0 || scG == 5.0 ? vec3(0.10, 0.06, 0.09) : scG >= 12.0 ? vec3(0.56, 0.24, 0.12) : scG == 4.0 ? vec3(0.52, 0.40, 0.26) : scG == 8.0 || scG == 10.0 ? vec3(0.50, 0.56, 0.50) : mix(vec3(0.50, 0.30, 0.14), vec3(0.42, 0.33, 0.20), caG);',
    'vec3 stanza = paret; if (abs(ty) < min(1.15, abs(tx))) stanza = aV.y > 0.0 ? paret * 0.6 : vec3(0.20, 0.11, 0.05); else if (abs(tx) < 1.15) stanza *= 0.7; else stanza *= 0.86 + 0.14 * step(0.5, fract(qV.x * 2.2));',
    'vec2 lam = vec2(dV.x * 0.5, dV.y + 0.1) - qV; stanza *= 0.22 + 1.25 / (1.0 + 1.1 * dot(lam, lam)) * (1.0 - 0.35 * fondo);',
    'vec2 uvO = (pV + clamp(aV, -1.7, 1.7) * 0.17) / dV; vec4 og = vec4(0.0); if (uvO.x > 0.0 && uvO.x < 1.0 && uvO.y > 0.0 && uvO.y < 1.0) { vec2 ce = vec2(mod(scG, 4.0), floor(scG / 4.0)); og = texture2D(uOggetti, vec2((ce.x + clamp(uvO.x, 0.01, 0.99)) / 4.0, 1.0 - (ce.y + 1.0 - clamp(uvO.y, 0.01, 0.99)) / 4.0)); }',
    // l'ombra degli oggetti sul fondo, poi gli oggetti illuminati dall'alto
    'vec3 oV = og.rgb * (0.55 + 0.6 * smoothstep(0.0, 1.0, uvO.y)); vec3 dentro = mix(stanza, oV, og.a) * 1.15;',
    'float bo = min(min(vUG.x, 1.0 - vUG.x) * dV.x, min(vUG.y, 1.0 - vUG.y) * dV.y); float telaio = smoothstep(0.045, 0.06, bo);',
    'vec3 rV = ambienteG(vWG, reflect(vv, vec3(-latoG, 0.0, 0.0)), fogColor); float frV = 0.05 + 0.55 * pow(1.0 - clamp(abs(vv.x), 0.0, 1.0), 4.0);',
    'gl_FragColor.rgb = mix(vec3(0.02, 0.016, 0.014) + 0.05 * luceG(vWG, nG), dentro * uVetrI * 1.2 + rV * frV * 0.5, telaio);'
  ].join('\n');

  // tipo: 'terra' (asfalto), 'segni' (linee), 'lastre' (marciapiede), 'citta' (tutto il costruito e le auto), 'facciata',
  //       'ostacolo' (transenne: vernice catarifrangente), 'luce' (lampade e insegne: più forti, così fanno bagliore), 'figura' (ragazzo, bici, ragazze, demone, ostacoli)
  function corpo(tipo, forza) {
    if (tipo === 'luce') return 'gl_FragColor.rgb *= ' + F(forza || 1.6) + ';\n#include <fog_fragment>\n';
    const S = [];
    S.push('vec3 nG = cross(dFdx(vWG), dFdy(vWG)); float lnG = dot(nG, nG); nG = lnG > 1e-24 ? nG * inversesqrt(lnG) : vec3(0.0, 1.0, 0.0); vec3 vG = normalize(uCamG - vWG); if (dot(nG, vG) < 0.0) nG = -nG; float dG = distance(uCamG, vWG);');
    if (tipo === 'terra' || tipo === 'segni' || tipo === 'lastre') {
      const um = tipo === 'terra' ? 1 : tipo === 'segni' ? 0.55 : 0.5;
      S.push('nG = vec3(0.0, 1.0, 0.0); vec4 r1 = texture2D(uRumore, vLG.xz / 12.0), r2 = texture2D(uRumore, vLG.xz / 2.0);');
      S.push('float bordo = smoothstep(' + F(citta.SOSTA - 1.7) + ', ' + F(citta.SOSTA) + ', abs(vWG.x));');
      S.push('float pozza = smoothstep(0.56, 0.68, r1.r + 0.16 * (r2.r - 0.5)' + (tipo === 'lastre' ? ' - 0.12' : ' + 0.1 * bordo') + ');');
      S.push('gl_FragColor.rgb *= 1.0 - ' + F(tipo === 'lastre' ? 0.35 : 0.55) + ' * bordo * ' + (tipo === 'lastre' ? '0.0' : '1.0') + ';');
      if (tipo === 'lastre') S.push('gl_FragColor.rgb *= 1.0 - 0.6 * smoothstep(' + F(citta.MURO - 1.1) + ', ' + F(citta.MURO) + ', abs(vWG.x));');
      S.push('gl_FragColor.rgb *= mix(' + F(1 - 0.22 * um) + ', ' + F(1 - 0.6 * um) + ', pozza);');
      S.push('gl_FragColor.rgb += diffuseColor.rgb * ' + (tipo === 'segni' ? '0.42' : '1.0') + ' * luceG(vWG, nG) * mix(1.0, 0.45, pozza);');
      S.push('float asc = 1.0 - max(vG.y, 0.0); asc = clamp(asc, 0.0, 1.0); float fre = 0.08 + 0.92 * asc * asc * asc; vec3 spG;');
      S.push('if (uRiflOn > 0.5) { vec4 q = uRiflM * vec4(vWG, 1.0); vec2 uvR = q.xy / q.w; float asciutto = 1.0 - pozza; vec2 inc = (r2.gb - 0.5) * mix(0.012, 0.05, asciutto) * min(1.0, 9.0 / dG);');
      if (tipo === 'terra') S.push('  if (dG < 14.0) for (int i = 0; i < 3; i++) { vec4 on = uOnde[i]; if (on.w <= 0.0) continue; vec2 dO = vWG.xz - on.xy; float lO = length(dO), xO = lO - on.z, gO = on.w * exp(-xO * xO * 22.0) * sin(xO * 30.0); inc += dO / max(lO, 0.05) * gO * 0.035 * (0.35 + 0.65 * pozza); gl_FragColor.rgb += uLampCol * max(gO, 0.0) * 0.07 * (0.3 + 0.7 * pozza); }');
      S.push('  spG = vec3(0.0); float str = mix(0.006, 0.075, asciutto) * min(1.0, 11.0 / dG), lod = mix(0.4, 3.0, asciutto); for (int i = 0; i < ' + NR + '; i++) { float k = (float(i) - ' + F(NR / 4) + ') / ' + F(NR * 0.75) + '; spG += texture2DLodEXT(uRifl, clamp(uvR + inc + vec2(0.0, k * str), 0.002, 0.998), lod).rgb; } spG /= ' + F(NR) + '; }');
      S.push('else spG = ambienteG(vWG, reflect(-vG, normalize(vec3((r2.g - 0.5) * 0.12, 1.0, (r2.b - 0.5) * 0.12))), fogColor);');
      S.push('gl_FragColor.rgb += spG * fre * mix(' + F(0.8 * um) + ', ' + F(1.15 * Math.min(1, um + 0.2)) + ', pozza);');
    } else {
      if (tipo === 'facciata') S.push('gl_FragColor.rgb *= mix(0.5, 1.0, smoothstep(0.0, 1.5, vWG.y)) * mix(1.0, 0.72, smoothstep(5.0, 17.0, vWG.y));');
      if (tipo === 'citta') S.push('float inStr = step(abs(vWG.x), ' + F(citta.SOSTA) + '); gl_FragColor.rgb *= mix(mix(0.55, 1.0, smoothstep(0.1, 1.2, vWG.y)), mix(0.45, 1.0, smoothstep(0.12, 0.6, vWG.y)), inStr);');
      S.push('gl_FragColor.rgb += diffuseColor.rgb * luceG(vWG, nG);');
      if (tipo === 'vetrina') S.push(VETRINA);
      // di che cosa è fatto il pezzo (C.tipo in unisci.js): 2 vernice lucida, 3 vetro, 4 foglie, 5 fanale acceso
      if (tipo === 'citta') S.push('float cG = floor(vUG.x + 0.5), verG = cG == 2.0 ? 1.0 : 0.0, vetG = cG == 3.0 ? 1.0 : 0.0; if (cG == 4.0) { gl_FragColor.rgb += diffuseColor.rgb * (0.7 * luceG(vWG, -nG) + uLunaCol * 0.12 * (1.0 - uBuioL)); gl_FragColor.rgb *= 0.72 + 0.5 * smoothstep(-0.6, 0.9, nG.y); } if (cG == 5.0) gl_FragColor.rgb += diffuseColor.rgb * 1.25;');
      if (tipo === 'citta') S.push('float nvG = clamp(dot(nG, vG), 0.0, 1.0), fr2 = mix(mix(0.015, 0.11, verG), 0.26, vetG) + mix(0.12, 0.8, max(verG, vetG)) * pow(1.0 - nvG, 4.0); if (inStr > 0.5 && vWG.y > 0.24 && cG < 4.0) gl_FragColor.rgb += ambienteG(vWG, reflect(-vG, nG), fogColor) * fr2;');
      if (tipo === 'ostacolo') S.push('gl_FragColor.rgb += diffuseColor.rgb * (0.38 + 0.5 * smoothstep(8.0, 30.0, dG)) * (1.0 - 0.35 * uBuioL);');
      // (fase 133) la bici riflette lampioni, luna e vetrine; la pelle del demone è bagnata e increspata
      if (tipo === 'lucido') S.push('gl_FragColor.rgb *= 0.76; gl_FragColor.rgb += ambienteG(vWG, reflect(-vG, nG), fogColor) * (0.14 + 0.7 * pow(1.0 - clamp(dot(nG, vG), 0.0, 1.0), 4.0)) + diffuseColor.rgb * uLampCol * uLampI * 0.12;');
      if (tipo === 'demone') S.push('vec3 nD = normalize(nG + 0.12 * increspa(vLG * 0.8)); float bD = 1.0 - clamp(dot(nD, vG), 0.0, 1.0); gl_FragColor.rgb += ambienteG(vWG, reflect(-vG, nD), fogColor * 0.6) * (0.24 + 0.7 * pow(bD, 3.0)) + uLunaCol * vec3(1.0, 0.8, 0.9) * pow(bD, 5.0) * 0.22;');
      if (tipo === 'figura') S.push('float bo = pow(clamp(1.0 - dot(nG, vG), 0.0, 1.0), 3.6); gl_FragColor.rgb += uLunaCol * vec3(1.0, 0.8, 1.05) * bo * (0.2 + 0.75 * max(dot(nG, normalize(vec3(uLunaDir.x, 0.35, uLunaDir.z))), 0.0)) + diffuseColor.rgb * uLampCol * uLampI * bo * 0.25;');
    }
    // (fase 136) l'onda di luce dello SWAG e della Furia, e l'oro che lascia dietro di sé
    if (tipo === 'terra' || tipo === 'segni' || tipo === 'lastre' || tipo === 'citta' || tipo === 'facciata') S.push('if (uBotto.w > 0.0 || uOro > 0.0) { float dB = distance(vWG.xz, uBotto.xy), lB = 0.7 + uBotto.z * 0.07, xB = (dB - uBotto.z) / lB; gl_FragColor.rgb += vec3(1.0, 0.60, 0.10) * (uBotto.w * exp(-xB * xB) * (0.16 + ' + (tipo === 'segni' ? '0.5' : '1.3') + ' * diffuseColor.rgb) + uOro * ' + (tipo === 'segni' ? '0.06' : tipo === 'lastre' ? '0.26' : '0.38') + ' * diffuseColor.rgb * (1.0 - smoothstep(-1.0, 0.5, xB))); }');
    S.push('#include <fog_fragment>');
    // nebbia bassa che striscia, solo lontano (vicino gli ostacoli restano netti), calda verso la luna
    S.push('#ifdef USE_FOG\n float bassa = exp(-max(vWG.y, 0.0) * 0.75) * smoothstep(16.0, 62.0, dG) * (0.55 + 0.45 * texture2D(uRumore, vec2(vWG.x * 0.02 + uTempoL * 0.006, (vWG.z - uLampZ) / 48.0)).r); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * 1.5 + uLunaCol * 0.05 * (1.0 - uBuioL), 0.5 * bassa);\n#endif');
    // un solo pixel "non numero" nel riflesso diventerebbe una macchia nera sull'asfalto: qui si ferma
    S.push('if (!(dot(gl_FragColor.rgb, vec3(1.0)) < 1000.0)) gl_FragColor.rgb = fogColor; gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 12.0);');
    return S.join('\n') + '\n';
  }
  const fatti = new WeakSet();
  function vesti(m, tipo, forza) {
    if (!m || fatti.has(m) || m.isShaderMaterial || m.isRawShaderMaterial || m.isSpriteMaterial || m.isPointsMaterial) return;
    fatti.add(m);
    const prima = m.onBeforeCompile, chiave = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    if (tipo !== 'luce') m.extensions = Object.assign({}, m.extensions, { derivatives: true, shaderTextureLOD: true });
    m.onBeforeCompile = function (sh, r) {
      if (prima) prima.call(this, sh, r);
      if (tipo !== 'luce') {
        Object.keys(U).forEach(function (k) { sh.uniforms[k] = U[k]; });
        sh.vertexShader = 'varying vec3 vWG; varying vec3 vLG; varying vec2 vUG;\n' + (tipo === 'citta' ? 'uniform float uTempoL;\n' : '') + sh.vertexShader.replace('#include <project_vertex>',
          (tipo === 'citta' ? VENTO : '') + '#include <project_vertex>\nvUG = uv; vec4 pG = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n pG = instanceMatrix * pG;\n#endif\nvLG = pG.xyz; vWG = (modelMatrix * pG).xyz;');
        // luce.js usa fogColor anche dove il materiale non ha nebbia
        sh.fragmentShader = TESTA + '#ifndef USE_FOG\n const vec3 fogColorN = vec3(0.1);\n#define fogColor fogColorN\n#endif\n' + sh.fragmentShader;
        // la dichiarazione di fogColor sta in fog_pars_fragment, prima di main: il codice qui sotto la vede
      }
      sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', corpo(tipo, forza));
    };
    m.customProgramCacheKey = function () { return chiave + '|luce-' + tipo + (forza || ''); };
    m.needsUpdate = true;
  }
  function vesteScena() {
    vesti(MAT.asfalto, 'terra'); vesti(MAT.segni, 'segni'); vesti(MAT.marciapiede, 'lastre'); vesti(MAT.colori, 'citta'); vesti(MAT.facciate, 'facciata'); vesti(MAT.negozi, 'facciata'); if (MAT.vetrine) vesti(MAT.vetrine, 'vetrina');
    vesti(MAT.luci, 'luce', 1.9); vesti(MAT.insegne, 'luce', 1.15);
    citta.cielo.luna.luna.material.color.setRGB(1.28, 1.02, 0.82);      // la luna: ambra piena, abbastanza forte da fare alone
    traffico.auto.forEach(function (a) { a.gruppo.traverse(function (q) { if (q.isMesh && q.material.isMeshBasicMaterial && q.material.vertexColors) vesti(q.material, 'luce', 2.6); }); });
    scena.traverse(function (q) { if (q.isMesh) [].concat(q.material).forEach(function (m) { if (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial) vesti(m, m.userData.ostacolo ? 'ostacolo' : { vernice: 'lucido', metallo: 'lucido', demone: 'demone' }[m.userData.materia] || 'figura'); }); });
  }

  // ---------- I fasci nella foschia: sotto ogni lampione e davanti alle auto (due soli disegni) ----------
  function fascio(geo, frag, n) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position); g.setAttribute('uv', geo.attributes.uv);
    const p = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); p.setUsage(THREE.DynamicDrawUsage); g.setAttribute('dove', p); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { col: { value: new THREE.Color() }, uCamG: U.uCamG, uRumore: U.uRumore, uTempoL: U.uTempoL },
      vertexShader: 'attribute vec4 dove; uniform vec3 uCamG; varying float k, h, fa; varying vec3 w; void main() { w = position + dove.xyz; k = dove.w; h = uv.y; vec3 v = normalize(uCamG - w); vec3 n = normalize(' + (frag === 'lamp' ? 'vec3(position.x, 0.6, position.z)' : 'vec3(position.x, position.y, 0.0)') + '); fa = abs(dot(n, v)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
      fragmentShader: 'uniform vec3 col, uCamG; uniform sampler2D uRumore; uniform float uTempoL; varying float k, h, fa; varying vec3 w; void main() { float d = distance(w, uCamG); float f = pow(clamp(fa, 0.0, 1.0), 2.2) * h * h * smoothstep(2.0, 7.0, d) * (1.0 - smoothstep(55.0, 85.0, d)); f *= 0.7 + 0.6 * texture2D(uRumore, vec2(w.x * 0.08 + uTempoL * 0.02, w.y * 0.09 + w.z * 0.03)).r; gl_FragColor = vec4(col * k * f, 1.0); }' }));
    m.frustumCulled = false; m.renderOrder = 5; m.userData.senzaOmbra = true; scena.add(m); return m;
  }
  const geoL = new THREE.CylinderGeometry(0.22, 3.1, 6.5, 20, 1, true); geoL.translate(0, 3.3, 0);
  const fLamp = fascio(geoL, 'lamp', 16); fLamp.material.uniforms.col.value.set(CL.lampione).multiplyScalar(CL.fasci);
  const geoA = new THREE.CylinderGeometry(1.5, 0.5, 8, 16, 1, true); geoA.rotateX(Math.PI / 2); geoA.translate(0, 0.65, 4);
  { const uv = geoA.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); }
  const fAuto = fascio(geoA, 'auto', 8); fAuto.material.uniforms.col.value.set(CL.faro).multiplyScalar(CL.fasci * 0.6);

  // ---------- Polvere ambrata sospesa: pochi granelli lenti, si accendono passando vicino ai lampioni ----------
  const NG = 110, pg = new Float32Array(NG * 3), rg = PZ.ps1.casuale(808);
  for (let i = 0; i < NG; i++) { pg[i * 3] = (rg() - 0.5) * 15; pg[i * 3 + 1] = 0.4 + rg() * 6; pg[i * 3 + 2] = rg() * 48; }
  const gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(pg, 3));
  const polvere = new THREE.Points(gP, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uLampZ: U.uLampZ, uTempoL: U.uTempoL, alt: { value: 640 }, col: { value: new THREE.Color(CL.lampione) }, corsa: { value: 0 }, uLampI: U.uLampI },
    vertexShader: 'uniform float uLampZ, uTempoL, alt, corsa, uLampI; varying float a; void main() { vec3 p = position; p.z = mod(p.z + corsa, 48.0) - 44.0; p.x += 0.5 * sin(uTempoL * 0.5 + position.z); p.y += 0.3 * sin(uTempoL * 0.4 + position.x * 3.0); vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; float d = -v.z; float s = p.x < 0.0 ? -6.0 : -18.0; float dz = mod(p.z - uLampZ - s + 12.0, 24.0) - 12.0; a = (0.12 + 0.9 * exp(-dz * dz * 0.09)) * uLampI * smoothstep(1.5, 5.0, d) * (1.0 - smoothstep(28.0, 42.0, d)); gl_PointSize = clamp(alt * 0.022 / max(d, 0.5), 1.0, 9.0); }',
    fragmentShader: 'uniform vec3 col; varying float a; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(col * a * max(0.0, 1.0 - r * r), 1.0); }' }));
  polvere.frustumCulled = false; polvere.renderOrder = 6; scena.add(polvere);

  // ---------- La strada capovolta: ciò che l'asfalto riflette ----------
  let rtR = null, scalaR = 0;
  const camR = new THREE.PerspectiveCamera(), piano = new THREE.Plane(), pc = new V4(), qv = new V4();
  function preparaRiflesso(L) {
    pronto = false; if (rtR) { rtR.dispose(); rtR = null; } scalaR = L.riflessi; U.uRifl.value = null; if (!scalaR) return;
    rtR = new THREE.WebGLRenderTarget(Math.round(G.dim.w * scalaR), Math.round(G.dim.h * scalaR), { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, stencilBuffer: false, type: G.hdr() ? THREE.HalfFloatType : THREE.UnsignedByteType });
    U.uRifl.value = rtR.texture;
  }
  const nascosti = [MAT.asfalto, MAT.segni, MAT.marciapiede];
  function riflesso(renderer, camera) {
    // la telecamera "sotto terra", specchiata rispetto all'asfalto; tutto ciò che è a filo terra viene tagliato via
    camera.updateMatrixWorld();
    const e = camera.matrixWorld.elements;
    camR.fov = camera.fov; camR.aspect = camera.aspect; camR.near = camera.near; camR.far = 80; camR.updateProjectionMatrix();
    const pos = new V3(e[12], -e[13], e[14]), av = new V3(-e[8], e[9], -e[10]), su = new V3(e[4], -e[5], e[6]);
    camR.position.copy(pos); camR.up.copy(su).negate(); camR.lookAt(pos.clone().add(av)); camR.updateMatrixWorld(); camR.matrixWorldInverse.copy(camR.matrixWorld).invert();
    // su.negate(): l'immagine resta dritta per la telecamera; la matrice qui sotto la rimette al suo posto
    U.uRiflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse);
    piano.set(new V3(0, 1, 0), -0.03).applyMatrix4(camR.matrixWorldInverse);
    pc.set(piano.normal.x, piano.normal.y, piano.normal.z, piano.constant);
    const p = camR.projectionMatrix.elements;
    qv.set((Math.sign(pc.x) + p[8]) / p[0], (Math.sign(pc.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    pc.multiplyScalar(2 / pc.dot(qv)); p[2] = pc.x; p[6] = pc.y; p[10] = pc.z + 1; p[14] = pc.w;
    camR.projectionMatrixInverse.copy(camR.projectionMatrix).invert();
    nascosti.forEach(function (m) { m.visible = false; }); const om = []; scena.children.forEach(function (o) { if (o.visible && o.userData.senzaOmbra) { om.push(o); o.visible = false; } });   /* le ombre sono a terra: nel riflesso non si vedono */ const v1 = polvere.visible, v2 = fLamp.visible, v3 = fAuto.visible; polvere.visible = fLamp.visible = fAuto.visible = false;
    citta.minuti(false);
    renderer.setRenderTarget(rtR); renderer.render(scena, camR); renderer.setRenderTarget(null);
    citta.minuti(true);
    nascosti.forEach(function (m) { m.visible = true; }); om.forEach(function (o) { o.visible = true; }); polvere.visible = v1; fLamp.visible = v2; fAuto.visible = v3;
  }

  // ---------- Ogni fotogramma, prima del disegno ----------
  const COL0 = new THREE.Color(CL.lampione), COLF = new THREE.Color(1, 0.8, 0.16);
  let zPrima = 0, scorso = 0, pronto = false; const vicine = [], mRifl = new THREE.Matrix4(), mSp = new THREE.Matrix4();
  // rifai: false = si tiene il riflesso del fotogramma prima, spostato di quanto è scorsa la strada
  function prima(renderer, camera, dt, rifai) {
    const z0 = citta.attivi[0].position.z, dz = z0 - zPrima; zPrima = z0;
    if (dz > 0 && dz < 5) polvere.material.uniforms.corsa.value = (polvere.material.uniforms.corsa.value + dz) % 48;
    U.uTempoL.value += dt || 1 / 60; polvere.material.uniforms.alt.value = G.dim.h;
    camera.getWorldPosition(U.uCamG.value);
    U.uLampZ.value = ((z0 % 24) + 24) % 24;
    // la forza dei lampioni è quella che decide già atmosfera.js (sfarfallio, battito della musica, blackout)
    const buio = Math.max(0, Math.min(1, (1 - MAT.luci.color.r) / 0.93)); U.uBuioL.value = buio;
    U.uLampI.value = MAT.pozze.opacity * 2 * CL.forzaLampioni * U.uReaz.value; U.uLampCol.value.copy(COL0).lerp(COLF, 0.7 * U.uOro.value);
    vicine.length = 0; traffico.attive.forEach(function (a) { if (!a.urtata && a.z < 6 && a.z > -75) vicine.push(a); }); vicine.sort(function (a, b) { return b.z - a.z; });
    for (let i = 0; i < 4; i++) { const a = vicine[i], f = U.uFari.value[i]; if (a) f.set(a.x, 0, a.z + a.L / 2, CL.forzaFari * a.fari.material.opacity * (1 + 0.5 * buio)); else f.w = 0; }
    let n = 0; const dl = fLamp.geometry.attributes.dove;
    citta.attivi.forEach(function (t) { [[-1, -6], [1, -18]].forEach(function (s) { const z = t.position.z + s[1]; if (z < 8 && z > -90 && n < 16) dl.setXYZW(n++, s[0] * XT, 0, z, U.uLampI.value * (s[0] * U.uGuasto.value.x >= 0 && Math.abs(z - U.uGuasto.value.y) < 3 ? 1 - U.uGuasto.value.z : 1)); }); });
    fLamp.geometry.instanceCount = n; dl.needsUpdate = true;
    n = 0; const da = fAuto.geometry.attributes.dove; vicine.forEach(function (a) { if (n < 8 && a.z < -2) da.setXYZW(n++, a.x, 0, a.z + a.L / 2, a.fari.material.opacity); }); fAuto.geometry.instanceCount = n; da.needsUpdate = true;
    U.uRiflOn.value = 0;
    if (dz > 0 && dz < 5) scorso += dz; else if (dz !== 0) pronto = false;
    if (rtR && pronto && rifai === false) { U.uRiflM.value.copy(mRifl).multiply(mSp.makeTranslation(0, 0, -scorso)); U.uRiflOn.value = 1; }
    else if (rtR) { try { riflesso(renderer, camera); mRifl.copy(U.uRiflM.value); scorso = 0; pronto = true; U.uRiflOn.value = 1; } catch (e) { console.warn('[riflessi]', e); renderer.setRenderTarget(null); rtR = null; nascosti.forEach(function (m) { m.visible = true; }); } }
  }
  function dopo() { U.uRiflOn.value = 0; }

  vesteScena();
  MAT.pozze.visible = false;                                // le vecchie macchie disegnate: ora la luce è vera
  if (traffico.matFascio) traffico.matFascio.visible = false;
  G.suCambio(function (l, L) { preparaRiflesso(L); });
  return { prima: prima, dopo: dopo, veste: vesteScena, uniformi: U };
};
