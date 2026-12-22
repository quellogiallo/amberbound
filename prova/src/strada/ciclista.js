// Il protagonista in bicicletta: gli stessi modelli del videoclip (PZ.creaRagazzo e PZ.creaBici, file in
// src/personaggi/, non modificati) con la stessa posa in sella: bacino sulla sella, mani sulle manopole, piedi sui
// pedali che girano con la pedivella. Il corpo ondeggia a ogni pedalata, come nel videoclip.
// Oltre alla posa in sella, qui si possono mettere bici e ragazzo in pose qualsiasi (serve alla scena iniziale).
PZ.creaCiclista = function (scena) {
  const V3 = THREE.Vector3;
  const bici = PZ.creaBici(scena);
  const ragazzo = PZ.creaRagazzo(scena);
  function nuovaPosa() {
    return { pos: new V3(), dir: 0, dirPiedi: 0, bacino: { x: 0, z: 0 }, busto: { x: 0, y: 0, z: 0 }, testa: { x: 0, y: 0, z: 0 },
      sguardo: 0, giro: 0, mani: { sx: new V3(), dx: new V3() }, piedi: { sx: new V3(), dx: new V3() }, punte: { sx: 0, dx: 0 } };
  }
  const P = nuovaPosa();
  const d = new V3(), pos = new V3();
  const AVANTI = Math.PI;   // la bici guarda verso -z: la direzione di marcia
  const B = { dir: AVANTI, inclina: 0, pendenza: 0 };

  // bici in una posa qualsiasi: (x, y, z) punto a terra tra le ruote, direzione, pendenza (+ muso su), inclinazione
  function mettiBici(x, y, z, dir, pendenza, inclina, ruote, pedivella) {
    pos.set(x, y, z); B.dir = dir; B.inclina = inclina; B.pendenza = pendenza;
    bici.aggiorna(pos, dir, pendenza, inclina, ruote, pedivella);
  }
  // posa in sella ricavata dalla bici (come PZ.fasi.inSella del videoclip). alzato: 0 seduto, 1 in piedi sui pedali
  function inSella(Q, pedivella, t, sforzo, alzato) {
    alzato = alzato || 0;
    bici.locale(0, 1.05 + 0.08 * alzato, -0.24 + 0.14 * alzato, Q.pos);
    Q.dir = B.dir; Q.dirPiedi = B.dir;
    Q.bacino.x = 0.3 - B.pendenza + 0.2 * alzato; Q.bacino.z = B.inclina;
    const s = Math.sin(pedivella);
    Q.busto.x = 0.42 + 0.06 * (sforzo || 0) + 0.12 * alzato; Q.busto.y = 0.045 * s; Q.busto.z = 0.035 * s;
    Q.testa.x = -0.18 - 0.1 * alzato + 0.03 * Math.cos(2 * pedivella); Q.testa.y = -0.04 * s + 0.05 * Math.sin(t * 0.37); Q.testa.z = -0.3 * B.inclina;
    bici.punto('manopolaSx', Q.mani.sx).add(bici.direzione(0, 0.045, -0.03, d));
    bici.punto('manopolaDx', Q.mani.dx).add(bici.direzione(0, 0.045, -0.03, d));
    bici.punto('pedaleSx', Q.piedi.sx).add(bici.direzione(0, 0.077, -0.11, d));
    bici.punto('pedaleDx', Q.piedi.dx).add(bici.direzione(0, 0.077, -0.11, d));
    // (fase 133) la caviglia accompagna la pedalata: punta un po' giù quando il piede risale
    Q.punte.sx = B.pendenza - 0.07 - 0.16 * Math.sin(pedivella); Q.punte.dx = B.pendenza - 0.07 + 0.16 * Math.sin(pedivella);
    return Q;
  }
  // (fase 133) IL CORPO HA UN PESO. Solo la posa: posizione, tempi e collisioni restano quelli del gioco.
  //  - cambio corsia: la testa si gira subito dove va, il busto si piega un attimo dopo la bici e poi torna;
  //  - atterraggio: gambe e busto si schiacciano e risalgono come una molla; nel salto il corpo si distende
  const I = { t: -1, x: 0, y: 0, f: 0, l: 0, vy: 0, c: 0, cv: 0, s: 0 };
  function inerzia(Q, x, y, t, dir) {
    const dt = t - I.t, v = dt > 0 && dt < 0.12 ? dt : 0;
    if (!v) { if (dt !== 0) { I.f = I.l = I.vy = I.c = I.cv = 0; } I.t = t; I.x = x; I.y = y; if (dt !== 0) return; }
    else {
      const vx = Math.max(-12, Math.min(12, (x - I.x) / v)), vy = (y - I.y) / v;
      I.f += (vx - I.f) * Math.min(1, v * 16); I.l += (vx - I.l) * Math.min(1, v * 6);
      if (I.vy < -1 && vy > -0.3) I.cv += Math.min(2.6, -I.vy * 0.45);            // ha toccato terra
      I.vy = vy; I.t = t; I.x = x; I.y = y;
      for (let k = 0; k < 2; k++) { I.cv += (-190 * I.c - 17 * I.cv) * v / 2; I.c += I.cv * v / 2; }
    }
    const verso = Math.cos(dir) < 0 ? 1 : -1, c = Math.max(-0.04, Math.min(0.12, I.c)), su = I.s = I.s + (Math.max(0, Math.min(1, I.vy * 0.2)) - I.s) * Math.min(1, v * 14);
    Q.testa.y -= Math.max(-0.42, Math.min(0.42, I.f * 0.05)) * verso;
    Q.testa.z += Math.max(-0.12, Math.min(0.12, I.f * 0.012)) * verso;
    Q.busto.z += Math.max(-0.16, Math.min(0.16, (I.l * 1.4 - I.f * 0.8) * 0.028)) * verso;
    Q.busto.y -= Math.max(-0.12, Math.min(0.12, I.l * 0.014)) * verso;
    Q.pos.y -= 0.75 * c; Q.busto.x += 2.0 * c - 0.1 * su; Q.testa.x -= 1.3 * c - 0.08 * su;
  }
  function posa(Q) { ragazzo.posa(Q); ragazzo.conferma(); }
  function mostra(v) { bici.gruppo.visible = v; ragazzo.gruppo.visible = v; }

  // In corsa. x = posizione laterale, inclina = inclinazione laterale (+ verso destra), ruote e pedivella in radianti,
  // t = tempo, visibile = per il lampeggio dopo un urto, sforzo = 0..1, o = { y, pendenza, alzato, dir } per il salto
  function aggiorna(x, inclina, ruote, pedivella, t, visibile, sforzo, o) {
    o = o || {};
    mettiBici(x, o.y || 0, 0, o.dir === undefined ? AVANTI : o.dir, o.pendenza || 0, inclina, ruote, pedivella);
    inSella(P, pedivella, t, sforzo, o.alzato || 0);
    inerzia(P, x, o.y || 0, t, B.dir);
    posa(P);
    mostra(visibile);
  }
  return { aggiorna: aggiorna, mettiBici: mettiBici, inSella: inSella, posa: posa, mostra: mostra, nuovaPosa: nuovaPosa,
    bici: bici, ragazzo: ragazzo, raggioRuota: bici.raggioRuota, AVANTI: AVANTI };
};
