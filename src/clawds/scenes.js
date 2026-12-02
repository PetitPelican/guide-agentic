// @ts-nocheck
// Côté navigateur : les scènes isométriques du guide (bibliothèque de clawds.fr, /clawds/iso.js).
// Scènes recopiées de vibe-blocs.js du Designer (02/12/2026) ; C.scene devient scene().


/**
 * @param {SVGSVGElement | null} svg
 * @param {(A: any) => void} dessine
 * @param {{ U?: number, marge?: number, w?: number, h?: number, dy?: number }} [o]
 */
export function scene(svg, dessine, o = {}) {
  if (!svg) return;
  // `Iso` est une constante globale de /clawds/iso.js (pas une propriété de window).
  // @ts-ignore
  const A = Iso.scene(svg, { U: o.U || 27.5 });
  dessine(A);
  const b = svg.getBBox(), m = o.marge ?? 8;
  if (o.w && o.h) { // cadre de taille fixe, centré sur le dessin : toutes les vignettes à la même échelle
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2 + (o.dy || 0);
    svg.setAttribute('viewBox', `${(cx - o.w / 2).toFixed(1)} ${(cy - o.h / 2).toFixed(1)} ${o.w} ${o.h}`);
  } else svg.setAttribute('viewBox', `${(b.x - m).toFixed(1)} ${(b.y - m).toFixed(1)} ${(b.width + 2 * m).toFixed(1)} ${(b.height + 2 * m).toFixed(1)}`);
}


// ── scènes ──
const SC = {
  parle: A => { const g = A.g(); A.you(g, 0, 0, 0, { label: ' ', w: 1.6, h: 2 }); A.clawd(g, 3.1, .4, 0, { pose: 'attend', look: -1, badge: false }); },
  apercu: A => { const g = A.g(); A.bench(g, 0, .3, 2.4, 1.3, {}); A.you(g, .25, .2, .45, { label: ' ', w: 1.5, h: 1.7 }); A.clawd(g, 4.4, .4, 0, { pose: 'montre', look: -1, badge: false, k: .85 }); },
  corrige: A => { const g = A.g(); A.bench(g, 0, 0, 2.2, 1.3, {}); A.sheet(g, .25, .2, .45, .9, 1, { lines: [[.8, 'accent'], [.6, 'line'], [.9, 'line']] }); A.clawd(g, 1.65, .5, .45, { pose: 'travaille', badge: false }); },
  ajoute: A => { const g = A.g(); A.bench(g, 0, 0, 2.4, 1.3, {}); A.sheet(g, .2, .2, .45, .8, 1, {}); A.sheet(g, 1.1, .15, .45, .8, 1, { lines: [[.7, 'accent'], [.9, 'line']] }); A.clawd(g, 3.9, .4, 0, { pose: 'repos', look: -1, badge: false, k: .85 }); },
  garde: A => { const g = A.g(); A.drawers(g, 0, 0, 0, { w: 1.5, labels: ['', '', ''], hot: 2 }); A.clawd(g, 3.0, .5, 0, { pose: 'lit', look: -1, badge: false }); },
  toi: A => { const g = A.g(); A.you(g, 0, 0, 0, { label: ' ', w: 1.6, h: 2 }); },
  dns: A => { const g = A.g(); A.drawers(g, 0, 0, 0, { w: 1.5, h: 1.9, labels: ['', '', ''], hot: 0 }); },
  heb: A => { const g = A.g(); A.bench(g, 0, 0, 2, 1.2, { role: 'ops' }); A.terminal(g, .4, .15, .45, { w: 1.2, d: .8, h: .8 }); },
  site: A => { const g = A.g(); A.sheet(g, 0, 0, 0, 1.4, 1.7, { lines: [[.5, 'accent'], [.9, 'line'], [.7, 'line'], [.8, 'line']] }); A.clawd(g, 2.4, .6, 0, { pose: 'montre', look: -1, badge: false, k: .8 }); },
  ouverture: A => {
    const g = A.g(); A.grid(g, -1, -1, 9, 5);
    A.you(g, -.3, .9, 0, { label: 'toi', w: 1.7, h: 2.2 });
    A.bench(g, 2.6, 1.3, 3.2, 1.6, { label: 'mon-site/' });
    A.sheet(g, 2.9, 1.45, .45, 1, 1.1, { lines: [[.6, 'accent'], [.9, 'line'], [.7, 'line']] });
    A.clawd(g, 4.9, 2.1, .45, { pose: 'travaille', look: -1, badge: false });
    A.drawers(g, 6.6, .2, 0, { w: 1.5, labels: ['v1', 'v2', 'v3'], hot: 2 });
  },
};
const ROLE_SC = role => A => { const g = A.g(); A.bench(g, 0, 0, 1.9, 1.3, { role }); A.clawd(g, .95, .65, .45, { role, pose: 'repos', badge: false }); };

const lisible = (svg, f, w) => A => { A.floor = 9.2 * w / (svg.getBoundingClientRect().width || w); f(A); };
const dessiner = (o = {}) => {
  document.querySelectorAll('[data-etape]').forEach(svg => scene(svg, lisible(svg, SC[svg.dataset.etape], o.etW || 170), { w: o.etW || 170, h: o.etH || 112 }));
  document.querySelectorAll('[data-dns]').forEach(svg => scene(svg, lisible(svg, SC[svg.dataset.dns], 150), { w: 150, h: 104 }));
  document.querySelectorAll('[data-service]').forEach(svg => scene(svg, ROLE_SC(svg.dataset.service), { w: 130, h: 92, dy: -4 }));
  const ouv = document.getElementById('ouverture'); if (ouv) scene(ouv, SC.ouverture, { marge: 10 });
  const h = document.getElementById('lo-harnais'); if (h) scene(h, A => { const g = A.g(); A.bench(g, 0, 0, 1.9, 1.3, { role: 'harness' }); A.clawd(g, .95, .65, .45, { role: 'harness', pose: 'repos', badge: false }); }, { w: 110, h: 80, dy: -4 });
  const p = document.getElementById('lo-profils'); if (p) scene(p, A => { const g = A.g(); A.bench(g, 0, 0, 1.4, 1.1, { role: 'qa' }); A.clawd(g, .7, .55, .45, { role: 'qa', badge: false, k: .7 }); A.bench(g, 2.1, -.1, 1.4, 1.1, { role: 'designer' }); A.clawd(g, 2.8, .45, .45, { role: 'designer', badge: false, k: .7 }); }, { w: 130, h: 92, dy: -4 });
  const m = document.getElementById('mini'); if (m) scene(m, A => A.clawd(A.g(), 0, 0, 0, { k: 1, pose: 'montre', look: -1 }), { marge: 2 });
};

export { dessiner };
