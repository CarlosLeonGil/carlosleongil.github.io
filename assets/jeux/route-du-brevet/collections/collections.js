/* ===================== Collections : un objet par étape, propre à chaque ambiance =====================
   Les étoiles mesurent la réussite ; l'objet la montre. Il apparaît quand l'étape est franchie et change d'aspect avec le meilleur résultat : une, deux ou trois étoiles.
   Rien n'est enregistré en plus : tout se lit dans la sauvegarde, donc un élève qui a déjà joué retrouve ses objets.
   Un univers absent de COLLECTIONS garde l'affichage du moteur. Pour en ajouter un : une entrée ici, ses objets et ses dessins dans un fichier à part.
   Les fonctions du moteur sont enveloppées, jamais récrites : une autre couche (un univers, par exemple) peut les envelopper aussi. */
const COLLECTIONS = {
  archipel: {
    ...COLLECTION_ARCHIPEL, mot: 'Pierre', titre: 'La couronne des dix-huit pierres', etats: ['', 'dans sa roche', 'polie', 'sertie'],
    presentation: "Chaque île cache une pierre qui a un secret mathématique. Une étoile la trouve, deux la polissent, trois la sertissent d'or. Les reliques prennent place au sommet.",
    trouvee: 'Nouvelle pierre', suite: ['', 'Deux étoiles pour la polir, trois pour la sertir.', 'Trois étoiles pour la sertir.', '']
  },
  galaxie: {
    ...COLLECTION_GALAXIE, mot: 'Segment', titre: 'Le miroir aux dix-huit segments', etats: ['', 'brut', 'poli', 'doré'],
    presentation: "Comme le télescope James Webb, ton miroir a dix-huit segments de béryllium. Une étoile apporte le segment brut, deux le polissent, trois le couvrent d'or.",
    trouvee: 'Nouveau segment', suite: ['', 'Deux étoiles pour le polir, trois pour le dorer.', 'Trois étoiles pour le dorer.', '']
  }
};
const collection = () => COLLECTIONS[S.univers];
const etatObjet = id => { const p = progE(id); return p.faite ? Math.min(3, Math.max(1, p.etoiles)) : 0; };
const nomEtat = (c, n) => `${c.mot.toLowerCase()} ${c.etats[n]}`; // « pierre polie » : l'accord se fait avec le mot, pas avec le nom (un rubis, une opale)
const svgObjet = (c, id, etat) => `<svg class="objet" viewBox="-51 -51 102 102" aria-hidden="true">${c.dessin(id, etat)}</svg>`;

const ouvrirFicheSansObjet = ouvrirFiche;
ouvrirFiche = (id, silence) => {
  ouvrirFicheSansObjet(id, silence); const c = collection(), o = c && c.objets[id]; if (!o || !jouable(etape(id))) return;
  const n = etatObjet(id), f = $('#fiche');
  if (n) { const sceau = $('.fiche-sceau', f); sceau.classList.add('avec-objet'); sceau.innerHTML = svgObjet(c, id, n); }
  $('.fiche-actions', f).insertAdjacentHTML('beforebegin', `<p class="fiche-info fiche-objet"><span class="etiq">${c.mot} :</span> ${fmt(n ? `${o.nom} (${nomEtat(c, n)}). ${c.suite[n]}` : 'à découvrir')}</p>`);
};

/* L'état d'avant la partie : c'est lui qui dit si l'objet est nouveau ou s'il vient de changer. */
const enregistrerSansObjet = enregistrer;
enregistrer = p => { const avant = p.mode === 'etape' ? etatObjet(p.id) : 0; return Object.assign(enregistrerSansObjet(p), { objetAvant: avant }); };
const modaleResultatSansObjet = modaleResultat;
modaleResultat = r => {
  modaleResultatSansObjet(r); const c = collection(), o = c && r.reussi && r.mode === 'etape' && c.objets[r.id]; if (!o) return;
  const n = etatObjet(r.id), medaille = $('#modale-boite .res-medaille');
  medaille.classList.add('avec-objet'); medaille.innerHTML = svgObjet(c, r.id, n);
  const titre = r.objetAvant === 0 ? `${c.trouvee} : ${o.nom}` : n > r.objetAvant ? `${o.nom} : ${nomEtat(c, n)} !` : `${o.nom} : ${nomEtat(c, n)}`;
  $('#modale-boite .res-etoiles').insertAdjacentHTML('afterend', `<div class="res-objet"><p><strong>${fmt(titre)}</strong></p>${r.objetAvant === 0 ? `<p>${fmt(o.texte)}</p>` : ''}${c.suite[n] ? `<p class="res-suite">${fmt(c.suite[n])}</p>` : ''}</div>`);
};

function collectionHTML(c) {
  const mondes = MONDES.map(m => ({ id: m.id, etapes: m.etapes.map(e => e.id), relique: progM(m.id).relique, glyphe: glyphe(m.glyphe) })), ids = mondes.flatMap(m => m.etapes);
  const total = ids.length, eus = ids.filter(etatObjet).length, finis = ids.filter(id => etatObjet(id) === 3).length, mot = c.mot.toLowerCase();
  const carte = id => {
    const o = c.objets[id], n = etatObjet(id);
    return n ? `<li class="objet-carte"><details><summary>${svgObjet(c, id, n)}<span class="objet-nom">${fmt(o.nom)}</span><span class="objet-etat">${fmt(nomEtat(c, n))}</span></summary><p>${fmt(o.texte)}</p><p class="objet-source">${fmt(`Source : ${o.source}.`)}</p>${c.suite[n] ? `<p class="objet-suite">${fmt(c.suite[n])}</p>` : ''}</details></li>`
      : `<li class="objet-carte cachee">${svgObjet(c, id, 0)}<span class="objet-nom">${fmt(etape(id).titre)}</span><span class="objet-etat">${fmt('à découvrir')}</span></li>`;
  };
  return `<section class="j-carte j-collection"><h3>${fmt(c.titre)}</h3><p>${fmt(c.presentation)}</p>
    <p class="collection-compte">${fmt(`${c.mot}${pl(total)} : ${eus} sur ${total}, dont ${finis} ${c.etats[3]}${pl(finis)}.`)}</p>
    <div class="collection-ensemble" data-univers="${S.univers}">${c.ensemble(mondes, etatObjet)}</div>
    <ul class="collection-liste" aria-label="${mot}${pl(total)}">${ids.map(carte).join('')}</ul></section>`;
}
const afficherJournalSansObjet = afficherJournal;
afficherJournal = () => { afficherJournalSansObjet(); const c = collection(); if (c) $('#journal .j-progres').insertAdjacentHTML('beforebegin', collectionHTML(c)); };
