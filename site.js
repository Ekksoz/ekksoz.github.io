"use strict";
const $ = (id) => document.getElementById(id);
const balise = (nom, classe, texte) => {
  const e = document.createElement(nom);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
};
const sobre = matchMedia("(prefers-reduced-motion: reduce)");
let anime = !sobre.matches;

/* ---------- Progression ---------- */
const LIBELLES = { fait: "Terminée", encours: "En cours", prevu: "Prévue", ecarte: "Écartée" };
/* Un état mal écrit ne doit jamais allumer une tour : il devient « prévu » et la console le signale. */
PHASES.forEach((p) => p.etapes.forEach((etape) => {
  if (Object.hasOwn(LIBELLES, etape[1])) return;
  console.error(`donnees.js : état inconnu « ${etape[1]} » pour « ${etape[0]} », affiché comme prévu.`);
  etape[1] = "prevu";
}));
const estClose = ([, etat]) => etat === "fait" || etat === "ecarte";
const etatPhase = (p) => p.etapes.every(estClose) ? "close" : p.etapes.every(([, e]) => e === "prevu") ? "prevu" : "encours";
const toutes = PHASES.flatMap((p) => p.etapes);
const closes = toutes.filter(estClose).length;
const faites = toutes.filter(([, e]) => e === "fait").length;
const ecartees = toutes.filter(([, e]) => e === "ecarte").length;

$("closes").textContent = closes;
$("total").textContent = toutes.length;
$("note-compte").textContent = `État au ${ETAT_AU} : ${faites} terminées et ${ecartees} écartées. Le détail des phases à venir peut encore changer.`;
$("toile").setAttribute("aria-label", `Ville de nuit où chaque tour est une étape du projet : ${closes} étapes closes sur ${toutes.length}. Le détail suit dans la section Avancement.`);

const boite = (etat) => { const c = balise("span", `case e-${etat}`); c.setAttribute("aria-hidden", "true"); return c; };
const choisies = [];
PHASES.forEach((p, i) => {
  const b = balise("button", `mission ${etatPhase(p)}`);
  b.type = "button"; b.id = `phase-${i}`;
  b.setAttribute("aria-controls", `objectifs-${i}`);
  const barre = balise("span", "barre");
  barre.setAttribute("aria-hidden", "true");
  p.etapes.forEach(([, e]) => barre.append(balise("i", `e-${e}`)));
  b.append(balise("span", "num", i), balise("span", "nom", p.titre), balise("span", "part", `${p.etapes.filter(estClose).length} sur ${p.etapes.length}`), barre);
  const corps = balise("div", "objectifs");
  corps.id = `objectifs-${i}`;
  const critere = balise("p", "critere");
  critere.append(balise("b", "", "Terminé quand : "), p.critere);
  const ul = balise("ul");
  p.etapes.forEach(([t, e], n) => {
    const li = balise("li", `e-${e}`);
    li.style.setProperty("--n", n);
    li.append(boite(e), balise("span", "", t), balise("span", "", LIBELLES[e]));
    ul.append(li);
  });
  corps.append(balise("h3", "", p.titre), balise("p", "quand", p.quand), balise("p", "but", p.but), critere, ul);
  b.addEventListener("click", () => choisir(i));
  $("phases").append(b, corps);
  choisies.push([b, corps]);
});
function choisir(i, neuf = true) {
  choisies.forEach(([b, corps], n) => {
    b.setAttribute("aria-expanded", String(n === i));
    corps.hidden = n !== i;
    corps.classList.toggle("neuf", neuf && n === i);
  });
}
/* Phase en cours ; entre deux phases, la prochaine à ouvrir ; à la fin du projet, la dernière. */
const enCours = PHASES.findLastIndex((p) => etatPhase(p) === "encours"), suivante = PHASES.findIndex((p) => etatPhase(p) === "prevu");
const courante = enCours >= 0 ? enCours : suivante >= 0 ? suivante : PHASES.length - 1;
$("suivi-intro").textContent = enCours >= 0 ? "En ce moment, je travaille sur :" : suivante >= 0 ? "Prochaine phase :" : "Projet terminé :";
$("phases").style.setProperty("--phases", PHASES.length);
choisir(courante, false);
function ouvrir(i) {
  choisir(i);
  const [b, corps] = choisies[i];
  b.focus({ preventScroll: true });
  (innerWidth > 992 ? corps : b).scrollIntoView({ block: innerWidth > 992 ? "center" : "start" });
}

/* ---------- Suivi de mission ---------- */
$("suivi-titre").textContent = PHASES[courante].titre;
$("suivi-titre").addEventListener("click", (e) => { e.preventDefault(); ouvrir(courante); });
PHASES[courante].etapes.filter((e) => !estClose(e)).slice(0, 3).forEach(([t, e]) => {
  const li = balise("li");
  li.append(boite(e), balise("span", "", t));
  $("suivi-liste").append(li);
});
$("suivi-compte").textContent = `Projet entier : ${closes} étapes closes sur ${toutes.length}`;
requestAnimationFrame(() => requestAnimationFrame(() => { $("jauge").style.width = `${100 * closes / toutes.length}%`; }));

/* ---------- Avancées et suite ---------- */
const entree = (repere, titre, texte) => { const li = balise("li"); li.append(repere, balise("h3", "", titre), balise("p", "", texte)); return li; };
AVANCEES.slice(0, 3).forEach(([date, titre, texte]) => {
  const t = balise("time", "", new Date(`${date}T12:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
  t.dateTime = date;
  $("avancees").append(entree(t, titre, texte));
});
SUITE.forEach(([quand, titre, texte]) => $("prochaines").append(entree(balise("span", "", quand), titre, texte)));
