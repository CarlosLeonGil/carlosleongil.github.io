/* ===================== La Route du Brevet · moteur, mode Raisonnement =====================
   Cinq étapes (comprendre, représenter, choisir, rédiger, comparer), puis le Défi Feynman.
   Contenus : situations.js ; dessins : ateliers.js. Ce que l'élève écrit reste dans l'onglet (sessionStorage),
   jamais dans la sauvegarde : seule la mention « terminée » y va (S.raison). */
const PAS_R = ['Comprendre', 'Représenter', 'Choisir', 'Rédiger', 'Comparer'], DEFI_R = PAS_R.length;
const TITRES_R = ['Comprendre la situation', 'Représenter la situation', 'Choisir une démarche', 'Rédiger la réponse', 'Comparer et corriger', 'Défi Feynman : explique-le simplement'];
const CLE_R = 'route-du-brevet:raisonnement', TEXTE_MIN = 40, PHRASES_MAX = 3;
const situation = id => RAISONNEMENTS.find(s => s.id === id), situationMonde = m => RAISONNEMENTS.find(s => s.monde === m);
const raisonFaite = id => !!(S.raison[id] && S.raison[id].faite);

/* ---------- Écriture ---------- */
const milliersTxt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
/* fmt, plus l'espace fine des grands nombres écrits « 6 370 ». */
const ftx = s => fmt(String(s).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202F'));
/* ton : 1 juste, 0 à revoir, 2 neutre. */
const SIGNE_R = ['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 13a7 7 0 1 0 1.9-6M6.6 2.8V7.4H11.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', ICONE.v, ''];
const retourR = (t, ton = 0, titre = '') => `<div class="ra-retour t${ton}">${SIGNE_R[ton]}<div>${titre ? `<strong>${ftx(titre)}</strong>` : ''}<p>${ftx(t)}</p></div></div>`;
const suiteR = (t, note = '') => `<div class="ra-suite">${note ? `<p>${ftx(note)}</p>` : ''}<button class="btn primaire" id="ra-suite" data-ra="suite">${ftx(t)}</button></div>`;
const bulleR = t => `<div class="ra-bulle">${LINA}<p><span class="sr">Lina demande : </span>${ftx(`« ${t} »`)}</p></div>`;
const sansAccents = t => String(t).normalize('NFD').replace(/[\u0300-\u036F]/g, '').replace(/’/g, "'").toLowerCase();
/* Phrases d'un texte d'élève : une par ligne, ou séparées par un point, un ! ou un ? suivi d'une espace (« 25,2 » et « 3.5 » restent entiers). */
const phrasesR = t => String(t).replace(/([.!?…]+)\s+/g, '$1\n').split('\n').map(x => x.trim()).filter(x => /[\p{L}\d]/u.test(x));
/* Nombre tapé par l'élève : décimal, fraction ou calcul ; null si illisible. pct : accepte aussi « 5,6 % ». */
function nombreR(t, pct) {
  const s = String(t).trim(), p = pct && /%$/.test(s);
  try { const q = evaluer(analyser(p ? s.slice(0, -1) : s)); return Number(q.n) / Number(q.d) / (p ? 100 : 1); } catch (e) { return null; }
}

/* ---------- Brouillon de l'élève ---------- */
let RS = null, R = null; // situation ouverte, réponses de l'élève
const R0 = s => ({ e: 0, max: 0, pari: -1, q: {}, at: ATELIERS[s.id].etat0(), dem: '', vue: '', texte: '', cahier: false, aide: 0, res: {}, sansRes: false, msg: '',
  copMode: '', copLue: -1, cop: {}, copFin: false, file: [0, 1, 2, 3, 4], li: 0, lina: {}, texte2: '', corr: false, mod: '', feyn: '', voix: false, feynMsg: '', fait: false, lu: [], si: ATELIERS[s.id].si0() });
function brouillonsR() { try { const x = JSON.parse(sessionStorage.getItem(CLE_R)); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
/* Un champ absent, ou d'une autre forme que prévu, reprend sa valeur de départ ; les états des dessins (at, si) se vérifient champ par champ. */
function lireR(s) {
  const forme = x => (Array.isArray(x) ? 'liste' : x === null ? 'rien' : typeof x);
  const reprendre = (z, b) => { for (const k of Object.keys(z)) if (forme(b[k]) === forme(z[k])) z[k] = k === 'at' || k === 'si' ? reprendre(z[k], b[k]) : b[k]; return z; };
  return reprendre(R0(s), brouillonsR()[s.id] || {});
}
function garderR() { try { sessionStorage.setItem(CLE_R, JSON.stringify({ ...brouillonsR(), [RS.id]: R })); } catch (e) { /* stockage indisponible : le brouillon vit dans la page */ } }
function oublierR() { RS = R = null; $('#raison').innerHTML = ''; try { sessionStorage.removeItem(CLE_R); } catch (e) { /* rien à effacer */ } }

/* ---------- Écran ---------- */
function ouvrirRaison(id) {
  RS = situation(id); if (!RS) return; R = lireR(RS);
  $('#raison').innerHTML = `<nav class="ra-route" aria-label="Les étapes du raisonnement"><ol id="ra-route"></ol></nav>
    <div class="ra-corps"><aside class="ra-carte ra-sit" id="ra-sit" aria-label="La situation"><div class="ra-scene" id="ra-scene"></div>
      <button class="ra-relire" id="ra-relire" data-ra="plier"></button>
      <div class="ra-sit-txt"><h2>${ftx(RS.titre)}</h2>${RS.enonce.map(p => `<p>${ftx(p)}</p>`).join('')}<div class="ra-question">${LINA}<p>${ftx(RS.question)}</p></div></div></aside>
      <section class="ra-carte ra-travail" id="ra-etape"></section></div>
    <p class="ra-pied" id="ra-pied"></p>
    <div class="ra-impression" id="ra-impression"></div>`;
  majPiedR(); afficherEcran('raison');
  try { rendreR(true); } catch (e) { R = R0(RS); rendreR(true); } // brouillon illisible : on repart de zéro
}
/* Le nom du monde change avec l'univers. */
const majPiedR = () => { $('#ra-pied').innerHTML = ftx(`${cap(nomMonde(monde(RS.monde)))}. Ce que tu écris ici reste dans cet onglet et disparaît quand tu le fermes : imprime ou copie ton travail à la fin.`); };
const sceneR = () => { $('#ra-scene').innerHTML = ATELIERS[RS.id].scene(R); };
function plierR(plie) { const s = $('#ra-sit'), b = $('#ra-relire'); s.classList.toggle('plie', plie); b.setAttribute('aria-expanded', String(!plie)); b.innerHTML = ftx(plie ? "Relire l'énoncé" : "Replier l'énoncé"); }
/* Redessine l'étape courante ; nouvelle : on vient d'y entrer. Le focus revient sur la commande qui l'avait. */
function rendreR(nouvelle) {
  const actif = document.activeElement && document.activeElement.id, z = $('#ra-etape'), boite = $('#raison');
  $('#ra-route').innerHTML = [...PAS_R, 'Défi'].map((t, i) => {
    const defi = i === DEFI_R, etat = i === R.e ? ' aria-current="step"' : i > R.max ? ' disabled' : '';
    return `<li class="${defi ? 'defi' : ''}${i < R.max || R.fait ? ' fait' : ''}"><button id="ra-e-${i}" data-ra="aller" data-v="${i}"${etat}${defi ? ' aria-label="Défi Feynman"' : ''}><i aria-hidden="true">${defi ? ICONE.etoile : ''}</i><span>${defi ? 'Défi Feynman' : t}</span></button></li>`;
  }).join('');
  z.innerHTML = `<h2 id="ra-titre" tabindex="-1">${ftx(TITRES_R[R.e])}</h2>${VUES_R[R.e]()}`;
  $('#ra-sit').classList.toggle('reductible', R.e > 0); if (nouvelle) plierR(R.e > 0);
  sceneR();
  if (R.e === 1) ATELIERS[RS.id].dessin(z, R.at);
  if (R.e === DEFI_R && R.fait) { ATELIERS[RS.id].siDessin?.(z, R.si); document.fonts?.load("600 1em 'STIX Two Text'"); } // le titre de la copie à imprimer
  garderR();
  if (nouvelle) { boite.scrollTop = 0; setTimeout(() => { if (!z.contains(document.activeElement)) $('#ra-titre')?.focus({ preventScroll: true }); }, 60); } // sauf si l'élève a déjà touché un champ
  else if (actif) { const a = document.getElementById(actif); if (a && !a.disabled) a.focus({ preventScroll: true }); else if (document.activeElement === document.body) $('#ra-titre').focus({ preventScroll: true }); }
}
/* Un retour qui vient de s'afficher : dit aux lecteurs d'écran, et ramené dans l'écran s'il est tombé sous le bord. */
function direR(el) {
  if (!el) return; annoncer(el.textContent.replace(/\s+/g, ' ').trim());
  const b = $('#raison'), bas = el.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom + 16;
  if (bas > 0) b.scrollBy({ top: bas, behavior: reduit() ? 'auto' : 'smooth' });
}
const dernierRetour = (r = $('#ra-etape')) => $$('.ra-retour', r).pop();

/* ---------- Question à choix : la bonne réponse ouvre la suite, une autre explique et laisse recommencer ---------- */
const bonneR = q => R.q[q.id] !== undefined && !!q.o[R.q[q.id]]?.[2];
function qcmR(q) {
  const c = R.q[q.id], fini = bonneR(q);
  return `<div class="ra-bloc"><p class="ra-consigne">${ftx(q.q)}</p><div class="ra-opts">${q.o.map((o, i) => `<button class="opt${c === i ? (o[2] ? ' bonne' : ' fausse') : fini ? ' terne' : ''}" id="q-${q.id}-${i}" data-ra="qcm" data-q="${q.id}" data-v="${i}"${fini ? ' disabled' : ''}><span class="contenu">${ftx(o[0])}</span></button>`).join('')}</div>${c === undefined ? '' : retourR(q.o[c][1], q.o[c][2] ? 1 : 0)}</div>`;
}

/* ---------- Étapes ---------- */
const demR = id => RS.demarches.find(d => d.id === id);
const texteR = () => R.texte2 || R.texte;
/* Un résultat demandé à l'étape « Rédiger ». */
function champR(c) {
  const v = R.res[c.id] ?? '', nom = `<span class="ra-champ-nom" id="l-${c.id}">${ftx(c.label)}</span>`;
  if (c.quand && !c.quand(R.res)) return '';
  if (c.type === 'choix') return `<div class="ra-champ">${nom}<span class="ra-rang" role="group" aria-labelledby="l-${c.id}">${c.o.map((t, i) => `<button class="opt ra-court${v === t ? ' choisie' : ''}" id="r-${c.id}-${i}" data-ra="res" data-c="${c.id}" data-v="${t}" aria-pressed="${v === t}">${ftx(t)}</button>`).join('')}</span></div>`;
  if (c.type === 'liste') return `<label class="ra-champ">${nom}<select id="r-${c.id}" data-c="${c.id}"><option value="">choisir</option>${c.o.map(([k, t]) => `<option value="${k}"${String(v) === String(k) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const u = R.res[c.id + '_u'] || (c.unites && c.unites.length ? '' : undefined);
  return `<div class="ra-champ">${nom}<span class="ra-saisie"><input type="text" id="r-${c.id}" data-c="${c.id}" value="${echap(v)}" inputmode="${c.type === 'proba' ? 'text' : 'decimal'}" autocomplete="off" spellcheck="false" maxlength="24" aria-labelledby="l-${c.id}">${c.unites ? `<select id="r-${c.id}_u" data-c="${c.id}_u" aria-label="Unité"><option value="">unité</option>${c.unites.map(x => `<option${u === x ? ' selected' : ''}>${x}</option>`).join('')}</select>` : ''}</span>${c.type === 'proba' ? '<span class="ra-note">fraction, nombre décimal ou pourcentage</span>' : ''}</div>`;
}
/* Résultats lus : { ok, r } ; sinon le nom du premier champ vide ou illisible. */
function resultatsR() {
  const r = {};
  for (const c of RS.resultats) {
    if (c.quand && !c.quand(R.res)) continue;
    const v = R.res[c.id];
    if (v === undefined || v === '') return { manque: c };
    r[c.id] = c.type === 'choix' ? v : c.type === 'liste' ? Number(v) : nombreR(v, c.type === 'proba');
    if (r[c.id] === null) return { illisible: c };
    if (c.unites) { r[c.id + '_u'] = R.res[c.id + '_u']; if (!r[c.id + '_u']) return { unite: c }; }
  }
  return { r };
}
const VUES_R = [
  /* 1. Comprendre : un pari sans calcul, puis des questions d'idées, sans aucun nombre à trouver. */
  () => {
    const fixe = R.max > 0; let h = `<p>${ftx('Avant de calculer, prends le temps de voir ce qui se passe.')}</p>
      <div class="ra-bloc"><h3>Je parie !</h3><p class="ra-consigne">${ftx('Sans calculer, quelle réponse te paraît la bonne ? Ce pari ne compte pas : il garde la trace de ton intuition, et tu le retrouveras à la fin.')}</p>
      <div class="ra-opts deux">${RS.pari.o.map((t, i) => `<button class="opt${R.pari === i ? ' choisie' : fixe ? ' terne' : ''}" id="pari-${i}" data-ra="pari" data-v="${i}" aria-pressed="${R.pari === i}"${fixe ? ' disabled' : ''}><span class="contenu">${ftx(t)}</span></button>`).join('')}</div></div>`;
    if (R.pari < 0) return h;
    for (const q of RS.comprendre) { h += qcmR(q); if (!bonneR(q)) return h; }
    return h + suiteR('Représenter la situation');
  },
  /* 2. Représenter : un dessin à manipuler, puis une question qui le fait parler. */
  () => { const A = ATELIERS[RS.id], fini = A.fini(R.at); return A.html(R.at) + (fini ? qcmR(RS.lecture) : '') + (fini && bonneR(RS.lecture) ? suiteR('Choisir une démarche') : ''); },
  /* 3. Choisir : quatre démarches, dont deux mènent au bout. */
  () => {
    const d = demR(R.vue);
    return `<p>${ftx('Plusieurs chemins mènent à la réponse, mais pas tous. Lequel prends-tu ?')}</p><div class="ra-opts">${RS.demarches.map(x => `<button class="opt${R.vue === x.id ? (x.ok ? ' bonne' : ' fausse') : ''}" id="d-${x.id}" data-ra="dem" data-v="${x.id}"><span class="contenu"><strong>${ftx(x.t)}</strong><small>${ftx(x.s)}</small></span></button>`).join('')}</div>${d ? retourR(d.f, d.ok ? 1 : 0) : ''}${d && d.ok ? suiteR('Rédiger ma réponse') : ''}`;
  },
  /* 4. Rédiger : comme sur une copie ; des indices si l'on bloque ; les résultats à part. */
  () => {
    const d = demR(R.dem) || RS.demarches.find(x => x.ok);
    return `<p>${ftx("Écris comme sur ta copie : quelqu'un qui n'a pas fait l'exercice doit pouvoir te suivre. Au brevet, une piste inachevée compte aussi.")}</p>${RS.hypothese ? `<p class="ra-note">${ftx(RS.hypothese)}</p>` : ''}${RS.propriete ? retourR(RS.propriete, 2, 'Une propriété à ta disposition') : ''}
      <div class="ra-bloc"><label class="ra-consigne" for="t1">Ma réponse, rédigée</label><textarea id="t1" class="ra-ecrit" spellcheck="true" maxlength="4000">${echap(R.texte)}</textarea>
      <div class="ra-rang ra-signes" role="group" aria-label="Signes à insérer">${[...RS.symboles].map((c, i) => `<button class="btn" id="sy-${i}" data-ra="signe" data-v="${echap(c)}" aria-label="Insérer ${echap({ '√': 'racine carrée', '²': 'au carré' }[c] || c)}">${echap(c)}</button>`).join('')}</div>
      <p class="ra-sous">Pour démarrer une phrase :</p><div class="ra-rang">${RS.amorces.map((a, i) => `<button class="btn ra-amorce" id="am-${i}" data-ra="amorce" data-v="${i}">${ftx(a.replace(/[ ,:]+$/, '') + '…')}</button>`).join('')}</div>
      <label class="ra-coche"><input type="checkbox" id="ra-cahier"${R.cahier ? ' checked' : ''}><span>${ftx("J'ai rédigé dans mon cahier.")}</span></label>
      ${R.aide ? `<ol class="ra-aides">${d.aides.slice(0, R.aide).map(a => `<li>${ftx(a)}</li>`).join('')}</ol>` : ''}${R.aide < d.aides.length ? `<button class="btn" id="ra-aide" data-ra="aide">${ICONE.pouce}<span>${R.aide ? 'Un autre indice' : 'Je bloque : un indice'}</span></button>` : ''}</div>
      <div class="ra-bloc"><h3>Mes résultats</h3><p class="ra-note">${ftx('Le jeu peut les vérifier, mais pas ta rédaction : à l’étape suivante, c’est toi qui la reliras.')}</p><div class="ra-champs"${R.sansRes ? ' hidden' : ''}>${RS.resultats.map(champR).join('')}</div>
      <label class="ra-coche"><input type="checkbox" id="ra-sansres"${R.sansRes ? ' checked' : ''}><span>${ftx("Je n'ai pas encore trouvé.")}</span></label></div>
      <div id="ra-msg">${R.msg ? retourR(R.msg, 0) : ''}</div>${suiteR('Comparer avec d’autres copies')}`;
  },
  /* 5. Comparer : le résultat, une erreur au moins dans la copie d'un autre, les questions de Lina, la réécriture, et seulement alors une correction. */
  () => {
    const lu = resultatsR(), P = RS.pari;
    let h = `<p>${ftx('Le jeu vérifie tes résultats. Pour ta rédaction, la meilleure juge est une personne qui ne sait pas encore : ce sera Lina.')}</p>
      <div class="ra-bloc"><h3>Tes résultats</h3>${R.sansRes || !lu.r ? retourR("Tu n'as pas donné de résultat. Une piste inachevée rapporte aussi des points au brevet : regarde où d'autres se sont trompés, puis reprends ta copie.", 2) : RS.verdict(lu.r).map(([ton, t, c]) => retourR(c === undefined ? t : `${t} La copie ${'ABC'[c]} fait la même erreur.`, ton)).join('')}
      <div class="ra-pari${R.pari === P.juste ? ' gagne' : ''}"><p>${ftx(`Ton pari de départ : <strong>${P.o[R.pari]}</strong>. ${R.pari === P.juste ? 'Ton intuition voyait juste.' : 'Ton intuition voyait autre chose, et c’est cela qui est intéressant.'}`)}</p><p>${ftx(P.retour)}</p></div></div>`;
    h += blocCopies();
    if (!R.copFin && trouveesR() < RS.copies.length) return h;
    h += blocLina();
    if (R.li < R.file.length) return h;
    h += blocReecrire();
    if (!R.corr) return h;
    const m = R.mod || R.dem || Object.keys(RS.modeles)[0], T = texteR();
    return h + `<div class="ra-bloc" id="ra-corr"><h3>Une correction possible</h3><p>${ftx("Il y en a d'autres. Ne cherche pas les mêmes mots : cherche les mêmes idées.")}</p>
      <div class="ra-rang" role="group" aria-label="Démarche">${Object.entries(RS.modeles).map(([k, x]) => `<button class="opt ra-court${k === m ? ' choisie' : ''}" id="m-${k}" data-ra="mod" data-v="${k}" aria-pressed="${k === m}">${ftx(x.t)}</button>`).join('')}</div>
      <div class="ra-deux"><div><p class="ra-consigne">Ma copie</p><div class="ra-feuille ra-moi">${T.trim() ? echap(T) : R.cahier ? 'Elle est dans ton cahier : compare ligne à ligne.' : "Elle est vide pour l'instant."}</div></div>
      <div><p class="ra-consigne">${ftx('Une correction')}</p><div class="ra-feuille">${RS.modeles[m].l.map(([a, b]) => `<p><em>${ftx(a)}</em>${ftx(b)}</p>`).join('')}</div></div></div></div>${suiteR('Relever le Défi Feynman', 'Tu as compris ? Il reste une façon de le savoir : l’expliquer.')}`;
  },
  /* Défi Feynman, puis la variation, l'histoire et la copie à emporter. */
  () => {
    const F = RS.feynman, n = phrasesR(R.feyn).length, vus = interditsR(R.feyn);
    let h = `<p>${ftx("Le physicien Richard Feynman avait un test : redire ce que l'on vient d'apprendre sans employer le mot que l'on vient d'apprendre. Si l'on n'y arrive pas, on a retenu un nom, pas une idée.")}</p>${bulleR(F.q)}
      <div class="ra-bloc"><p class="ra-consigne">${ftx(`Réponds à Lina, qui est en 6e, en ${enLettres(PHRASES_MAX)} phrases au plus, sans les mots barrés.`)}</p>
      <ul class="ra-interdits" id="ra-interdits" aria-label="Mots interdits">${F.interdits.map(([m]) => `<li class="${vus.includes(m) ? 'vu' : ''}" data-mot="${echap(m)}"><s>${m}</s></li>`).join('')}</ul>`;
    if (!R.fait) return h + (R.voix
      ? `<p>${ftx("Trouve quelqu'un qui n'a pas fait l'exercice et explique-lui ta réponse à voix haute. Si l'on te pose une question, tu sauras quelle phrase refaire.")}</p><div class="ra-rang"><button class="btn primaire" id="ra-dit" data-ra="dit">C'est fait</button><button class="btn" id="ra-ecrire" data-ra="voix">Je préfère l'écrire</button></div></div>`
      : `<label class="sr" for="t3">Mon explication pour Lina</label><textarea id="t3" class="ra-ecrit court" spellcheck="true" maxlength="900">${echap(R.feyn)}</textarea><p class="ra-note" id="ra-compte">${compteR(n)}</p><div id="ra-msg">${R.feynMsg ? retourR(R.feynMsg, 0) : ''}</div>
      <div class="ra-rang"><button class="btn primaire" id="ra-envoyer" data-ra="envoyer">Envoyer à Lina</button><button class="btn" id="ra-voix" data-ra="voix">Je l'explique à voix haute</button></div></div>`);
    const A = ATELIERS[RS.id], E = RS.etsi, H = RS.histoire;
    h += `${R.feyn.trim() && !R.voix ? `<div class="ra-feuille ra-moi">${echap(R.feyn)}</div>` : ''}${retourR(R.voix ? "Si l'on t'a posé une question, c'est la bonne nouvelle du jour : tu sais quelle phrase refaire." : "C'est envoyé. Le jeu ne juge pas ton texte. Fais le vrai test : lis-le à voix haute à quelqu'un. Si l'on te pose une question, tu sauras quelle phrase refaire.", 1)}
      <details class="ra-exemple"><summary>Une explication possible</summary><p>${ftx(F.exemple)}</p></details></div>
      <div class="ra-bloc" id="ra-si"><h3>${ftx(E.q)}</h3><p>${ftx(E.consigne)}</p><div id="ra-si-zone">${A.siHtml(R.si)}</div>${A.siFini(R.si) ? retourR(E.bilan, 1) : ''}</div>
      <div class="ra-bloc"><h3>Le savais-tu ?</h3><p class="ra-consigne">${ftx(H.t)}</p>${H.p.map(p => `<p>${ftx(p)}</p>`).join('')}<p class="ra-note">${ftx(`Source : ${H.source}.`)}</p></div>
      <div class="ra-bloc"><h3>Garde ton travail</h3><p>${ftx("Rien de ce que tu as écrit n'est enregistré : tout disparaît quand tu fermes l'onglet. Si tu veux montrer ton travail à ton professeur, imprime-le : il sort sur une feuille à carreaux, avec une marge pour ses annotations. Tu peux aussi copier le texte.")}</p>
      <div class="ra-rang"><button class="btn" id="ra-imprimer" data-ra="imprimer">Imprimer</button><button class="btn" id="ra-copier" data-ra="copier">Copier le texte</button><span class="ra-note" id="ra-copie-ok" role="status"></span></div></div>
      <div class="ra-suite"><button class="btn" id="ra-neuf" data-ra="neuf">Recommencer</button><button class="btn primaire" id="ra-carte" data-ra="carte">Retour à la carte</button></div>`;
    return h;
  }
];

/* ---------- Copies d'élèves : chercher l'erreur dans trois copies, ou en lire une, déjà repérée et expliquée ---------- */
const trouveesR = () => RS.copies.filter((c, i) => R.cop[i] === c.err).length;
/* La copie qui fait la même erreur que l'élève, si le jeu l'a reconnue ; sinon undefined. */
const copieSemblableR = () => { const lu = resultatsR(); return R.sansRes || !lu.r ? undefined : RS.verdict(lu.r).map(v => v[2]).find(c => c !== undefined); };
function copieR(c, i) {
  const s = R.cop[i], ok = s === c.err, lue = i === R.copLue;
  return `<div class="ra-copie"><strong>${ftx(c.nom)}</strong>${c.l.map((l, j) => `<button class="opt${ok ? (j === c.err ? ' fausse' : ' vue') : s === j ? ' choisie' : ''}" id="c-${i}-${j}" data-ra="copie" data-i="${i}" data-v="${j}"${ok ? ' disabled' : ''}><span class="contenu">${ok && j === c.err ? '<span class="sr">Première erreur : </span>' : ''}${ftx(l)}</span></button>`).join('')}${s === undefined ? '' : ok ? retourR(c.e, lue ? 2 : 1, lue ? "Quelle est l'erreur ?" : "L'erreur est bien à cette ligne") : retourR(s < c.err ? `${c.juste[s]} Cherche plus bas.` : "Cette ligne découle d'une erreur déjà commise. Remonte dans la copie.", 2)}</div>`;
}
function blocCopies() {
  const bloc = (titre, texte, suite) => `<div class="ra-bloc" id="ra-copies"><h3>${titre}</h3><p>${ftx(texte)}</p>${suite}</div>`;
  const choix = (v, t, s) => `<button class="opt" id="ra-cop-${v}" data-ra="copies" data-v="${v}"><span class="contenu"><strong>${ftx(t)}</strong><small>${ftx(s)}</small></span></button>`;
  const autres = '<button class="btn" id="ra-cop-trois" data-ra="copies" data-v="trois">Chercher dans les deux autres copies</button>', finir = (t, cl = '') => `<button class="btn${cl}" id="ra-copfin" data-ra="copfin">${t}</button>`;
  /* Un brouillon commencé avant que ce choix n'existe garde ses trois copies. */
  const mode = R.copMode || (R.copFin || Object.keys(R.cop).length ? 'trois' : '');
  if (!mode) return bloc('Avant de relire ta copie', "Apprendre à voir une erreur dans la copie d'un autre, c'est s'entraîner à voir les siennes. Choisis ton chemin.",
    `<div class="ra-opts deux">${choix('trois', "Chercher l'erreur dans trois copies", 'À toi de trouver, dans chacune, la première ligne où se glisse une erreur.')}${choix('une', 'Lire une erreur classique', "Une seule copie, où l'erreur est déjà repérée et expliquée.")}</div>`);
  if (mode === 'une') return bloc('Une erreur classique', `${copieSemblableR() === R.copLue ? "C'est sans doute aussi la tienne." : 'On la rencontre souvent.'} La ligne encadrée est la première où se glisse une erreur.`,
    copieR(RS.copies[R.copLue], R.copLue) + (R.copFin ? `<div class="ra-rang">${autres}</div>` : `<p>${ftx('Cette erreur se trouve-t-elle dans ta copie ?')}</p><div class="ra-suite">${autres}${finir('Relire ma copie', ' primaire')}</div>`));
  const n = trouveesR(), reste = R.copFin || n === RS.copies.length ? '' : `<div class="ra-suite">${n ? finir('Passer à ma copie') : '<button class="btn" id="ra-cop-une" data-ra="copies" data-v="une">Lire plutôt une erreur classique</button>'}</div>`;
  return bloc('Trois copies, trois erreurs', 'Dans chaque copie, touche la première ligne où se glisse une erreur.', RS.copies.map(copieR).join('') + reste);
}

/* ---------- Lina lit la copie ---------- */
function blocLina() {
  const fini = R.li >= R.file.length, i = R.file[Math.min(R.li, R.file.length - 1)], q = RS.lina[i], a = R.lina[i], T = phrasesR(texteR()), cahier = R.cahier && !texteR().trim();
  const points = `<ol class="ra-points" aria-label="Questions de Lina">${RS.lina.map((x, k) => { const r = R.lina[k]; return `<li class="${r && r.ok === 1 ? 'oui' : r && r.ok === 0 ? 'non' : ''}${!fini && k === i ? ' ici' : ''}">${k + 1}<span class="sr">${r && r.ok === 1 ? ', ma copie répond' : r && r.ok === 0 ? ', à compléter' : ''}</span></li>`; }).join('')}</ol>`;
  let h = `<div class="ra-bloc" id="ra-lina"><h3>Lina lit ta copie</h3><p>${ftx("Elle est en 6e et n'a pas fait l'exercice. Elle va te poser cinq questions. Ta copie y répond-elle, avec des mots écrits, et non seulement dans ta tête ?")}</p>${points}`;
  if (fini) { const n = RS.lina.filter((x, k) => R.lina[k] && R.lina[k].ok === 1).length; return h + retourR(n === RS.lina.length ? "Ta copie répond à ses cinq questions. C'est le meilleur signe : elle se lit sans toi." : `Ta copie répond à ${n === 0 ? 'aucune de ses questions' : `${enLettres(n)} de ses questions`}. Pour les autres, il manque des mots : c'est réparable.`, n === RS.lina.length ? 1 : 2) + '</div>'; }
  h += `${bulleR(q.q)}<p class="ra-consigne">${ftx(cahier ? 'Cherche dans ton cahier la phrase qui lui répond, et souligne-la.' : 'Touche la phrase qui lui répond.')}</p>`;
  h += cahier ? '' : `<div class="ra-feuille ra-phrases">${T.map((p, k) => `<button class="opt${a && a.p === p ? ' choisie' : ''}" id="ph-${k}" data-ra="phrase" data-v="${k}" aria-pressed="${!!(a && a.p === p)}"><span class="contenu">${echap(p)}</span></button>`).join('') || `<p class="ra-note">Ta copie est vide pour l'instant.</p>`}</div>`;
  h += `<div class="ra-rang">${cahier ? `<button class="btn" id="ph-cahier" data-ra="phrase" data-v="cahier">Je l'ai soulignée</button>` : ''}<button class="btn" id="ph-non" data-ra="absente">Ma copie ne le dit pas</button></div>`;
  if (a) h += `${retourR(q.bon, 2, 'Ce que Lina a besoin de lire')}${a.ok === 0 ? `<div class="ra-rang"><button class="btn primaire" id="ph-suite" data-ra="linaSuite">${R.li < R.file.length - 1 ? 'Question suivante' : 'Voir le bilan'}</button></div>`
    : `<p class="ra-consigne">Ta phrase le dit-elle ?</p><div class="ra-rang"><button class="btn primaire" id="ph-oui" data-ra="juge" data-v="1">Oui, elle le dit</button><button class="btn" id="ph-incomplet" data-ra="juge" data-v="0">Non, je dois la compléter</button></div>`}`;
  return h + '</div>';
}
function blocReecrire() {
  const manque = RS.lina.map((q, k) => k).filter(k => !(R.lina[k] && R.lina[k].ok === 1)), cahier = R.cahier && !texteR().trim();
  if (!manque.length) return R.corr ? '' : `<div class="ra-suite"><button class="btn primaire" id="ra-voircorr" data-ra="corr">Voir une correction possible</button></div>`;
  return `<div class="ra-bloc" id="ra-reecrire"><h3>Améliore ta copie</h3><p>${ftx('Voici ce qui manque à Lina. Ajoute-le avec tes mots, à la bonne place.')}</p><ul class="ra-aides">${manque.map(k => `<li>${ftx(RS.lina[k].conseil)}</li>`).join('')}</ul>
    ${cahier ? `<p>${ftx('Complète ton cahier, puis reviens ici.')}</p>` : `<label class="ra-consigne" for="t2">Ma nouvelle version</label><textarea id="t2" class="ra-ecrit" spellcheck="true" maxlength="4000">${echap(texteR())}</textarea>`}
    <div class="ra-rang"><button class="btn primaire" id="ra-relit" data-ra="relit">C'est fait : Lina relit</button>${R.corr ? '' : '<button class="btn" id="ra-voircorr" data-ra="corr">Voir une correction possible</button>'}</div></div>`;
}

/* ---------- Défi Feynman ---------- */
const interditsR = t => { const s = sansAccents(t); return RS.feynman.interdits.filter(([, re]) => re.test(s)).map(([m]) => m); };
const compteR = n => ftx(`${n} phrase${pl(n)} sur ${PHRASES_MAX}`);
function finirR() {
  R.fait = true; R.feynMsg = ''; relire();
  S.raison[RS.id] = { faite: true, date: Date.now() }; sauver(); Son.relique();
  rendreR(); direR(dernierRetour());
  setTimeout(() => gerbeSur($('#ra-e-5'), { n: 40 }), 60);
}

/* ---------- À emporter : impression et copie ---------- */
/* Avec les questions de Lina : le professeur voit comment l'élève a jugé sa copie. */
const bilanLinaR = () => RS.lina.map((q, k) => [`« ${q.q} »`, R.lina[k] && R.lina[k].ok]).filter(([, ok]) => ok >= 0).map(([q, ok]) => [q, ok ? 'Ma copie répond.' : 'Je dois compléter ma copie.']);
const textesR = () => [['Mon pari', brut(RS.pari.o[R.pari] || '')], ['Ma réponse', texteR().trim() || (R.cahier ? 'Rédigée dans mon cahier.' : '')], ["Les questions de Lina, d'après moi", bilanLinaR().map(([q, x]) => `${brut(ftx(q))} ${x}`).join('\n')], ['Mon explication pour Lina', R.voix ? 'Donnée à voix haute.' : R.feyn.trim()]];
/* La feuille imprimée ressemble à une copie : petits carreaux, marge à gauche pour le professeur (style.css). */
const CARREAUX = [37, 54]; // une page A4, marges de l'imprimante déduites (@page)
/* Chaque pointillé, aussi large que la page, dessine toutes les lignes d'une direction ; puis la marge, à six carreaux du bord. */
const FEUILLE = (([l, h]) => `<svg class="ra-imp-feuille" viewBox="0 0 ${l} ${h}" preserveAspectRatio="xMinYMin slice" aria-hidden="true"><path class="ligne" stroke-width="${l}" d="M${l / 2} 0V${h}"/><path class="ligne" stroke-width="${h}" d="M0 ${h / 2}H${l}"/><path class="marge" d="M6 0V${h}"/></svg>`)(CARREAUX);
function preparerImpression() {
  const z = $('#ra-impression'), deux = (a, b = '') => `<p class="ra-imp-deux"><span>${a}</span><span>${b}</span></p>`;
  const bloc = (nom, titre, corps) => (corps ? `<div class="ra-imp-bloc ra-imp-${nom}"><h2>${ftx(titre)}</h2>${corps}</div>` : ''), texte = x => (x ? `<p class="ra-imp-texte">${echap(x)}</p>` : '');
  const [pari, reponse, , explication] = textesR();
  /* Un élément fixe se répète sur chaque page imprimée, sauf dans Safari : il lui faut une feuille par page, l'une sous l'autre. Celles qui dépassent le texte ne s'impriment pas. */
  const feuilles = /AppleWebKit(?!.*Chrom)/.test(navigator.userAgent) ? 12 : 1;
  z.innerHTML = `${FEUILLE.repeat(feuilles)}${deux(`Nom : ${echap(S.nom)}`, dateLongue(Date.now()))}${deux('Classe :')}<h1>${ftx(RS.titre)}</h1>
    <div class="ra-imp-enonce">${[...RS.enonce, `<strong>${RS.question}</strong>`, RS.hypothese, RS.propriete].filter(Boolean).map(x => `<p>${ftx(x)}</p>`).join('')}</div>
    ${bloc('pari', pari[0], texte(pari[1]))}${bloc('reponse', reponse[0], texte(reponse[1]))}${bloc('bilan', "Les questions de Lina, d'après moi", bilanLinaR().map(([q, x]) => deux(ftx(q), ftx(x))).join(''))}${bloc('explication', explication[0], texte(explication[1]))}
    <p class="ra-imp-pied">La Route du Brevet, mode Raisonnement</p>`;
  $$('.ra-imp-feuille', z).forEach((f, k) => { f.style.top = `${100 * k}%`; });
}
async function copierR() {
  const t = `${RS.titre}\n${brut(RS.question)}\n\n${textesR().filter(x => x[1]).map(([a, b]) => `${a}\n${b}`).join('\n\n')}`;
  let ok = true; try { await navigator.clipboard.writeText(t); } catch (e) { ok = false; }
  $('#ra-copie-ok').textContent = ok ? 'Texte copié.' : 'La copie est bloquée par ce navigateur : utilise Imprimer.';
}
/* Insère un texte à la place du curseur. */
function insererR(id, x, ligne) {
  const t = $(id), n = t.selectionStart, av = t.value.slice(0, n), sep = ligne && av && !/\n$/.test(av) ? '\n' : '', pos = n + sep.length + x.length;
  t.value = av + sep + x + t.value.slice(t.selectionEnd); t.focus({ preventScroll: true }); t.setSelectionRange(pos, pos);
  t.dispatchEvent(new Event('input', { bubbles: true }));
}
const voirR = sel => { const e = $(sel), b = $('#raison'); if (e) b.scrollTo({ top: b.scrollTop + e.getBoundingClientRect().top - b.getBoundingClientRect().top - ($('.ra-route').offsetHeight + 12), behavior: reduit() ? 'auto' : 'smooth' }); };
/* Mène à un bloc qui vient d'apparaître : à l'écran, et au clavier par son titre. */
const menerR = sel => { voirR(sel); const h = $(`${sel} h3`); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

/* ---------- Gestes ---------- */
const FAIRE_R = {
  aller: d => { R.e = +d.v; rendreR(true); },
  suite() {
    if (R.e === 3) {
      const lu = resultatsR(), c = lu.manque || lu.illisible || lu.unite;
      R.msg = R.texte.trim().length < TEXTE_MIN && !R.cahier ? 'Ta réponse est encore trop courte pour être comparée. Écris au moins deux phrases, même incomplètes, ou coche la case si tu as rédigé dans ton cahier.'
        : R.sansRes || lu.r ? '' : lu.unite ? "Choisis l'unité de ton résultat : un nombre sans unité ne veut rien dire." : lu.illisible ? `Je ne sais pas lire « ${echap(R.res[c.id])} ». Écris seulement un nombre.` : 'Il manque un résultat. Donne-le, ou coche « Je n’ai pas encore trouvé ».';
      if (R.msg) { rendreR(); direR($('#ra-msg')); voirR('#ra-msg'); return; }
      /* Copie modifiée depuis la dernière lecture : Lina la relit en entier. */
      if (R.lu.length && R.lu[0] !== R.texte) Object.assign(R, { file: [0, 1, 2, 3, 4], li: 0, lina: {}, texte2: '', corr: false });
      R.lu = [R.texte];
    }
    R.e++; R.max = Math.max(R.max, R.e); Son.etape(); rendreR(true);
  },
  plier() { plierR(!$('#ra-sit').classList.contains('plie')); },
  pari: d => { R.pari = +d.v; Son.clic(); rendreR(); },
  qcm(d) { R.q[d.q] = +d.v; const q = [...RS.comprendre, RS.lecture].find(x => x.id === d.q); if (q.o[+d.v][2]) Son.bon(); else Son.refus(); rendreR(); direR(dernierRetour($(`#q-${d.q}-0`).closest('.ra-bloc'))); },
  dem(d) { const x = demR(d.v); R.vue = x.id; if (x.ok && R.dem !== x.id) { R.dem = x.id; R.aide = 0; R.mod = ''; } if (x.ok) Son.bon(); else Son.refus(); rendreR(); direR(dernierRetour()); },
  signe: d => insererR('#t1', d.v),
  amorce: d => insererR('#t1', RS.amorces[+d.v], true),
  aide() { R.aide++; rendreR(); direR($$('.ra-aides li').pop()); },
  res(d) { R.res[d.c] = d.v; R.msg = ''; rendreR(); },
  copie(d) { const c = RS.copies[+d.i]; R.cop[d.i] = +d.v; if (+d.v === c.err) Son.bon(); else Son.refus(); rendreR(); direR(dernierRetour($(`#c-${d.i}-0`).parentElement)); },
  copies(d) {
    R.copMode = d.v;
    if (d.v === 'une') { R.copLue = copieSemblableR() ?? RS.classique; R.cop[R.copLue] = RS.copies[R.copLue].err; }
    rendreR(); menerR('#ra-copies');
  },
  copfin() { R.copFin = true; rendreR(); menerR('#ra-lina'); },
  phrase(d) { const i = R.file[R.li]; R.lina[i] = { p: d.v === 'cahier' ? '' : phrasesR(texteR())[+d.v], ok: -1 }; rendreR(); direR(dernierRetour($('#ra-lina'))); },
  absente() { const i = R.file[R.li]; R.lina[i] = { p: '', ok: 0 }; rendreR(); direR(dernierRetour($('#ra-lina'))); },
  juge(d) { R.lina[R.file[R.li]].ok = +d.v; if (+d.v) Son.bon(); this.linaSuite(); },
  linaSuite() { R.li++; rendreR(); menerR('#ra-lina'); if (R.li < R.file.length) annoncer(brut(RS.lina[R.file[R.li]].q)); else direR(dernierRetour($('#ra-lina'))); },
  relit() { R.file = RS.lina.map((q, k) => k).filter(k => !(R.lina[k] && R.lina[k].ok === 1)); R.li = 0; for (const k of R.file) delete R.lina[k]; rendreR(); menerR('#ra-lina'); },
  corr() { R.corr = true; rendreR(); menerR('#ra-corr'); },
  mod: d => { R.mod = d.v; rendreR(); },
  voix() { R.voix = !R.voix; R.feynMsg = ''; rendreR(); },
  dit: () => finirR(),
  envoyer() {
    const vus = interditsR(R.feyn), n = phrasesR(R.feyn).length, mots = (R.feyn.match(/[\p{L}\d]+/gu) || []).length;
    R.feynMsg = mots < 8 ? 'Écris au moins une vraie phrase : Lina attend.' : vus.length ? `Lina ne connaît pas ${vus.length > 1 ? 'ces mots' : 'ce mot'} : ${vus.map(m => `« ${m} »`).join(', ')}. Que veux-tu dire, avec des mots de tous les jours ?` : n > PHRASES_MAX ? `Tu as écrit ${enLettres(n)} phrases. Garde les ${enLettres(PHRASES_MAX)} plus utiles.` : '';
    if (R.feynMsg) { Son.refus(); rendreR(); direR($('#ra-msg')); } else finirR();
  },
  imprimer() { preparerImpression(); window.print(); },
  copier: () => copierR(),
  carte: () => afficherCarte(),
  neuf() { ouvrirModale(`<h2 id="modale-titre">Recommencer ?</h2><p>${ftx('Ce que tu as écrit pour cette situation sera effacé.')}</p><div class="actions"><button class="btn primaire" data-act="non">Garder mon travail</button><button class="btn danger" data-act="oui">Recommencer</button></div>`, act => { fermerModale(); if (act === 'oui') { R = R0(RS); rendreR(true); } }); }
};
function brancherR() {
  const z = $('#raison');
  z.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || !R) return;
    if (b.dataset.ra) FAIRE_R[b.dataset.ra](b.dataset);
    else if (b.dataset.at) { const A = ATELIERS[RS.id], avant = A.fini(R.at); A.faire(b.dataset.at, b.dataset, R.at); if (!avant && A.fini(R.at)) Son.etape(); else Son.touche(); rendreR(); direR(dernierRetour() || $('#at-consigne')); }
    else if (b.dataset.si) {
      const A = ATELIERS[RS.id], avant = A.siFini(R.si); A.siFaire(b.dataset.si, b.dataset, R.si); Son.touche();
      if (!avant && A.siFini(R.si)) Son.etape(); rendreR(); direR(!avant && A.siFini(R.si) ? dernierRetour($('#ra-si')) : null);
    }
  });
  z.addEventListener('input', e => {
    const t = e.target; if (!R) return;
    if (t.id === 't1') R.texte = t.value; else if (t.id === 't2') R.texte2 = t.value;
    else if (t.id === 't3') { R.feyn = t.value; const v = interditsR(t.value); $$('#ra-interdits li').forEach(l => l.classList.toggle('vu', v.includes(l.dataset.mot))); $('#ra-compte').innerHTML = compteR(phrasesR(t.value).length); if (R.feynMsg) { R.feynMsg = ''; $('#ra-msg').innerHTML = ''; } }
    else if (t.id === 'ra-cahier') R.cahier = t.checked; else if (t.id === 'ra-sansres') { R.sansRes = t.checked; $('.ra-champs').hidden = t.checked; }
    else if (t.dataset.c) R.res[t.dataset.c] = t.value; else return;
    if (R.msg && $('#ra-msg')) { R.msg = ''; $('#ra-msg').innerHTML = ''; } garderR();
  });
  /* Imprimer depuis le menu du navigateur donne la même feuille que le bouton. */
  window.addEventListener('beforeprint', () => { if (ecranActif === 'raison' && R) preparerImpression(); });
  let larg = innerWidth, t = 0;
  window.addEventListener('resize', () => { if (innerWidth === larg) return; larg = innerWidth; clearTimeout(t); t = setTimeout(() => { if (ecranActif === 'raison' && R && R.e === 1) ATELIERS[RS.id].dessin($('#ra-etape'), R.at); }, 120); });
}
