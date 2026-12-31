/* Édition du Massachusetts : pas encore de mode Raisonnement. Ce fichier remplace ateliers.js et raisonnement.js, et donne au moteur
   ce qu'il leur demande, sans aucune situation : les cartes, la fiche et le journal n'en montrent alors aucune. */
const RAISONNEMENTS = [], ATELIERS = {}, LINA = '', BOUTEILLE = '', EMETTEUR = '';
const situation = () => undefined, situationMonde = () => undefined, raisonFaite = () => false, brouillonsR = () => ({}), interditsR = () => [];
function ouvrirRaison() {}
function oublierR() {}
function majPiedR() {}
function brancherR() {}
