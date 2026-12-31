/* SEUL FICHIER À MODIFIER POUR METTRE LE SITE À JOUR.
   La ville, les compteurs, la progression et le journal se calculent à partir d'ici.

   etat d'une étape : "fait", "encours", "prevu" ou "ecarte" (close sans réalisation).
   Contenu public (C0) : aucun nom de machine, adresse, version, modèle ni faiblesse. */

const ETAT_AU = "31 décembre 2026";

const PHASES = [
  { nom: "Cadrage", titre: "Cadrage et préparation", but: "Décider et préparer avant d'installer.", quand: "Close le 30 octobre 2026",
    critere: "Décisions consignées, inventaire complet et versionné.",
    etapes: [
      ["Poste d'administration et dépôt", "fait"],
      ["Sécurisation des comptes", "fait"],
      ["Protection du nom de domaine", "fait"],
      ["Mise à jour du micrologiciel du serveur", "fait"],
      ["Relevés du matériel", "fait"],
      ["Contrôle préalable des disques", "ecarte"],
      ["Réveil des machines par le réseau", "fait"],
      ["Première revue des décisions", "fait"],
      ["Mesure de consommation", "fait"],
    ] },
  { nom: "Socle", titre: "Socle reproductible", but: "Un serveur sécurisé, sauvegardé, et que je sais reconstruire.", quand: "Close le 19 novembre 2026",
    critere: "Serveur reconstruit en moins de deux heures, restauration testée, aucun service exposé.",
    etapes: [
      ["Installation du système", "fait"],
      ["Configuration par le code", "fait"],
      ["Services en conteneurs", "fait"],
      ["Réseau privé chiffré", "fait"],
      ["Résolution des noms internes", "fait"],
      ["Certificats et proxy", "fait"],
      ["Supervision et alertes", "fait"],
      ["Hyperviseur", "fait"],
      ["Sauvegardes chiffrées", "fait"],
      ["Base de données et lecteur de flux", "fait"],
      ["Contrôles automatiques et mises à jour", "fait"],
      ["Reconstruction chronométrée", "fait"],
    ] },
  { nom: "Veille", titre: "Veille augmentée", but: "Recevoir chaque matin l'actualité cyber et réglementaire, triée et résumée.", quand: "Construite le 6 décembre 2026",
    critere: "Deux semaines de synthèses utiles, sans aucune dépense.",
    etapes: [
      ["Passerelle d'IA", "fait"],
      ["Évaluation des fournisseurs d'IA", "fait"],
      ["Premiers fournisseurs pour les données publiques", "fait"],
      ["Sources de veille", "fait"],
      ["Surveillance de pages et de conditions d'usage", "fait"],
      ["Classement en quatre rubriques", "fait"],
      ["Journal de veille quotidien", "fait"],
      ["Règles de l'IA appliquées et prouvées", "fait"],
      ["Surveillance externe", "fait"],
      ["Politique d'accès réservée au propriétaire", "fait"],
      ["Interface d'administration de la passerelle", "fait"],
      ["Textes de l'Union européenne", "fait"],
      ["Essai de la veille sur deux semaines", "encours"],
      ["Exercice sur table : vol ou perte du serveur", "prevu"],
    ] },
  { nom: "IA locale", titre: "IA locale", but: "Utiliser une IA chez moi, sans envoyer mes données à un fournisseur.", quand: "En cours",
    critere: "Réponse d'un modèle local depuis le téléphone, consommation réelle mesurée.",
    etapes: [
      ["Accès à la carte graphique", "fait"],
      ["Moteur d'IA locale", "fait"],
      ["Modèle local relié à la passerelle", "fait"],
      ["Discussion depuis le téléphone", "fait"],
      ["Arrêt et réveil à la demande", "fait"],
      ["Bascule de système en une commande", "ecarte"],
      ["Jeu d'évaluation de 38 questions", "fait"],
      ["Machine de renfort", "fait"],
      ["Comparatif des modèles d'IA", "encours"],
      ["Mesure de la consommation électrique", "prevu"],
    ] },
  { nom: "Assistant", titre: "Assistant documentaire et tuteur", but: "Interroger mes cours et mes normes, avec les sources.", quand: "Cible : janvier 2027",
    critere: "80 % de réponses justes et sourcées sur le jeu d'évaluation.",
    etapes: [
      ["Corpus classé, avec sources et licences", "prevu"],
      ["Ingestion des documents", "prevu"],
      ["Collections par classe et citations", "prevu"],
      ["Évaluation rejouée à chaque réglage", "prevu"],
      ["Tuteur et quiz", "prevu"],
    ] },
  { nom: "Agents", titre: "Identités et agents", but: "Contrôler qui accède à quoi, humains comme agents IA.", quand: "Cible : février 2027",
    critere: "Tout derrière une authentification unique, aucun agent n'écrit sans validation humaine.",
    etapes: [
      ["Authentification unique et passkeys", "prevu"],
      ["Comptes de secours et revue des accès", "prevu"],
      ["Automatisation isolée", "prevu"],
      ["Outils en lecture seule pour les agents", "prevu"],
      ["Deux agents, chacun avec son identité", "prevu"],
      ["Tests d'injection de prompt", "prevu"],
      ["Écran d'activité des agents", "prevu"],
    ] },
  { nom: "Risques", titre: "Analyse de risques et labo SOC", but: "Analyser les risques du système et m'entraîner à la détection.", quand: "Cible : avril 2027",
    critere: "Étude EBIOS RM rédigée.",
    etapes: [
      ["Analyse de risques EBIOS RM", "prevu"],
      ["Détection et labo Active Directory", "prevu"],
      ["Passage en exploitation", "prevu"],
    ] },
];

/* Du plus récent au plus ancien : le site affiche les trois premières. */
const AVANCEES = [
  ["2026-12-22", "Ce site est en ligne", "Une page publique à part : le dépôt technique reste privé."],
  ["2026-12-14", "Le serveur d'IA se réveille à la demande", "Un message le rallume en 50 secondes environ."],
  ["2026-12-12", "38 questions pour juger les modèles d'IA", "RGPD, NIS2, règlement sur l'IA, ISO 27001, avec des pièges."],
  ["2026-12-09", "Première réponse de l'IA locale", "Depuis le téléphone, sans accès à Internet pour l'interface."],
  ["2026-12-06", "La veille quotidienne est construite", "Deux semaines d'observation doivent confirmer son utilité."],
  ["2026-11-19", "Le socle se reconstruit", "Reconstruction chronométrée et restauration testée."],
];

/* Ce que je m'engage à faire moi-même. */
const SUITE = [
  ["Janvier 2027", "Réviser les risques acceptés", "Garder, réduire ou refuser chacun d'eux, sur la base des mesures relevées."],
  ["Février 2027", "Mettre en place la gestion des identités", "Authentification unique, passkeys et première revue des accès."],
  ["Avril 2027", "Rédiger l'analyse de risques EBIOS RM", "Menée et écrite par moi, sur ce système."],
];
