// (fase 140) IL CODICE PERSONALE: i progressi scritti dentro un codice corto, da copiare o fotografare, per ritrovarli
// su un altro browser o telefono. Non serve internet: nel codice ci sono davvero i dati (Arcade sbloccata, storia a che
// punto, record dell'Arcade, nickname, prova dei comandi già fatta, felpa) più un controllo contro gli errori di battitura.
// Vale per i progressi del momento in cui si crea. Ripristinare non fa mai perdere niente: resta sempre il migliore tra
// quello che c'è sul telefono e quello del codice. (fase 141) Il record ripristinato va anche nella classifica online.
//   PZ.codice.crea() -> 'ABCD-EFGH-...' (null se non c'è ancora niente)   PZ.codice.ripristina(testo) -> { ok, righe } 
//   link: https://.../amberbound/#codice=ABCD-EFGH-...
PZ.codice = (function () {
  const ALF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';                      // senza I, L, O, U: si confondono
  const LET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÀÈÉÌÒÙ_.-';         // le lettere ammesse nel nickname (arcade.js)
  const VER = 1, CTRL = 14, ob = PZ.CONFIG.strada.frammenti.obiettivo;
  const lim = function (x, n) { return Math.max(0, Math.min(Math.pow(2, n) - 1, Math.floor(+x || 0))); };
  function metti(b, x, n) { x = lim(x, n); for (let i = n - 1; i >= 0; i--) b.push(Math.floor(x / Math.pow(2, i)) % 2); }
  function lettore(b) { let p = 0; return function (n) { if (p + n > b.length) throw new Error('corto'); let x = 0; while (n--) x = x * 2 + b[p++]; return x; }; }
  function controllo(b) { let h = 0x5A3D; for (let i = 0; i < b.length; i++) { h = Math.imul(h ^ (b[i] + 1 + i * 7), 0x01000193); h ^= h >>> 13; } return (h >>> 0) % (1 << CTRL); }

  function stato() {
    const A = PZ.arcade, s = PZ.salva.leggi();
    return { arcade: A.sbloccata(), storia: s, record: Math.floor(A.recordDi(A.nickname())), nick: A.nickname(), guida: PZ.avvisi.visto('guida') };
  }
  function crea() {
    const S = stato(); if (!S.arcade && !S.storia && !S.record) return null;
    const b = []; metti(b, VER, 4); metti(b, S.arcade ? 1 : 0, 1); metti(b, S.guida ? 1 : 0, 1);
    metti(b, !S.storia ? 0 : S.storia.tappa === 'finale' ? 2 : 1, 2);
    if (S.storia && S.storia.tappa === 'strada') { metti(b, S.storia.f, 7); metti(b, S.storia.m, 14); metti(b, S.storia.t / 4, 9); metti(b, S.storia.tu ? 1 : 0, 1); }
    metti(b, S.record ? 1 : 0, 1); if (S.record) metti(b, S.record, 17);
    const n = Array.from(S.nick).filter(function (c) { return LET.indexOf(c) >= 0; }).slice(0, 12); metti(b, n.length, 4); n.forEach(function (c) { metti(b, LET.indexOf(c), 6); });
    const fe = PZ.felpa.salvata(); if (fe.s || fe.a) { metti(b, fe.s, 1); metti(b, fe.a, 1); }   // (fase 143) in fondo: i codici vecchi restano validi
    while ((b.length + CTRL) % 5) b.push(0);
    metti(b, controllo(b), CTRL);
    let t = ''; for (let i = 0; i < b.length; i += 5) t += ALF[b[i] * 16 + b[i + 1] * 8 + b[i + 2] * 4 + b[i + 3] * 2 + b[i + 4]];
    return t.match(/.{1,4}/g).join('-');
  }
  // anche un link intero incollato va bene
  function pulisci(t) { t = String(t || ''); const m = /codice=([^&\s]+)/i.exec(t); if (m) t = m[1]; return t.toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V').replace(/[^0-9A-Z]/g, ''); }
  function apri(t) {
    t = pulisci(t); if (t.length < 5 || t.length > 40) return null;
    const b = []; for (const c of t) { const v = ALF.indexOf(c); if (v < 0) return null; for (let i = 4; i >= 0; i--) b.push((v >> i) & 1); }
    const corpo = b.slice(0, -CTRL); let k = 0; b.slice(-CTRL).forEach(function (x) { k = k * 2 + x; });
    if (k !== controllo(corpo)) return null;
    try {
      const L = lettore(corpo), d = { storia: null, record: 0, nick: '' }; if (L(4) !== VER) return null;
      d.arcade = !!L(1); d.guida = !!L(1); const s = L(2);
      if (s === 2) d.storia = { tappa: 'finale', f: ob, m: 0, t: 0, tu: true };
      else if (s === 1) { d.storia = { tappa: 'strada', f: Math.min(L(7), ob - 1) }; d.storia.m = L(14); d.storia.t = L(9) * 4; d.storia.tu = !!L(1); }
      if (L(1)) d.record = L(17);
      for (let n = L(4); n > 0; n--) d.nick += LET[L(6)] || ''; d.nick = PZ.arcade.pulisci(d.nick);
      d.felpa = [0, 0]; try { d.felpa = [L(1), L(1)]; } catch (e) {}
      return d;
    } catch (e) { return null; }
  }
  function ripristina(t) {
    const d = apri(t); if (!d) return { ok: false, righe: [] };
    const righe = [], S = stato(), valore = function (s) { return !s ? -1 : s.tappa === 'finale' ? 1000 : s.f; };
    if (d.arcade && !S.arcade) { PZ.arcade.sblocca(); righe.push('ARCADE SBLOCCATA'); }
    if (d.storia && valore(d.storia) > valore(S.storia)) { PZ.salva.scrivi(d.storia); PZ.felpa.ripristina(d.felpa[0], 0); righe.push(d.storia.tappa === 'finale' ? 'STORIA: ALLA SCOGLIERA' : 'STORIA: ' + d.storia.f + ' / ' + ob + ' FRAMMENTI'); }
    if (d.nick && !S.nick) PZ.arcade.ricordaNick(d.nick);
    // (fase 141) il record torna al suo nome, anche se su questo telefono qualcun altro ha fatto di più
    const suo = d.nick || S.nick;
    if (d.record > PZ.arcade.recordDi(suo)) { PZ.arcade.riporta(suo, d.record); righe.push('RECORD: ' + d.record + ' M'); }
    if (d.felpa[1]) PZ.felpa.ripristina(null, 1);
    if (d.guida && !S.guida) PZ.avvisi.segna('guida');
    return { ok: true, righe: righe };
  }
  function dalLink() { const m = /[#&?]codice=([^&]+)/i.exec(location.hash); if (!m) return null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} return m[1]; }
  function link(c) { return location.origin + location.pathname.replace(/index\.html$/, '') + '#codice=' + c; }
  return { crea: crea, apri: apri, ripristina: ripristina, dalLink: dalLink, link: link };
})();
