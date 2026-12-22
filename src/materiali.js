// (fase 133) DI CHE COSA SONO FATTI I PERSONAGGI. PZ.materia(materiale, tipo) aggiunge a un materiale normale ciò che lo
// rende credibile, senza cambiarne forma e colori:
//   'stoffa'   trama di maglia (si vede solo da vicino) e un filo di luce sui bordi, come la peluria di una felpa
//   'pelle'    bordo di luce morbido
//   'vernice'  il telaio della bici: lucido, riflette il cielo e i lampioni
//   'metallo'  come la vernice, più freddo e deciso
//   'demone'   pelle nera BAGNATA: superficie increspata che prende riflessi, venature viola che pulsano piano
// Il colore del bordo di luce cambia da scena a scena (config.js -> grafica.profili -> bordo): così i personaggi si
// staccano sempre dal fondo e sembrano illuminati dal posto in cui sono. Nella strada luce.js aggiunge i lampioni veri.
// Sui telefoni senza WebGL 2 non fa niente: restano i materiali di prima.
PZ.camG = { value: new THREE.Vector3() };        // dov'è la telecamera (la aggiorna grafica.js a ogni disegno)
PZ.bordoM = { value: new THREE.Color(0.2, 0.15, 0.08) };
PZ.tempoM = { value: 0 };
// pelle increspata: la stessa formula qui e in luce.js (q = punto nel pezzo del corpo, in metri)
PZ.GLSL_PELLE = 'vec3 increspa(vec3 q) { return vec3(sin(q.y * 34.0 + 1.3 * sin(q.x * 41.0 + q.z * 29.0)), sin(q.x * 45.0 + 1.3 * sin(q.z * 37.0 + q.y * 19.0)), sin(q.z * 39.0 + 1.3 * sin(q.y * 27.0 + q.x * 33.0))); }\n';
// (fase 134) i muri e i mobili della cameretta: angoli, basi dei mobili e pieghe più scuri, dove la luce arriva meno
PZ.angoli = function (m) {
  if (!m || !PZ.grafica || !PZ.grafica.gl2()) return m;
  m.onBeforeCompile = function (sh) {
    sh.vertexShader = 'varying vec3 vWA;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWA = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWA;\n' + sh.fragmentShader.replace('#include <fog_fragment>', [
      'vec3 nA = normalize(cross(dFdx(vWA), dFdy(vWA)) + vec3(1e-9)); vec3 fA = 1.0 - abs(nA);',
      'float aA = 1.0; aA *= mix(1.0, mix(0.5, 1.0, smoothstep(0.0, 0.5, max(vWA.y, 0.0))), fA.y); aA *= mix(1.0, mix(0.55, 1.0, smoothstep(0.0, 0.55, 2.5 - abs(vWA.x))), fA.x); aA *= mix(1.0, mix(0.55, 1.0, smoothstep(0.0, 0.55, vWA.z + 2.5)), fA.z); aA *= mix(1.0, mix(0.6, 1.0, smoothstep(0.0, 0.5, abs(2.6 - vWA.y))), fA.y * step(abs(2.5 - abs(vWA.x)) * step(0.02, vWA.z + 2.5), 0.02));',
      'gl_FragColor.rgb *= aA;'].join('\n') + '\n#include <fog_fragment>');
  };
  m.customProgramCacheKey = function () { return 'angoli'; };
  m.extensions = Object.assign({}, m.extensions, { derivatives: true });
  return m;
};
PZ.materia = function (m, tipo) {
  if (!m || !tipo || !PZ.grafica || !PZ.grafica.gl2()) return m;
  const prima = m.onBeforeCompile, chiave = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.userData.materia = tipo;
  m.extensions = Object.assign({}, m.extensions, { derivatives: true });
  const S = ['vec3 nM = cross(dFdx(vWM), dFdy(vWM)); float lM = dot(nM, nM); nM = lM > 1e-24 ? nM * inversesqrt(lM) : vec3(0.0, 1.0, 0.0); vec3 vM = normalize(uCamM - vWM); if (dot(nM, vM) < 0.0) nM = -nM; float boM = 1.0 - clamp(dot(nM, vM), 0.0, 1.0), suM = 0.35 + 0.65 * clamp(nM.y * 0.7 + 0.4, 0.0, 1.0);'];
  if (tipo === 'stoffa') {
    // maglia: righe a V sfalsate, che svaniscono con la distanza (da lontano sarebbero solo sfarfallio)
    S.push('#ifdef USE_MAP\n float vicM = 1.0 - smoothstep(1.4, 3.6, distance(uCamM, vWM)); if (vicM > 0.0) { vec2 kM = vUv * vec2(104.0, 84.0); float rM = abs(fract(kM.x) - 0.5) * 2.0; float mM = 0.5 + 0.5 * sin((kM.y + rM * 0.55) * 6.2832); gl_FragColor.rgb *= 1.0 + vicM * (0.34 * mM * (1.0 - 0.5 * rM) - 0.17); }\n#endif');
    S.push('gl_FragColor.rgb += uBordoM * suM * (0.95 * pow(boM, 4.5) + 0.03 * boM);');
  } else if (tipo === 'pelle') S.push('gl_FragColor.rgb += uBordoM * suM * 0.4 * pow(boM, 3.0);');
  else if (tipo === 'demone') {
    S.push('vec3 onM = increspa(vLM * 0.8); vec3 npM = normalize(nM + 0.10 * onM); float b2M = 1.0 - clamp(dot(npM, vM), 0.0, 1.0);');
    S.push('float veM = abs(sin(vLM.y * 17.0 + 2.6 * sin(vLM.x * 21.0 + vLM.z * 13.0))); veM = smoothstep(0.10, 0.0, veM); gl_FragColor.rgb += vec3(0.15, 0.035, 0.25) * veM * (0.55 + 0.45 * sin(uTempoM * 2.3 + vLM.y * 6.0));');
    S.push('gl_FragColor.rgb += (uBordoM * 0.5 + vec3(0.07, 0.03, 0.12)) * suM * pow(b2M, 3.0);');
  } else {
    // riflesso semplice: chiaro in alto, scuro in basso, e la striscia di luce che corre sui tubi
    S.push('vec3 rM = reflect(-vM, nM); float ciM = smoothstep(-0.2, 0.9, rM.y), stM = pow(clamp(dot(rM, normalize(vec3(-0.3, 0.8, -0.45))), 0.0, 1.0), 24.0); gl_FragColor.rgb += uBordoM * (ciM * (0.10 + 0.5 * pow(boM, 3.0)) + ' + (tipo === 'metallo' ? '2.2' : '1.5') + ' * stM);');
  }
  m.onBeforeCompile = function (sh, r) {
    if (prima) prima.call(this, sh, r);
    sh.uniforms.uCamM = PZ.camG; sh.uniforms.uBordoM = PZ.bordoM; sh.uniforms.uTempoM = PZ.tempoM;
    sh.vertexShader = 'varying vec3 vWM; varying vec3 vLM;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLM = transformed; { vec4 pM = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n pM = instanceMatrix * pM;\n#endif\n vWM = (modelMatrix * pM).xyz; }');
    sh.fragmentShader = 'uniform vec3 uCamM, uBordoM; uniform float uTempoM; varying vec3 vWM; varying vec3 vLM;\n' + (tipo === 'demone' ? PZ.GLSL_PELLE : '') +
      sh.fragmentShader.replace('#include <fog_fragment>', S.join('\n') + '\n#include <fog_fragment>');
  };
  m.customProgramCacheKey = function () { return chiave + '|materia-' + tipo; };
  return m;
};
