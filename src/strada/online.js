// (fase 65) CLASSIFICA ONLINE (Firebase): la classifica dell'arcade condivisa fra tutti i giocatori.
//  - Si entra in modo ANONIMO (nessuna email): Firebase dà un codice segreto (uid).
//  - (fase 141) Ogni NICKNAME usato su questo telefono ha la sua identità anonima, quindi il suo record: se gioca un amico
//    il suo nome entra in classifica accanto al tuo, senza toccarlo. Il primo nome usa l'identità di sempre.
//  - Nel database (Firestore, raccolta "classifica") c'è UN documento per identità, con il suo record migliore:
//    { n: nickname, m: metri, f: frammenti, d: data }. Una corsa peggiore non lo sostituisce.
//  - (fase 141) Se manca internet il record resta in attesa sul telefono ("ambra.online.attesa") e parte da solo appena si
//    può: subito quando torna la rete, o alla prossima apertura del gioco. Intanto si vede la classifica del dispositivo.
// Le chiavi stanno in config.js (firebase). Le regole di sicurezza del database sono in firestore.rules.
PZ.online = (function () {
  const CFG = PZ.CONFIG.firebase;
  const V = '10.12.2', BASE = 'https://www.gstatic.com/firebasejs/' + V + '/';
  const RACCOLTA = 'classifica', ATTESA = 6000;
  const K_NOME = 'ambra.online.nome', K_ATTESA = 'ambra.online.attesa';
  const prendi = function (k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } };
  const tieni = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let moduli = null, pronto = null;           // pronto: Promise -> { db, uid, fs } (identità principale) oppure null
  const altri = {};                           // le identità degli altri nickname

  function conTempo(p, ms) {
    return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('tempo scaduto')); }, ms); })]);
  }
  function entra(nomeApp) {
    return conTempo((moduli = moduli || Promise.all([
      import(BASE + 'firebase-app.js'), import(BASE + 'firebase-auth.js'), import(BASE + 'firebase-firestore.js')
    ])).then(function (m) {
      let app = null; if (nomeApp) { try { app = m[0].getApp(nomeApp); } catch (e) { app = m[0].initializeApp(CFG, nomeApp); } } else { try { app = m[0].getApp(); } catch (e) { app = m[0].initializeApp(CFG); } }
      const auth = m[1].getAuth(app), fs = m[2], db = fs.getFirestore(app);
      return m[1].signInAnonymously(auth).then(function (c) {
        return { db: db, uid: c.user.uid, fs: fs };
      });
    }), ATTESA * 2).catch(function (e) { moduli = null; throw e; });
  }
  const spenta = !CFG || !CFG.apiKey || location.protocol === 'file:';
  function avvia() {
    if (pronto) return pronto;
    if (spenta) { pronto = Promise.resolve(null); return pronto; }
    pronto = entra(null).catch(function (e) { console.warn('[classifica online] non disponibile:', e && e.message); pronto = null; return null; });
    return pronto;
  }
  function documento(F) { return F.fs.doc(F.db, RACCOLTA, F.uid); }
  // l'identità di un nickname: quella principale se è il suo nome (o se non ne ha ancora uno), altrimenti una sua
  function identita(nome) {
    return avvia().then(function (F) {
      if (!F) return null;
      const padrone = prendi(K_NOME, null);
      const chi = padrone ? Promise.resolve(padrone) : conTempo(F.fs.getDoc(documento(F)), ATTESA).then(function (s) { return s.exists() ? s.data().n : null; });
      return chi.then(function (p) {
        if (!p || p === nome || p === 'ANONIMO') { tieni(K_NOME, nome); return F; }
        if (!padrone) tieni(K_NOME, p);
        const app = 'nome-' + encodeURIComponent(nome);
        return altri[app] || (altri[app] = entra(app).catch(function (e) { delete altri[app]; throw e; }));
      });
    });
  }

  const O = {};
  O.avvia = avvia;
  let invio = null;                           // l'ultimo salvataggio in corso (la classifica lo aspetta)

  // scrive un record: true = fatto (o c'era già uno migliore)
  function registra(nome, metri, frammenti) {
    return identita(nome).then(function (F) {
      if (!F) return false;
      const fs = F.fs, ref = documento(F);
      return conTempo(fs.getDoc(ref), ATTESA).then(function (s) {
        const v = s.exists() ? s.data() : null;
        if (v && v.m >= metri) return v.n === nome ? true : conTempo(fs.updateDoc(ref, { n: nome, m: v.m, f: v.f || 0, d: fs.serverTimestamp() }), ATTESA).then(function () { return true; });
        return conTempo(fs.setDoc(ref, { n: nome, m: metri, f: Math.floor(frammenti || 0), d: fs.serverTimestamp() }), ATTESA).then(function () { return true; });
      });
    });
  }
  // manda tutti i record in attesa, uno alla volta; quelli che non partono restano lì per la prossima volta
  let svuotando = null;
  function svuota() {
    if (spenta) return Promise.resolve(null);
    if (svuotando) return svuotando;
    svuotando = (function altro(fatti) {
      const Q = prendi(K_ATTESA, {}), nome = Object.keys(Q).find(function (n) { return fatti.indexOf(n + Q[n].m) < 0; });
      if (!nome) return Promise.resolve(true);
      const q = Q[nome]; fatti.push(nome + q.m);
      return registra(nome, q.m, q.f).then(function (ok) {
        if (ok) { const R = prendi(K_ATTESA, {}); if (R[nome] && R[nome].m <= q.m) { delete R[nome]; tieni(K_ATTESA, R); } }
        return altro(fatti);
      }, function (e) { console.warn('[classifica online] record in attesa:', e && e.message); return altro(fatti); });
    })([]).then(function (r) { svuotando = null; return r; }, function () { svuotando = null; return null; });
    return svuotando;
  }
  // salva la corsa: prima la mette in attesa sul telefono (così non si perde mai), poi la manda
  O.invia = function (nome, metri, frammenti) {
    metri = Math.max(0, Math.min(200000, Math.floor(metri))); if (!metri || spenta) return Promise.resolve(null);
    const Q = prendi(K_ATTESA, {}); if (!Q[nome] || Q[nome].m < metri) { Q[nome] = { m: metri, f: Math.floor(frammenti || 0) }; tieni(K_ATTESA, Q); }
    invio = (svuotando || Promise.resolve()).then(svuota);
    return invio;
  };
  window.addEventListener('online', function () { svuota(); });

  // legge i primi N e la posizione del giocatore: { lista: [{id,n,m,tu}], tu: {posizione, n, m} | null } o null
  O.leggi = function (N) {
    const attendi = invio || Promise.resolve();
    const mioNome = PZ.arcade && PZ.arcade.nickname && PZ.arcade.nickname();
    return attendi.then(function () { return mioNome && prendi(K_NOME, null) ? identita(mioNome).catch(avvia) : avvia(); }).then(function (F) {
      if (!F) return null;
      const fs = F.fs, col = fs.collection(F.db, RACCOLTA);
      const primi = conTempo(fs.getDocs(fs.query(col, fs.orderBy('m', 'desc'), fs.limit(N * 2))), ATTESA);
      const mio = conTempo(fs.getDoc(fs.doc(F.db, RACCOLTA, F.uid)), ATTESA);
      return Promise.all([primi, mio]).then(function (r) {
        let lista = [];
        r[0].forEach(function (d) { const v = d.data(); lista.push({ id: d.id, n: v.n, m: v.m, tu: d.id === F.uid }); });
        // (fase 141) lo stesso record su due telefoni (codice personale) si vede una volta sola
        lista = lista.filter(function (v, i) { return v.tu || v.n === 'ANONIMO' || !lista.some(function (w, k) { return k !== i && w.n === v.n && w.m === v.m && (w.tu || k < i); }); }).slice(0, N);
        if (!r[1].exists()) return { lista: lista, tu: null };
        const me = r[1].data();
        if (lista.some(function (v) { return v.tu; })) return { lista: lista, tu: null };
        // fuori dai primi: quanti hanno fatto più metri di me?
        return conTempo(fs.getCountFromServer(fs.query(col, fs.where('m', '>', me.m))), ATTESA).then(function (c) {
          return { lista: lista, tu: { posizione: c.data().count + 1, n: me.n, m: me.m } };
        }).catch(function () { return { lista: lista, tu: null }; });
      });
    }).catch(function (e) { console.warn('[classifica online] lettura non riuscita:', e && e.message); return null; });
  };

  // si collega subito in sottofondo, così alla prima classifica è già pronto. (fase 82b) Subito, non dopo 1,5 s: così il
  // lavoro pesante (i file di Firebase) avviene dietro la schermata di caricamento, non mentre parte la camminata del menu
  // (fase 141) poi partono i record rimasti in attesa e, se manca, il record migliore del nome di questo telefono
  setTimeout(function () {
    avvia().then(function (F) {
      if (!F) return;
      const A = PZ.arcade, n = A && A.nickname(), best = n && A.classifica().find(function (v) { return v.n === n; });
      if (best && prendi('ambra.online.ultimo', null) !== n + best.m) { O.invia(n, best.m, best.f).then(function () { if (!prendi(K_ATTESA, {})[n]) tieni('ambra.online.ultimo', n + best.m); }); } else svuota();
    });
  }, 0);
  return O;
})();
