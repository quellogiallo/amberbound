// (fase 143) LA FELPA GREENLIGHT: nell'armadio della cameretta c'è la felpa gialla che lui le aveva regalato, e la può
// indossare (sempre col cappuccio alzato). È facoltativa: riaprendo l'armadio la può rimettere a posto.
//  - nella storia la tiene fino alla fine (strada, sotterraneo, scogliera), anche dopo CONTINUA;
//  - ricominciando la storia si riparte con la felpa nera, e quella gialla è di nuovo nell'armadio;
//  - in Arcade vale l'ultima scelta fatta davanti all'armadio.
// Sul telefono: "ambra.felpa" = { s: storia in corso, a: Arcade }. Non cambia niente nel gioco: è solo un vestito.
PZ.felpa = (function () {
  const K = 'ambra.felpa', modelli = [];
  let ora = false, mem = { s: 0, a: 0 };
  try { const d = JSON.parse(localStorage.getItem(K) || 'null'); if (d) mem = { s: d.s ? 1 : 0, a: d.a ? 1 : 0 }; } catch (e) {}
  function tieni() { try { localStorage.setItem(K, JSON.stringify(mem)); } catch (e) {} }
  function metti(v) { ora = !!v; modelli.forEach(function (f) { f(ora); }); }

  // la scritta GREENLIGHT appoggiata su una forma (segue la curva della stoffa). lato: 1 davanti, -1 dietro
  let tex = null;
  function scritta(geo, lato, y, largo, alto) {
    if (!tex) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 80; const g = c.getContext('2d');
      g.font = 'bold 62px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const k = Math.min(1.5, 484 / g.measureText('GREENLIGHT').width); g.translate(256, 43); g.scale(k, 1);
      g.lineWidth = 13; g.strokeStyle = '#0c5a1c'; g.strokeText('GREENLIGHT', 0, 0); g.fillStyle = '#2fd14a'; g.fillText('GREENLIGHT', 0, 0);
      tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
    }
    const p = new THREE.PlaneGeometry(largo, alto, 28, 4), q = p.attributes.position;
    const corpo = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster();
    const o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -lato);
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i) * lato, yy = q.getY(i) + y;
      ray.set(o.set(x + 0.0013, yy + 0.0007, lato), d);   // appena spostato: proprio su uno spigolo il raggio passerebbe in mezzo
       const h = ray.intersectObject(corpo)[0];
      q.setXYZ(i, x, yy, (h ? h.point.z : 0) + lato * 0.004);
    }
    p.computeVertexNormals(); corpo.material.dispose();
    const m = new THREE.Mesh(p, new THREE.MeshPhongMaterial({ map: tex, transparent: true, depthWrite: false, emissive: 0x0f5a1e, specular: 0x000000, shininess: 0,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.receiveShadow = true; return m;
  }
  return {
    scritta: scritta,
    segui: function (f) { modelli.push(f); f(ora); },                      // ogni modello del ragazzo si iscrive qui
    addosso: function () { return ora; },
    indossa: function (v) { metti(v); mem.a = v ? 1 : 0; tieni(); },       // la scelta davanti all'armadio
    daCapo: function () { metti(false); },                                 // si scrive solo quando la corsa nuova comincia davvero
    inStrada: function (modo) {                                            // modo: 'arcade' | 'ripresa' | 'nuova'
      if (modo === 'nuova') { mem.s = ora ? 1 : 0; tieni(); } else metti(modo === 'arcade' ? mem.a : mem.s);
    },
    salvata: function () { return { s: mem.s, a: mem.a }; },
    ripristina: function (s, a) { if (s !== null) mem.s = s ? 1 : 0; if (a) mem.a = 1; tieni(); }
  };
})();
