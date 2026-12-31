/* ===================== Garder sa partie (3/3) : écrans =====================
   Les fonctions du moteur sont enveloppées, jamais récrites : d'autres couches peuvent les envelopper aussi. Chargé avant m4-interface.js,
   qui lance le jeu. Codes : codes.js. */
const PARTIE_LIEN = '#partie=';
const codeActuel = () => codeCourt(S, ORDRE);
const partieVide = s => !Object.values(s.etapes).some(e => e.faite) && !s.serie.n && !s.blancs.length;
const avecPartie = (s, f) => { const garde = S; S = s; try { return f(); } finally { S = garde; } };
const resumePartie = s => avecPartie(s, () => { const e = totalEtoiles(), r = nbReliques(), n = S.serie.n; return `${e} étoile${pl(e)}, ${r} relique${pl(r)}${n ? `, série de ${n} jour${pl(n)}` : ''}`; });
const codeHTML = code => `<span class="p-code" translate="no">${code.match(/.{4}/g).map(x => `<span>${x}</span>`).join('<span class="p-tiret">-</span>')}</span>`;
const lienPartie = () => location.origin + location.pathname + PARTIE_LIEN + codeLong(S, ORDRE, Date.now());
function qrPartie() {
  const lien = lienPartie(), coupe = lien.indexOf(PARTIE_LIEN) + PARTIE_LIEN.length, g = qrCarres(lien.slice(0, coupe), lien.slice(coupe)); if (!g) return '';
  const N = g.length + 8; let d = ''; g.forEach((ligne, y) => ligne.forEach((b, x) => { if (b) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="p-qr" viewBox="0 0 ${N} ${N}" role="img" aria-label="QR code de ta partie" shape-rendering="crispEdges"><path d="M0 0H${N}V${N}H0Z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
async function copierPartie(texte, dit) {
  let ok = true; try { await navigator.clipboard.writeText(texte); } catch (e) { ok = false; }
  const p = $('#p-copie'); if (p) p.textContent = ok ? dit : 'La copie est bloquée par ce navigateur : recopie le code, ou scanne le QR code.';
}

function modalePartie() {
  relire(); if (partieVide(S)) return modaleReprise();
  ouvrirModale(`<h2 id="modale-titre">Garder ma partie</h2>
    <p>${fmt("Ta partie reste sur cet appareil. Avec ce code, tu la retrouves sur un autre, ou si ton navigateur l'efface : Safari peut le faire après une semaine sans jouer.")}</p>
    <p class="p-boite">${codeHTML(codeActuel())}</p>
    <p>${fmt('Note-le dans ton cahier. Il change quand tu progresses : garde le dernier. Il contient tes étoiles, tes reliques et ta série de jours, jamais ton nom.')}</p>
    <details class="p-qr-bloc"><summary>Changer d’appareil avec un QR code</summary>
      <p>${fmt("Scanne-le avec l'autre appareil. Il transmet aussi tes révisions et tes derniers brevets blancs.")}</p>${qrPartie()}
      <button class="btn" data-act="lien">Copier le lien</button></details>
    <p class="p-copie" id="p-copie" role="status"></p>
    <div class="actions"><button class="btn primaire" data-act="copier">Copier le code</button><button class="btn" data-act="reprise">J’ai déjà un code</button><button class="btn" data-act="fermer">Fermer</button></div>`, act => {
    if (act === 'copier') return copierPartie(parQuatre(codeActuel()), 'Code copié.');
    if (act === 'lien') return copierPartie(lienPartie(), 'Lien copié.');
    fermerModale(); if (act === 'reprise') modaleReprise();
  });
}

const MOTIFS_CODE = {
  lettres: 'Un code ne contient ni 0, ni 1, ni les lettres O et I. Relis ces caractères.',
  longueur: 'Il manque des caractères, ou il y en a trop : un code se lit par groupes de quatre.',
  faute: 'Ce code contient une erreur. Relis-le groupe par groupe, en vérifiant surtout 2 et Z, 5 et S, 8 et B, U et V.',
  edition: "Ce code vient d'une autre version du jeu. Ouvre-la pour l'utiliser.",
  recent: 'Ce code vient d’une version plus récente du jeu. Recharge la page, puis essaie de nouveau.'
};
const motifCode = e => MOTIFS_CODE[e.motif] || MOTIFS_CODE.faute;
function modaleReprise(texte = '', erreur = '') {
  ouvrirModale(`<h2 id="modale-titre">Reprendre avec un code</h2><p>${fmt('Écris le code noté la dernière fois. Majuscules et tirets sont facultatifs.')}</p>
    <label class="champ-nom"><span>Ton code</span><input id="p-saisie" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="p-erreur" value="${echap(texte)}"></label>
    <p class="p-erreur" id="p-erreur" role="alert"></p>
    <div class="actions"><button class="btn primaire" data-act="lire">Continuer</button><button class="btn" data-act="non">Annuler</button></div>`, act => {
    if (act === 'lire') return lireSaisie(); fermerModale();
  });
  const i = $('#p-saisie'); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); lireSaisie(); } });
  if (erreur) direErreur(erreur);
  setTimeout(() => { if (document.contains(i)) i.focus({ preventScroll: true }); }, 60);
}
function direErreur(texte) { $('#p-erreur').innerHTML = fmt(texte); $('#p-saisie').setAttribute('aria-invalid', 'true'); }
function lireSaisie() {
  let r; try { r = lireCode($('#p-saisie').value, ORDRE, Date.now()); } catch (e) { direErreur(motifCode(e)); $('#p-saisie').focus({ preventScroll: true }); return; }
  fermerModale(); proposerPartie(r);
}

const VIDE = () => { const z = ETAT0(); for (const k of ['univers', 'nom', 'son', 'chrono', 'confort', 'tiers', 'clavierAppareil', 'anime']) if (k in S) z[k] = S[k]; return z; };
const saine = s => validerEtat(s, { univers: Object.keys(UNIVERS), mondes: MONDES.map(m => m.id) });
/* Un appareil peut servir à deux élèves : on montre les deux parties avant de les réunir ou d'en remplacer une. */
function proposerPartie(r) {
  relire();
  const lue = saine(reunir(VIDE(), r)), reunie = saine(reunir(S, r)), vide = partieVide(S), rien = !vide && JSON.stringify(reunie) === JSON.stringify(saine(S));
  const actions = rien ? '<button class="btn primaire" data-act="non">Fermer</button>'
    : vide ? '<button class="btn primaire" data-act="reunir">Reprendre cette partie</button><button class="btn" data-act="non">Annuler</button>'
      : '<button class="btn primaire" data-act="reunir">C’est moi : réunir les deux</button><button class="btn danger" data-act="remplacer">Remplacer celle de l’appareil</button><button class="btn" data-act="non">Annuler</button>';
  ouvrirModale(`<h2 id="modale-titre">${rien ? 'Tu as déjà tout' : 'Reprendre cette partie ?'}</h2>
    <ul class="p-parties"><li><strong>Dans le code</strong><span>${fmt(resumePartie(lue))}</span></li>${vide ? '' : `<li><strong>Sur cet appareil</strong><span>${fmt(resumePartie(S))}</span></li>`}</ul>
    ${rien ? `<p>${fmt('La partie de cet appareil contient déjà tous les résultats de ce code.')}</p>` : vide ? '' : `<p>${fmt("Si les deux parties sont à toi, réunis-les : le meilleur résultat de chaque étape est gardé. Si celle de l'appareil est à quelqu'un d'autre, note d'abord son code : la remplacer l'efface.")}</p>
    <p>${fmt("Code de la partie de l'appareil :")} ${codeHTML(codeActuel())}</p>`}
    <div class="actions">${actions}</div>`, act => {
    fermerModale(); if (act !== 'reunir' && act !== 'remplacer') return;
    relire(); const seule = act === 'remplacer';
    S = saine(reunir(seule ? VIDE() : S, r)); if (seule) { S.nom = ''; oublierR(); oublierCopie(); $('#acc-nom').value = ''; }
    S.vu = S.vu || !vide; codeMontre = codeActuel(); sauver(); vue = 'route'; afficherCarte(); majAccueil(); majHUD(); toast('Ta partie est de retour.');
  });
}

/* Lien ouvert ou QR code scanné. La partie est après le « # », que le navigateur n'envoie jamais au site ; elle est aussitôt retirée de l'adresse. */
let lienRecu = '';
function relever() {
  if (!location.hash.startsWith(PARTIE_LIEN)) return false;
  lienRecu = location.hash; history.replaceState(history.state, '', location.pathname + location.search); return true;
}
/* On attend que l'écran soit libre : une épreuve interrompue se propose d'abord. */
function ouvrirLien() {
  if (!lienRecu || partie || ecranActif !== 'carte' || !$('#modale').hidden) return;
  const texte = lienRecu; lienRecu = '';
  try { proposerPartie(lireCode(texte, ORDRE, Date.now())); } catch (e) { if (!(e instanceof CodeErreur)) throw e; modaleReprise('', 'Ce lien est incomplet ou abîmé. Écris plutôt le code court.'); }
}
relever(); setTimeout(ouvrirLien, 0);
/* Le lien ouvert dans un onglet où le jeu tourne déjà : sans cela, le moteur y verrait la touche Retour. */
window.addEventListener('popstate', e => { if (relever()) { e.stopImmediatePropagation(); sentinelle = !!(history.state && history.state.jeu); ouvrirLien(); } });

/* ---------- Où le code apparaît ---------- */
let codeMontre = codeActuel();
/* Fin d'étape, de défi ou d'énigmes du jour : seulement si le code a changé. */
function signalerCode() {
  const code = codeActuel(); if (code === codeMontre) return; codeMontre = code;
  $('#modale-boite .res .actions')?.insertAdjacentHTML('beforebegin', `<p class="res-code">${fmt('Nouveau code de sauvegarde :')} ${codeHTML(code)}</p>`);
}
const fermerModaleSansLien = fermerModale, afficherCarteSansLien = afficherCarte, modaleResultatSansCode = modaleResultat, modaleJourSansCode = modaleJour, afficherJournalSansCode = afficherJournal, modaleReglagesSansCode = modaleReglages, modaleAideSansCode = modaleAide;
fermerModale = () => { fermerModaleSansLien(); if (lienRecu) setTimeout(ouvrirLien, 0); };
afficherCarte = () => { afficherCarteSansLien(); if (lienRecu) setTimeout(ouvrirLien, 0); };
modaleResultat = r => { modaleResultatSansCode(r); if (r.reussi) signalerCode(); };
modaleJour = r => { modaleJourSansCode(r); signalerCode(); };
afficherJournal = () => {
  afficherJournalSansCode(); const vide = partieVide(S); if (!vide) codeMontre = codeActuel();
  $('#journal').insertAdjacentHTML('beforeend', `<section class="j-carte j-partie"><h3>${fmt('Garder ma partie')}</h3>${vide ? `<p>${fmt('Ton code de sauvegarde apparaîtra ici après ta première étape réussie.')}</p>` : `<p>${fmt('Ton code de sauvegarde, à noter dans ton cahier :')}</p><p class="p-boite">${codeHTML(codeActuel())}</p>`}
    <div class="j-actions">${vide ? '' : '<button class="btn" data-partie="garder">QR code et explications</button>'}<button class="btn" data-partie="reprendre">Reprendre avec un code</button></div></section>`);
  $('#journal .j-partie').addEventListener('click', e => { const b = e.target.closest('[data-partie]'); if (b) { if (b.dataset.partie === 'garder') modalePartie(); else modaleReprise(); } });
};
modaleReglages = () => {
  modaleReglagesSansCode(); if (partie) return;
  const b = document.createElement('button'); b.className = 'btn'; b.dataset.partie = 'garder'; b.textContent = 'Garder ma partie';
  b.addEventListener('click', e => { e.stopPropagation(); fermerModale(); modalePartie(); });
  $('#modale-boite .actions .danger').before(b);
};
modaleAide = () => { modaleAideSansCode(); $('#modale-boite .aide').insertAdjacentHTML('beforeend', `<li>${fmt(`Pour changer d'appareil sans rien perdre, ouvre « Garder ma partie » dans les réglages ou dans le ${U().journal.toLowerCase()} : un code de quelques lettres y contient ta progression.`)}</li>`); };
$('#b-aide').insertAdjacentHTML('afterend', '<button class="btn lien" id="b-reprise">Reprendre avec un code</button>');
$('#b-reprise').addEventListener('click', () => modaleReprise());
