/* ===================== Garder sa partie : ordre des champs du code, édition française =====================
   Un code rangé dans un cahier se lit d'après cet ordre : ne jamais déplacer, renommer ni retirer un nom, même celui d'une question
   supprimée. Un nouveau nom s'ajoute à la fin de sa liste. t_partie.mjs compare ces listes au contenu du jeu et écrit ce qui manque.
   lettre : l'édition, première lettre du code (B : brevet). Une autre édition en prend une autre, avec ses propres listes. */
const ORDRE = {
  lettre: 'B',
  // e : étape, m : monde, r : problème rédigé
  resultats: 'e:relatifs e:fractions e:puissances e:arithmetique e:expressions e:programmes e:scratch e:pourcentages e:fonctions e:graphiques e:statistiques e:probabilites e:droites e:pythagore e:thales e:agrandissements e:trigonometrie e:transformations m:nombres m:litteral m:proportions m:hasard m:geometrie r:milliard r:euler r:bougie r:leibniz r:phare'.split(' '),
  // générateurs et questions fixes suivis par la révision espacée
  suivis: [
    'rel.somme rel.produit rel.priorites rel.ordre nom.droite fixe:relatifs:1 fixe:relatifs:2 fixe:relatifs:3 fixe:relatifs:4 rel.enquete plus:relatifs:5',
    'frac.somme frac.produit frac.quotient frac.simplifier frac.quantite frac.priorite frac.decimale frac.ordre frac.ecritures fixe:fractions:1 fixe:fractions:2 fixe:fractions:3 frac.reste plus:fractions:4',
    'pui.dix pui.sci pui.sci.produit pui.valeur fixe:puissances:1 fixe:puissances:2 fixe:puissances:3 fixe:puissances:4 fixe:puissances:5 fixe:puissances:6 fixe:puissances:7 fixe:puissances:8 fixe:puissances:9 fixe:puissances:10 fixe:puissances:11 fixe:puissances:12 fixe:puissances:13 pui.chiffres plus:puissances:14',
    'rac.carre rac.encadrer rac.identite ari.premier ari.decomp ari.divisible ari.diviseurs fixe:arithmetique:1 fixe:arithmetique:2 fixe:arithmetique:3 fixe:arithmetique:4 ari.partage plus:arithmetique:5',
    'lit.reduire lit.developper lit.double lit.identite lit.factoriser lit.valeur eq.lineaire eq.produit eq.probleme lit.traduire fixe:expressions:1 fixe:expressions:2 fixe:expressions:3 eq.carre plus:expressions:4',
    'pc.valeur pc.expression pc.egalite plus:programmes:1',
    'scr.polygone scr.figure scr.deplacement scr.affectation scr.boucle scr.jusqua scr.si scr.calcul scr.hasard scr.motif scr.compteur scr.echange fixe:scratch:1 fixe:scratch:2 fixe:scratch:3 fixe:scratch:4 fixe:scratch:5 fixe:scratch:6 fixe:scratch:7 fixe:scratch:8 fixe:scratch:9 fixe:scratch:10 fixe:scratch:11 fixe:scratch:12',
    'prop.quatrieme prop.evolution prop.coef prop.pourcentage prop.vitesse prop.echelle prop.part prop.reconnaitre prop.initial prop.successives fixe:pourcentages:1 fixe:pourcentages:2 prop.retour plus:pourcentages:3',
    'fon.image fon.antecedent fon.lineaire fon.expression fixe:fonctions:1 fixe:fonctions:2 fixe:fonctions:3 fixe:fonctions:4 fixe:fonctions:5 fixe:fonctions:6 fixe:fonctions:7 fon.points plus:fonctions:8',
    'lec.coordonnees lec.placer lec.image lec.antecedent lec.traduire lec.appartenir lec.trajet lec.grandeur lec.recit lec.tarifs lec.barres lec.secteurs lec.droite lec.croisement fixe:graphiques:1 fixe:graphiques:2 fixe:graphiques:3 fixe:graphiques:4 fixe:graphiques:5 fixe:graphiques:6 fixe:graphiques:7 fixe:graphiques:8 fixe:graphiques:9 fixe:graphiques:10',
    'sta.moyenne sta.mediane sta.etendue sta.effectifs fixe:statistiques:1 fixe:statistiques:2 fixe:statistiques:3 sta.groupes plus:statistiques:4',
    'pro.urne pro.de pro.contraire pro.contenu pro.deux fixe:probabilites:1 fixe:probabilites:2 fixe:probabilites:3 pro.aumoins plus:probabilites:4',
    'fixe:droites:1 fixe:droites:2 fixe:droites:3 fixe:droites:4 fixe:droites:5 fixe:droites:6 fixe:droites:7 fixe:droites:8 fixe:droites:9 fixe:droites:10 fixe:droites:11 fixe:droites:12 dro.aires plus:droites:13',
    'pyth.hyp pyth.cote pyth.reciproque fixe:pythagore:1 fixe:pythagore:2 fixe:pythagore:3 fixe:pythagore:4 fixe:pythagore:5 fixe:pythagore:6 fixe:pythagore:7 fixe:pythagore:8 fixe:pythagore:9 fixe:pythagore:10 pyth.espace plus:pythagore:11',
    'thales.longueur thales.cote fixe:thales:1 fixe:thales:2 fixe:thales:3 fixe:thales:4 fixe:thales:5 fixe:thales:6 fixe:thales:7 fixe:thales:8 fixe:thales:9 fixe:thales:10 fixe:thales:11 thales.equation plus:thales:12',
    'agr.mesure agr.rapport ang.triangle gra.conversion gra.duree gra.aire gra.volume fixe:agrandissements:1 fixe:agrandissements:2 fixe:agrandissements:3 agr.cone plus:agrandissements:4',
    'tri.cotes tri.cosinus tri.rapport tri.choisir tri.longueur tri.diviser tri.angle tri.pythagore tri.complementaire tri.ordre tri.pente tri.hauteur fixe:trigonometrie:1 fixe:trigonometrie:2 fixe:trigonometrie:3 fixe:trigonometrie:4 fixe:trigonometrie:5 fixe:trigonometrie:6 fixe:trigonometrie:7 fixe:trigonometrie:8 fixe:trigonometrie:9 fixe:trigonometrie:10 fixe:trigonometrie:11 tri.identite tri.roue tri.aire tri.visees plus:trigonometrie:12 plus:trigonometrie:13 plus:trigonometrie:14',
    'tra.image tra.reconnaitre tra.coordonnees tra.mesure tra.rotation tra.homothetie fixe:transformations:1 fixe:transformations:2 fixe:transformations:3 fixe:transformations:4 fixe:transformations:5 fixe:transformations:6 plus:transformations:7'
  ].join(' ').split(' ')
};
