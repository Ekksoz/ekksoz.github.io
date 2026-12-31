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

/* ---------- La ville ---------- */
const toile = $("toile"), ctx = toile.getContext("2d"), scan = $("scan");
const TEINTES = ["#febf18", "#febf18", "#febf18", "#ffd97a", "#ff9a3d", "#3be1ff"];
let L = 0, H = 0, ratio = 1, sol = 0, tours = [], fond, corps, feux, halo, vacille = [], grues = [], vehicules = [], gouttes = [];
let survol = null, allumage = 0, miroir, filtre = "", balayage = 0;

/* Hasard à graine fixe : la ville garde la même forme à chaque visite. */
const graine = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function calque(l = L, h = H, r = ratio) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(l * r); c.height = Math.ceil(h * r);
  const x = c.getContext("2d");
  x.scale(r, r);
  return [c, x];
}
function contour(x, t) {
  const { g, d, haut, forme } = t, m = (g + d) / 2, l = d - g;
  x.beginPath(); x.moveTo(g, sol);
  if (forme === 0) { x.lineTo(g, haut); x.lineTo(d, haut); }
  else if (forme === 1) { x.lineTo(g, haut + l * .9); x.lineTo(d, haut); }
  else if (forme === 2) { x.lineTo(g, haut + 26); x.lineTo(g + l * .22, haut + 26); x.lineTo(g + l * .22, haut); x.lineTo(d - l * .22, haut); x.lineTo(d - l * .22, haut + 26); x.lineTo(d, haut + 26); }
  else { x.lineTo(g, haut + 9); x.lineTo(m, haut); x.lineTo(d, haut + 9); }
  x.lineTo(d, sol); x.closePath();
}

function batir() {
  const boite = toile.parentElement.getBoundingClientRect();
  L = boite.width; H = boite.height; ratio = Math.min(devicePixelRatio || 1, 2); sol = H - 92;
  toile.width = Math.ceil(L * ratio); toile.height = Math.ceil(H * ratio);
  const r = graine(77);
  let x;

  /* Lointain */
  [fond, x] = calque();
  const lueur = x.createRadialGradient(L * .42, sol, 10, L * .42, sol, L * .5);
  lueur.addColorStop(0, "rgba(255,140,40,.7)"); lueur.addColorStop(.45, "rgba(210,60,40,.3)"); lueur.addColorStop(1, "rgba(160,30,40,0)");
  x.save(); x.beginPath(); x.rect(0, 0, L, sol); x.clip(); x.fillStyle = lueur; x.fillRect(0, 0, L, sol); x.restore();
  [["#5e2418", .46, 34], ["#341512", .34, 46]].forEach(([teinte, part, pas]) => {
    x.fillStyle = teinte;
    for (let p = -10; p < L; ) { const l = pas * (.5 + r()), h = sol * part * (.45 + r() * .75); x.fillRect(p, sol - h, l, h); if (r() > .7) x.fillRect(p + l / 2, sol - h - 22, 2, 22); p += l + r() * 12; }
  });

  /* Tours : une par étape, groupées par quartier */
  tours = []; $("quartiers").replaceChildren();
  const marge = 28, parts = PHASES.reduce((n, p) => n + p.etapes.length + 1.3, -1.3), pas = (L - 2 * marge) / parts;
  let pos = marge;
  PHASES.forEach((p, i) => {
    const debut = pos, n = p.etapes.length;
    p.etapes.forEach(([nom, etat], j) => {
      const centre = 1 - Math.abs((j + .5) / n - .5) * 1.1;
      const h = etat === "encours" ? sol * .6 : etat === "ecarte" ? sol * .17 : sol * (.24 + centre * .3 + r() * .3);
      tours.push({ g: pos + pas * .05, d: pos + pas * .95, haut: sol - h, forme: etat === "ecarte" ? 0 : Math.floor(r() * 4), nom, etat, phase: i });
      pos += pas;
    });
    const a = balise("a", `q-${etatPhase(p)}`, p.nom);
    a.append(balise("small", "", `${p.etapes.filter(estClose).length} sur ${n}`));
    a.href = `#phase-${i}`;
    a.style.left = `${debut}px`; a.style.width = `${pos - debut}px`;
    a.addEventListener("click", (e) => { e.preventDefault(); ouvrir(i); });
    $("quartiers").append(a);
    pos += pas * 1.3;
  });

  let f;
  [corps, x] = calque(); [feux, f] = calque();
  vacille = []; grues = [];
  tours.forEach((t) => {
    const l = t.d - t.g, m = (t.g + t.d) / 2, chantier = t.etat === "encours", mi = sol - (sol - t.haut) * .55;
    if (t.etat === "prevu") {
      contour(x, t); x.fillStyle = "rgba(59,225,255,.07)"; x.fill();
      x.strokeStyle = "rgba(59,225,255,.85)"; x.lineWidth = 1.2; x.setLineDash([4, 3]); x.stroke(); x.setLineDash([]);
      x.save(); contour(x, t); x.clip(); x.strokeStyle = "rgba(59,225,255,.28)"; x.lineWidth = 1; x.beginPath();
      for (let y = sol - 14; y > t.haut; y -= 14) { x.moveTo(t.g, y); x.lineTo(t.d, y); }
      x.stroke(); x.restore();
      return;
    }
    const plein = chantier ? { ...t, haut: mi, forme: 0 } : t;
    contour(x, plein);
    const deg = x.createLinearGradient(t.g, 0, t.d, 0);
    deg.addColorStop(0, "#2e2730"); deg.addColorStop(.5, "#17111d"); deg.addColorStop(1, "#0a0612");
    x.fillStyle = deg; x.fill();
    x.strokeStyle = t.etat === "ecarte" ? "#9a9a9a" : "rgba(255,255,255,.16)"; x.lineWidth = 1; x.stroke();
    if (t.etat === "ecarte") return;
    if (!chantier && r() > .55) { x.fillStyle = "#17111d"; x.fillRect(m - 1, t.haut - 24, 2, 26); grues.push([m, t.haut - 24, r() * 6]); }

    /* Fenêtres */
    f.save(); contour(f, plein); f.clip();
    const teinte = TEINTES[Math.floor(r() * TEINTES.length)], cols = Math.max(2, Math.floor((l - 4) / 5)), pc = (l - 4) / cols;
    for (let y = plein.haut + 9; y < sol - 6; y += 6) {
      const etage = r();
      for (let c = 0; c < cols; c++) {
        if (r() > (etage > .85 ? .95 : .62)) continue;
        const px = t.g + 2 + c * pc;
        f.globalAlpha = .55 + r() * .45; f.fillStyle = chantier ? "#fff" : r() > .12 ? teinte : "#fff";
        f.fillRect(px + .6, y, pc - 1.4, 3.2);
        if (r() > .97) vacille.push([px + .6, y, pc - 1.4, r() * 20, 1 + r() * 2]);
      }
    }
    f.restore(); f.globalAlpha = 1;
    if (!chantier && r() > .72) { /* enseigne verticale */
      const e = r() > .5 ? "#ff2d48" : "#3be1ff", y = t.haut + 34, h = 50 + r() * 50;
      f.fillStyle = e; f.fillRect(t.d - 5, y, 4, h);
    }
    if (chantier) { /* rayures de chantier en haut, étages déjà habités en bas */
      x.save(); x.beginPath(); x.rect(t.g, t.haut + 24, l, mi - t.haut - 24); x.clip();
      x.fillStyle = "#febf18"; x.fillRect(t.g, t.haut, l, sol);
      x.strokeStyle = "#0a0612"; x.lineWidth = 5; x.beginPath();
      for (let y = t.haut - l; y < mi + l; y += 14) { x.moveTo(t.g - 6, y + l + 6); x.lineTo(t.d + 6, y - 6); }
      x.stroke(); x.restore();
      x.lineWidth = 2; x.strokeStyle = "#fff"; x.beginPath();
      x.moveTo(m, t.haut + 24); x.lineTo(m, t.haut); x.moveTo(m - 14, t.haut + 6); x.lineTo(m + 40, t.haut + 6); x.moveTo(m, t.haut); x.lineTo(m + 36, t.haut + 6); x.moveTo(m + 31, t.haut + 6); x.lineTo(m + 31, t.haut + 30); x.stroke();
      grues.push([m, t.haut - 2, 0]);
    }
  });
  miroir = calque(L, sol, 1);
  let q; [halo, q] = calque(L, H, .16); q.drawImage(feux, 0, 0, L, H);

  vehicules = Array.from({ length: 16 }, (_, i) => ({ x: r() * L, y: sol * (.3 + r() * .5), v: (28 + r() * 60) * (i % 2 ? 1 : -1), avant: i % 4 === 0 }));
  gouttes = Array.from({ length: Math.round(L / 9) }, () => [r() * L, r() * H, 380 + r() * 320, 8 + r() * 12]);
}

function vaisseaux(avant) {
  vehicules.forEach((v) => {
    if (v.avant !== avant) return;
    const s = Math.sign(v.v), queue = avant ? 46 : 26, d = ctx.createLinearGradient(v.x, 0, v.x - s * queue, 0), c = s > 0 ? "255,60,80" : "255,241,184";
    d.addColorStop(0, `rgba(${c},.95)`); d.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = d; ctx.fillRect(Math.min(v.x, v.x - s * queue), v.y, queue, avant ? 2.4 : 1.5);
    ctx.fillStyle = "#fff"; ctx.fillRect(v.x - 1.5, v.y - .4, 3, avant ? 3 : 2);
  });
}
function mire({ g, d, haut }, teinte, trait, marge) {
  const x0 = g - marge, x1 = d + marge, y0 = haut - marge - 3, y1 = sol - 2, c = Math.min(8, (x1 - x0) / 3);
  ctx.strokeStyle = teinte; ctx.lineWidth = trait; ctx.beginPath();
  [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, h, v]) => { ctx.moveTo(x + h * c, y); ctx.lineTo(x, y); ctx.lineTo(x, y + v * c * 1.6); });
  ctx.stroke();
}
function image(temps, dt) {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, L, H);
  ctx.drawImage(fond, 0, 0, L, H);
  vaisseaux(false);
  ctx.drawImage(corps, 0, 0, L, H);

  /* Le courant arrive quartier par quartier */
  allumage = anime ? Math.min(1, allumage + dt / 2.6) : 1;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L * allumage, H); ctx.clip();
  ctx.drawImage(feux, 0, 0, L, H);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .75; ctx.drawImage(halo, 0, 0, L, H);
  ctx.restore();
  ctx.fillStyle = "#17111d";
  vacille.forEach(([x, y, l, p, v]) => { if (Math.sin(temps * v + p) > .55) ctx.fillRect(x, y, l, 3.2); });
  grues.forEach(([x, y, p]) => { if (Math.sin(temps * 2.4 + p) > 0) { ctx.fillStyle = "rgba(255,84,104,.35)"; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = "#ff8b98"; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); } });
  vaisseaux(true);

  /* Repérage : un balayage assombrit les autres tours et encadre celles de l'état choisi */
  if (filtre) {
    balayage = anime ? Math.min(1, balayage + dt / .7) : 1;
    const front = L * balayage;
    tours.forEach((t) => {
      if (t.d > front) return;
      if (t.etat === filtre) mire(t, "#3be1ff", 1.8, 2);
      else { ctx.fillStyle = "rgba(10,6,18,.82)"; contour(ctx, t); ctx.fill(); }
    });
    if (balayage < 1) { const b = ctx.createLinearGradient(front - 120, 0, front, 0); b.addColorStop(0, "rgba(59,225,255,0)"); b.addColorStop(1, "rgba(59,225,255,.4)"); ctx.fillStyle = b; ctx.fillRect(front - 120, 0, 120, sol); ctx.fillStyle = "#3be1ff"; ctx.fillRect(front, 0, 2, sol); }
  }
  if (survol) mire(survol, "#fff", 2.5, 5);

  /* Rue mouillée : reflet découpé en bandes */
  const rue = H - sol;
  ctx.fillStyle = "#0a0612"; ctx.fillRect(0, sol, L, rue);
  miroir[1].clearRect(0, 0, L, sol); miroir[1].drawImage(toile, 0, 0, L * ratio, sol * ratio, 0, 0, L, sol);
  ctx.save(); ctx.globalAlpha = .62;
  for (let y = 0; y < rue; y += 3) {
    const source = sol - 1 - y * 3.4, onde = Math.sin(y * .42 + temps * 2.2) * (1 + y * .07);
    if (source < 4) break;
    ctx.drawImage(miroir[0], 0, source, L, 3, onde, sol + y, L, 3);
  }
  ctx.restore();
  const ombre = ctx.createLinearGradient(0, sol, 0, H);
  ombre.addColorStop(0, "rgba(10,6,18,.12)"); ombre.addColorStop(.62, "rgba(10,6,18,.86)"); ombre.addColorStop(1, "#0a0612");
  ctx.fillStyle = ombre; ctx.fillRect(0, sol, L, rue);

  ctx.strokeStyle = "rgba(220,220,230,.3)"; ctx.lineWidth = 1; ctx.beginPath();
  gouttes.forEach(([x, y, , l]) => { ctx.moveTo(x, y); ctx.lineTo(x - l * .16, y + l); });
  ctx.stroke();

  vehicules.forEach((v) => { v.x += v.v * dt; if (v.x > L + 60) v.x = -60; if (v.x < -60) v.x = L + 60; });
  gouttes.forEach((g) => { g[1] += g[2] * dt; g[0] -= g[2] * .16 * dt; if (g[1] > H) { g[1] = -20; g[0] = Math.random() * L * 1.1; } });
}

let dernier = 0, visible = true, demande = 0;
function boucle(ms) {
  demande = 0;
  const t = ms / 1000;
  image(t, Math.min(.05, t - dernier)); dernier = t;
  if (anime && visible) demande = requestAnimationFrame(boucle);
}
const relancer = () => { if (halo && !demande) demande = requestAnimationFrame(boucle); };

new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) relancer(); }).observe(toile);
let largeur = 0;
new ResizeObserver(() => { const n = toile.parentElement.offsetWidth * 1e4 + toile.parentElement.offsetHeight; if (n === largeur) return; largeur = n; cibler(null); batir(); relancer(); }).observe(toile.parentElement);

const viser = (e) => { const b = toile.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; return y < sol ? tours.find((t) => x >= t.g - 1 && x <= t.d + 1 && y >= t.haut - 12) || null : null; };
function cibler(t) {
  if (t === survol) return;
  survol = t; scan.hidden = !t; toile.style.cursor = t ? "pointer" : "";
  if (t) {
    const [nom, phase, etat] = scan.children, droite = t.d + 16 + 272 < L;
    nom.textContent = t.nom; phase.textContent = `Phase ${t.phase} : ${PHASES[t.phase].titre}`; etat.textContent = LIBELLES[t.etat];
    scan.style.left = `${droite ? t.d + 16 : t.g - 16 - 272}px`;
    scan.style.top = `${Math.min(t.haut + 6, sol - 130)}px`;
    scan.style.animation = "none"; void scan.offsetWidth; scan.style.animation = "";
  }
  if (!anime) relancer();
}
toile.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") cibler(viser(e)); });
toile.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") cibler(null); });
toile.addEventListener("click", (e) => {
  const t = viser(e);
  if (e.pointerType === "touch" && t !== survol) return cibler(t); /* au doigt : un appui pour lire, un second pour ouvrir */
  if (t) ouvrir(t.phase);
});

Object.entries({ fait: "Allumée : terminée", encours: "En chantier : en cours", prevu: "Hologramme : prévue", ecarte: "Éteinte : écartée" }).forEach(([e, texte]) => {
  const b = balise("button");
  b.type = "button"; b.setAttribute("aria-pressed", "false");
  b.append(boite(e), texte);
  b.addEventListener("click", () => {
    filtre = filtre === e ? "" : e; balayage = 0;
    [...$("filtres").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b && !!filtre)));
    relancer();
  });
  $("filtres").append(b);
});

/* ---------- Trajet d'une donnée ---------- */
const TRAJETS = [
  { d: ["Oui", "Oui"], voies: ["ouverte", "ouverte"], texte: "Une donnée publique peut aller partout." },
  { d: ["Oui", "Sur décision"], voies: ["ouverte", "condition"], texte: "Elle reste chez moi, sauf décision écrite." },
  { d: ["Oui", "Non"], voies: ["ouverte", ""], texte: "Traitement local uniquement." },
  { d: ["Jamais", "Jamais"], voies: ["", ""], texte: "Un secret n'entre dans aucun modèle, même local." },
];
const NS = "http://www.w3.org/2000/svg";
let envoi = 0;
function envoyer(c, bouger = true) {
  const t = TRAJETS[c], svg = $("reseau"), groupe = $("paquets"), moi = ++envoi;
  svg.dataset.c = c;
  document.querySelectorAll("#classes button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.c === c)));
  $("t-source").textContent = `C${c}`;
  $("verdict").textContent = t.texte;
  $("v0").setAttribute("class", `voie ${c < 3 ? "ouverte" : ""}`);
  [1, 2].forEach((n) => { $(`v${n}`).setAttribute("class", `voie ${t.voies[n - 1]}`); $(`n${n}`).setAttribute("class", `noeud ${t.voies[n - 1] ? "actif" : ""}`); $(`d${n}`).textContent = t.d[n - 1]; });
  groupe.replaceChildren();
  if (c === 3) { const b = document.createElementNS(NS, "path"); b.setAttribute("d", "M88 132L108 168M108 132L88 168"); b.setAttribute("class", "stop"); groupe.append(b); }
  if (!bouger || !anime) return;
  const routes = c === 3 ? [["v0", .3]] : [1, 2].filter((n) => t.voies[n - 1] === "ouverte").map((n) => [`v${n}`, 1]);
  const paquets = routes.flatMap(([v, fin]) => [0, 1, 2].map((k) => {
    const r = document.createElementNS(NS, "rect");
    r.setAttribute("width", 9); r.setAttribute("height", 9); r.setAttribute("opacity", 0); groupe.append(r);
    return { r, v: $(v), fin, k };
  }));
  const debut = performance.now(), v0 = $("v0"), l0 = v0.getTotalLength();
  (function pas(ms) {
    if (moi !== envoi) return;
    let reste = false;
    paquets.forEach(({ r, v, fin, k }) => {
      const s = (ms - debut) / 700 - k * .28;
      let p = null;
      if (s < 0) reste = true;
      else if (c === 3) { reste ||= s < 1.2; const a = s < .6 ? s / .6 : Math.max(0, 1 - (s - .6) / .6); if (s < 1.2) p = v0.getPointAtLength(l0 * fin * a); }
      else if (s < 1) { reste = true; p = v0.getPointAtLength(l0 * s); }
      else if (s < 1.25) reste = true;
      else if (s < 2.45) { reste = true; p = v.getPointAtLength(v.getTotalLength() * (s - 1.25) / 1.2); }
      r.setAttribute("opacity", p ? 1 : 0);
      if (p) { r.setAttribute("x", p.x - 4.5); r.setAttribute("y", p.y - 4.5); }
    });
    if (reste) requestAnimationFrame(pas);
  })(debut);
}
$("classes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) envoyer(+b.dataset.c); });
envoyer(0, false);
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (envoi === 1) envoyer(0); } }, { threshold: .6 }).observe($("reseau"));

/* ---------- Pause ---------- */
function regler(v) {
  anime = v;
  $("pause").textContent = v ? "Arrêter l'animation" : "Lancer l'animation";
  relancer();
}
$("pause").addEventListener("click", () => regler(!anime));
regler(anime);
