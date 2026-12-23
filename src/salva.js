// (fase 139) I PROGRESSI DELLA STORIA, salvati sul telefono (localStorage "ambra.storia").
//   { v: 1, tappa: 'strada' | 'finale', f: frammenti, m: metri, t: secondi, tu: tombino già fatto, d: data }
// Si scrive durante la corsa ogni 2 secondi, quando si cambia app o si chiude la pagina, e arrivando a 100 frammenti.
// Se il demone ti prende si torna a zero frammenti (come sempre), ma non si rifà la cameretta. Finita la storia si cancella.
// Sblocco dell'Arcade, record e nickname stanno in src/strada/arcade.js e non vengono toccati.
PZ.salva = (function () {
  const K = 'ambra.storia', num = function (x, a, b) { x = Math.floor(+x); return isFinite(x) ? Math.max(a, Math.min(b, x)) : a; };
  const ob = PZ.CONFIG.strada.frammenti.obiettivo;
  return {
    leggi: function () {
      try {
        const d = JSON.parse(localStorage.getItem(K) || 'null');
        if (!d || d.v !== 1 || (d.tappa !== 'strada' && d.tappa !== 'finale')) return null;
        return { tappa: d.tappa, f: num(d.f, 0, ob - 1), m: num(d.m, 0, 1e6), t: num(d.t, 0, 1e6), tu: !!d.tu };
      } catch (e) { return null; }
    },
    scrivi: function (d) { try { localStorage.setItem(K, JSON.stringify({ v: 1, tappa: d.tappa, f: Math.floor(d.f || 0), m: Math.floor(d.m || 0), t: Math.floor(d.t || 0), tu: !!d.tu, d: Date.now() })); return true; } catch (e) { return false; } },
    cancella: function () { try { localStorage.removeItem(K); } catch (e) {} },
    // chiede al browser di non buttare via i dati del gioco quando fa pulizia (può dire di no: non cambia niente)
    persisti: function () { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} },
    // le app dei social aprono i link in un loro browser, con una memoria separata da Safari e Chrome
    dentroApp: function () { const u = navigator.userAgent || ''; return /Instagram/i.test(u) ? 'INSTAGRAM' : /TikTok|musical_ly|BytedanceWebview|trill_/i.test(u) ? 'TIKTOK' : /FBAN|FBAV|FB_IAB/i.test(u) ? 'FACEBOOK' : /Snapchat/i.test(u) ? 'SNAPCHAT' : ''; },
    funziona: function () { try { localStorage.setItem('ambra.prova', '1'); localStorage.removeItem('ambra.prova'); return true; } catch (e) { return false; } }
  };
})();
