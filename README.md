# Homelab GRC, le site

Site statique publié par GitHub Pages : <https://ekksoz.github.io>.
Aucun traceur, aucune ressource tierce, aucune dépendance à installer.

## Mettre à jour

Tout se passe dans `donnees.js` :

1. Une étape avance : remplacer son état (`"prevu"`, `"encours"`, `"fait"` ou `"ecarte"`). La ville, les missions et le suivi en haut de page se mettent à jour.
   Quand une phase se termine ou s'ouvre, changer aussi son texte `quand`.
2. Une nouveauté : ajouter une ligne en tête d'`AVANCEES`.
3. Une prochaine étape change : modifier `SUITE`.
4. Changer `ETAT_AU`, relire avec la liste ci-dessous, commiter sur `main`.

Pour voir le résultat avant de publier : ouvrir `index.html` dans un navigateur.

## Avant chaque publication

Tout ce qui est poussé ici est public, historique Git compris.

- [ ] Aucun nom de machine, nom interne, adresse IP ou MAC, numéro de série
- [ ] Aucune version de logiciel, aucun modèle de matériel, aucun horaire
- [ ] Aucune faiblesse connue ni aucun risque accepté encore ouvert
- [ ] Aucun extrait de norme sous licence, aucune donnée personnelle non voulue
- [ ] Chaque chiffre vient d'une preuve, limite comprise

Polices : Montserrat et Rajdhani, licence SIL OFL 1.1 (dossier `fonts/`).
