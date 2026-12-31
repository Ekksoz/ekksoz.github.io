"use strict";
/* Le schéma « La donnée décide de sa destination ». Utilise site.js, chargé avant. */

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
