/* ── iso25 : projection isométrique à 25°, dessinée à la main en SVG ──────────────
   Monde : x part vers la droite-bas, y vers la gauche-bas, z monte. Une unité = une dalle.
   P(x,y,z) → écran. Les faces visibles d'un bloc sont : le dessus, la face +y (flanc gauche,
   ton de base) et la face +x (flanc droit, assombri). On peint toujours du fond vers l'avant.
   Aucune bibliothèque. Les couleurs sont des variables CSS : le thème change sans redessiner. */
const Iso = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const ANG = 25 * Math.PI / 180, C = Math.cos(ANG), S = Math.sin(ANG);
  const ZK = 1.13;   // une unité verticale, vraie projection orthographique à 25°
  const U0 = 27.5;   // une dalle = 27,5 px à l'échelle 1
  const CH = 0.6;    // chasse de JetBrains Mono, en em

  const el = (tag, at = {}, parent = null, txt) => {
    const n = document.createElementNS(NS, tag);
    for (const k in at) if (at[k] != null && at[k] !== false) n.setAttribute(k, at[k]);
    if (txt != null) n.textContent = txt;
    if (parent) parent.appendChild(n);
    return n;
  };
  const col = c => !c ? 'none'
    : /^(#|rgb|hsl|var\(|color-mix|none|transparent|currentColor)/.test(c) ? c : `var(--${c})`;
  const face = (m, f) => f === 'top' ? `color-mix(in oklab, var(--m-${m}), var(--hi) var(--k-top))`
    : f === 'right' ? `color-mix(in oklab, var(--m-${m}), var(--lo) var(--k-right))`
    : `var(--m-${m})`;
  const tint = (base, role, pct = 42) => `color-mix(in oklab, var(--m-${base}), var(--m-${role}) ${pct}%)`;

  function scene(svg, { U = U0, ox = 0, oy = 0 } = {}) {
    const P = (x, y, z = 0) => [ox + (x - y) * C * U, oy + (x + y) * S * U - z * U * ZK];
    const pts = a => a.map(p => P(...p).map(n => +n.toFixed(2)).join(',')).join(' ');
    const A = { svg, U, P, el, col, face, tint, C, S, ZK };
    A.g = (parent = svg, at = {}) => el('g', at, parent);
    const stroke = o => `stroke:${o.stroke ? col(o.stroke) : 'var(--edge)'};stroke-width:${o.sw ?? 1.3};stroke-linejoin:round;`;
    A.poly = (g, a, fill, o = {}) => el('polygon', { points: pts(a), style: `fill:${fill};${stroke(o)}${o.st || ''}` }, g);
    A.line3 = (g, a, o = {}) => el('polyline', { points: pts(a), style: `fill:none;stroke:${col(o.color || 'edge')};stroke-width:${o.sw ?? 1.3};stroke-linecap:round;stroke-linejoin:round;${o.dash ? 'stroke-dasharray:' + o.dash + ';' : ''}${o.st || ''}` }, g);

    /* Un bloc. m = nom de matériau (--m-m), ou couleurs explicites o.top/o.left/o.right */
    A.box = (g, x, y, z, w, d, h, m, o = {}) => {
      const t = z + h, gg = el('g', o.cls ? { class: o.cls } : {}, g);
      const base = o.base;  // couleur CSS brute : on en dérive les trois faces
      const F = f => o[f] || (base ? (f === 'top' ? `color-mix(in oklab, ${base}, var(--hi) var(--k-top))` : f === 'right' ? `color-mix(in oklab, ${base}, var(--lo) var(--k-right))` : base) : face(m, f));
      const only = o.only || 'tlr';
      if (only.includes('l')) A.poly(gg, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]], F('left'), o);
      if (only.includes('r')) A.poly(gg, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]], F('right'), o);
      if (only.includes('t')) A.poly(gg, [[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]], F('top'), o);
      return gg;
    };
    /* Ombre portée au sol : la lumière vient d'en haut à gauche */
    A.shadow = (g, x, y, w, d, off = .25) => A.poly(g,
      [[x + off, y + off, 0], [x + w + off, y + off, 0], [x + w + off, y + d + off, 0], [x + off, y + d + off, 0]],
      'var(--shadow)', { stroke: 'none', sw: 0 });
    /* Un plan 2D collé sur une face : 1 px local = 1/U d'unité. 'y' = face +y, 'x' = face +x, 'top' = dessus */
    A.plane = (g, kind, x, y, z) => {
      const [tx, ty] = P(x, y, z);
      const m = kind === 'y' ? [C, S, 0, ZK] : kind === 'x' ? [C, -S, 0, ZK] : [C, S, -C, S];
      return el('g', { transform: `matrix(${m.map(n => n.toFixed(4)).join(' ')} ${tx.toFixed(2)} ${ty.toFixed(2)})` }, g);
    };
    /* Le sol en losanges, fondu sur les bords */
    A.grid = (g, x0, y0, x1, y1, o = {}) => {
      const gg = el('g', { style: 'stroke:var(--grid);stroke-width:1', mask: o.mask ? `url(#${o.mask})` : null }, g);
      for (let x = x0; x <= x1 + 1e-6; x++) { const [a, b] = P(x, y0), [c, d] = P(x, y1); el('line', { x1: a, y1: b, x2: c, y2: d }, gg); }
      for (let y = y0; y <= y1 + 1e-6; y++) { const [a, b] = P(x0, y), [c, d] = P(x1, y); el('line', { x1: a, y1: b, x2: c, y2: d }, gg); }
      return gg;
    };
    A.fade = (id, cx, cy, rx, ry) => {
      let defs = svg.querySelector('defs') || el('defs', {}, svg);
      const grad = el('radialGradient', { id: id + '-g', cx, cy, r: .5, gradientUnits: 'objectBoundingBox' }, defs);
      el('stop', { offset: '55%', 'stop-color': '#fff' }, grad); el('stop', { offset: '100%', 'stop-color': '#000' }, grad);
      const mk = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -4000, y: -4000, width: 8000, height: 8000 }, defs);
      el('ellipse', { cx, cy, rx, ry, fill: `url(#${id}-g)` }, mk);
      return id;
    };
    /* Un anneau au sol (cercle du monde → ellipse à l'écran) */
    A.ringPoint = (cx, cy, r, t, z = 0) => P(cx + r * Math.cos(t), cy + r * Math.sin(t), z);
    A.ring = (g, cx, cy, r, o = {}) => {
      const [sx, sy] = P(cx, cy, o.z || 0);
      return el('ellipse', { cx: sx, cy: sy, rx: r * Math.SQRT2 * C * U, ry: r * Math.SQRT2 * S * U,
        style: `fill:${col(o.fill || 'none')};stroke:${col(o.color || 'edge')};stroke-width:${o.sw ?? 1.3};${o.dash ? 'stroke-dasharray:' + o.dash : ''}` }, g);
    };

    /* Pastille : étiquette à l'écran (jamais déformée), collée à la chose */
    /* A.minFs : taille plancher (sur téléphone, le cadrage réduit tout) ; A.clip : la pastille reste dans le cadre visible
       A.fl(fs) : la même règle pour les textes posés sur les objets (9 px à l'écran au moins) */
    A.fl = fs => Math.max(fs, A.floor || 0);
    A.tag = (g, sx, sy, text, o = {}) => {
      const fs = Math.max(o.fs || 10.5, A.minFs || 0, A.floor || 0), padX = o.padX ?? 7, h = o.h ? Math.max(o.h, A.minFs ? Math.round(fs + 6) : 0) : Math.round(fs + 10);
      const iw = o.icon ? fs * 1.25 : 0;
      const w = Math.round(text.length * fs * CH + padX * 2 + iw);
      let x = o.anchor === 'start' ? sx : o.anchor === 'end' ? sx - w : sx - w / 2;
      if (A.clip) { const [x0, y0, x1, y1] = A.clip; x = Math.max(x0, Math.min(x1 - w, x)); sy = Math.max(y0 + h / 2, Math.min(y1 - h / 2, sy)); }
      const gg = el('g', { class: 'tag' + (o.cls ? ' ' + o.cls : '') }, g);
      el('rect', { x, y: sy - h / 2, width: w, height: h, rx: o.rx ?? h / 2,
        style: `fill:${o.fill ? col(o.fill) : 'var(--panel)'};stroke:${col(o.stroke || 'edge')};stroke-width:${o.sw ?? 1.2}` }, gg);
      if (o.icon) el('text', { x: x + padX + iw / 2 - 1, y: sy + fs * .36, 'text-anchor': 'middle',
        style: `font:700 ${fs}px var(--mono);fill:${col(o.iconColor || o.color || 'ink')}` }, gg, o.icon);
      el('text', { x: x + padX + iw, y: sy + fs * .36, style: `font:${o.weight || 600} ${fs}px var(--mono);fill:${col(o.color || 'ink')}` }, gg, text);
      return { g: gg, w, h, x };
    };
    /* Jeton lumineux : une action en cours */
    A.token = (g, sx, sy, o = {}) => {
      const gg = el('g', { class: 'token' }, g);
      el('circle', { cx: sx, cy: sy, r: (o.r || 5.5) * 2.1, style: 'fill:var(--token);opacity:.22' }, gg);
      el('circle', { cx: sx, cy: sy, r: o.r || 5.5, style: 'fill:var(--token);stroke:var(--edge);stroke-width:1.2' }, gg);
      return gg;
    };

    /* ── Le vocabulaire d'objets ───────────────────────────────────────────
       Règle : aucun objet sans sens. On dessine ce que le texte de l'étape dit, et rien d'autre :
       pas de décor, pas de métaphore (guichet, portique, prise, colis, classeur, bac, enveloppe ont
       été retirés de la boîte ; ils restent dans la charte pour mémoire). Un détail qui ne dit rien
       — une punaise, un voyant — s'enlève aussi : le rouge et l'ambre n'appartiennent qu'aux gardes.
       Ce que l'agent fait vraiment s'écrit dans le journal (voir plus bas), pas en objets. */

    /* Établi = un dossier. Une dalle ; la teinte du rôle passe dans la dalle ; la plaque porte le chemin */
    A.bench = (g, x, y, w, d, o = {}) => {
      const h = o.h ?? .45, gg = el('g', { class: 'bench' }, g);
      A.shadow(gg, x, y, w, d);
      const base = o.role ? tint('bench', o.role, o.pct ?? 45) : 'var(--m-bench)';
      A.box(gg, x, y, 0, w, d, h, null, { base });
      if (o.label) {
        const mx = 5, face = w * U, fs = A.fl(Math.min(8.2, (face - 2 * mx - 10) / (o.label.length * CH))), lw = o.label.length * fs * CH + 10;
        const x0 = Math.max(mx, Math.min((o.labelAt ?? .35) * U, face - mx - lw));
        const fp = A.plane(gg, 'y', x, y + d, h);
        el('rect', { x: x0, y: h * U * .2, width: lw, height: h * U * .6, rx: 2,
          style: `fill:var(--panel);stroke:var(--edge);stroke-width:1` }, fp);
        el('text', { x: x0 + 5, y: h * U * .5 + fs * .36, style: `font:600 ${fs.toFixed(2)}px var(--mono);fill:var(--ink)` }, fp, o.label);
      }
      return gg;
    };

    /* Feuille = un fichier, posée à plat. o.lines = [[largeur 0..1, couleur], …] */
    A.sheet = (g, x, y, z, w = 1, d = 1.3, o = {}) => {
      const gg = el('g', { class: 'sheet' }, g);
      A.box(gg, x, y, z, w, d, .05, 'paper', { sw: 1.1 });
      const tp = A.plane(gg, 'top', x, y, z + .05);
      const lines = o.lines || [[.7, 'ink-3'], [.9, 'line'], [.8, 'line'], [.6, 'line']];
      lines.forEach(([f, c], i) => el('rect', { x: .14 * U, y: (.18 + i * .24) * U * (d / 1.3), width: (w - .28) * f * U, height: (i === 0 ? .1 : .07) * U, rx: 1,
        style: `fill:${col(c)}` }, tp));
      if (o.title) el('text', { x: .14 * U, y: -.12 * U, style: `font:600 ${A.fl(7)}px var(--mono);fill:var(--ink-2)` }, tp, o.title);
      return gg;
    };

    /* CLAUDE.md = une consigne affichée, debout sur son pied — jamais couchée comme un fichier */
    A.notice = (g, x, y, z, o = {}) => {
      const w = o.w || 1.2, h = o.h || 1.5, gg = el('g', { class: 'notice' }, g);
      A.box(gg, x + w * .45, y + .02, z, .1, .1, .35, 'metal');
      A.box(gg, x, y, z + .3, w, .08, h, 'paper', { sw: 1.1 });
      const fp = A.plane(gg, 'y', x, y + .08, z + .3 + h);
      el('rect', { x: .1 * U, y: .14 * U, width: (w - .2) * U, height: .26 * U, rx: 1.5, style: 'fill:var(--accent)' }, fp);
      const ttl = o.title || 'CLAUDE.md', tfs = A.fl(Math.min(6.4, (w - .34) * U / (ttl.length * CH)));
      el('text', { x: w * U / 2, y: .14 * U + .13 * U + tfs * .36, 'text-anchor': 'middle', style: `font:700 ${tfs.toFixed(2)}px var(--mono);fill:var(--on-accent)` }, fp, ttl);
      for (let i = 0; i < 4; i++) el('rect', { x: .14 * U, y: (.58 + i * .2) * U, width: (w - .28) * U * (i % 2 ? .7 : .9), height: .06 * U, style: 'fill:var(--ink-3)' }, fp);
      return gg;
    };

    /* Terminal = le seul outil qui a un corps : un petit écran sombre */
    A.terminal = (g, x, y, z, o = {}) => {
      const w = o.w || 1.3, d = o.d || .9, h = o.h || .8, gg = el('g', { class: 'terminal' }, g);
      A.shadow(gg, x, y, w, d, .15);
      A.box(gg, x, y, z, w, d, h, 'term');
      const fp = A.plane(gg, 'y', x, y + d, z + h);
      el('rect', { x: .1 * U, y: .1 * U, width: (w - .2) * U, height: (h - .2) * U, rx: 2, style: 'fill:#141210;stroke:var(--edge);stroke-width:.8' }, fp);
      el('text', { x: .2 * U, y: .42 * U, style: `font:700 ${A.fl(A.narrow ? 10.5 : 8)}px var(--mono);fill:var(--term-fg)` }, fp, '>_');   // sur téléphone, lisible (9 px à l'écran au moins)
      return gg;
    };




    /* Mémoire = un meuble à trois tiroirs : faits, état, traces */
    A.drawers = (g, x, y, z = 0, o = {}) => {
      const w = o.w || 1.5, d = o.d || 1.1, h = o.h || 1.6, gg = el('g', { class: 'drawers' }, g);
      A.shadow(gg, x, y, w, d);
      A.box(gg, x, y, z, w, d, h, 'drawer');
      const fp = A.plane(gg, 'y', x, y + d, z + h);
      const labels = o.labels || ['faits', 'état', 'traces'];
      const dh = (h - .2) / labels.length;
      labels.forEach((t, i) => {
        const yy = (.1 + i * dh) * U;
        el('rect', { x: .1 * U, y: yy + 1.5, width: (w - .2) * U, height: dh * U - 3, rx: 1.5,
          style: `fill:${i === (o.hot ?? -1) ? 'var(--accent-soft)' : 'var(--panel)'};stroke:var(--edge);stroke-width:.9` }, fp);
        el('text', { x: .22 * U, y: yy + dh * U / 2 + 2.6, style: `font:600 ${A.fl(7)}px var(--mono);fill:var(--ink)` }, fp, t);
        el('rect', { x: (w - .42) * U, y: yy + dh * U / 2 - 1.2, width: .2 * U, height: 2.4, rx: 1, style: 'fill:var(--edge)' }, fp);
      });
      return gg;
    };




    /* L'humain = « vous » : un écran debout, la porte de l'application. Pas un personnage de l'atelier */
    A.you = (g, x, y, z = 0, o = {}) => {
      const W = o.w || 1.9, H = o.h || 2.5, gg = el('g', { class: 'you' }, g);
      A.shadow(gg, x + .3, y + .1, W - .6, .8, .2);
      A.box(gg, x + W / 2 - .5, y + .05, z, 1, .8, .1, 'metal');
      A.box(gg, x + W / 2 - .1, y + .35, z + .1, .2, .14, .45, 'metal');
      const z0 = z + .5;
      A.box(gg, x, y + .3, z0, W, .16, H, 'frame');
      const fp = A.plane(gg, 'y', x, y + .46, z0 + H);
      el('rect', { x: .1 * U, y: .1 * U, width: (W - .2) * U, height: (H - .2) * U, rx: 3, style: 'fill:var(--screen);stroke:var(--edge);stroke-width:.9' }, fp);
      const cx = W * U / 2;
      el('circle', { cx, cy: .62 * U, r: .25 * U, style: 'fill:var(--human)' }, fp);
      el('path', { d: `M${cx - .46 * U},${1.32 * U} C${cx - .46 * U},${.86 * U} ${cx + .46 * U},${.86 * U} ${cx + .46 * U},${1.32 * U} Z`, style: 'fill:var(--human)' }, fp);
      el('text', { x: cx, y: 1.62 * U, 'text-anchor': 'middle', style: `font:700 ${A.fl(8)}px var(--mono);fill:var(--ink)` }, fp, o.label || 'vous');
      if (o.buttons) o.buttons.forEach((b, i) => {
        const bw = (W - .5) * U / 2, bx = .2 * U + i * (bw + .1 * U), by = 1.82 * U;
        el('rect', { x: bx, y: by, width: bw, height: .36 * U, rx: 2.5,
          style: `fill:${o.pressed === i ? 'var(--accent)' : 'var(--panel)'};stroke:var(--edge);stroke-width:.9` }, fp);
        el('text', { x: bx + bw / 2, y: by + .18 * U + 2.6, 'text-anchor': 'middle', style: `font:700 ${A.fl(7)}px var(--mono);fill:${o.pressed === i ? 'var(--on-accent)' : 'var(--ink)'}` }, fp, b);
      });
      return { g: gg, fp, W, H, z0 };
    };

    /* ── Clawd : l'agent ──────────────────────────────────────────────────────
       Un sprite de face, en pixels de 16 × 10, épaissi vers le fond à 25° et posé sur son ombre.
       De face parce que c'est la mascotte : ses yeux doivent se lire même petits.
       Toujours le même corps, la même couleur. Le rôle vient d'ailleurs : la teinte de l'établi,
       le badge au-dessus de la tête, l'outil en main.
       (x, y, z) = le point du monde sous ses pattes.
       o.k : taille · o.pose : 'repos' | 'lit' | 'travaille' | 'decide' | 'attend' | 'montre' (bras levés, il désigne)
       o.look : -1 (regarde à gauche) … 1 (à droite) · o.role : 'ops' 'po' 'qa' 'cto' 'designer' 'archi' 'harness' 'editor' 'meta' 'rempart' 'legal' 'compta' 'da' 'nxt' */
    A.clawd = (g, x, y, z = 0, o = {}) => {
      const k = o.k ?? 1, pose = o.pose || 'repos', look = o.look || 0;
      const px = U * k * .13;                 // un pixel du sprite
      const [fx, fy] = P(x, y, z);
      const ox0 = fx - 8 * px, oy0 = fy - 10 * px;   // coin haut-gauche du sprite
      const dx = C * px * 1.7, dy = -S * px * 1.7;   // l'épaisseur, vers le fond
      const gg = el('g', { class: 'clawd' }, g);
      const sw = Math.max(1, Math.min(1.4, px * .24));
      const side = m => `color-mix(in oklab, var(--m-${m}), var(--lo) var(--k-right))`;
      const topc = m => `color-mix(in oklab, var(--m-${m}), var(--hi) var(--k-top))`;
      const st = f => `fill:${f};stroke:var(--edge);stroke-width:${sw};stroke-linejoin:round`;
      const R = (gx, gy, w, h, m = 'clawd', depth = 1) => {  // un bloc du sprite, avec sa tranche
        const X = ox0 + gx * px, Y = oy0 + gy * px, W = w * px, H = h * px, ex = dx * depth, ey = dy * depth;
        el('polygon', { points: `${X + W},${Y} ${X + W + ex},${Y + ey} ${X + W + ex},${Y + H + ey} ${X + W},${Y + H}`, style: st(side(m)) }, gg);
        el('polygon', { points: `${X},${Y} ${X + ex},${Y + ey} ${X + W + ex},${Y + ey} ${X + W},${Y}`, style: st(topc(m)) }, gg);
        el('rect', { x: X, y: Y, width: W, height: H, style: st(`var(--m-${m})`) }, gg);
      };
      const S2 = (gx, gy) => [ox0 + gx * px, oy0 + gy * px];
      // ombre au sol, décalée vers le fond comme l'épaisseur
      el('ellipse', { cx: fx + dx * .5, cy: fy + dy * .3, rx: 8.6 * px, ry: 2.3 * px, style: 'fill:var(--shadow)' }, gg);
      const armLY = pose === 'attend' || pose === 'montre' ? 1.2 : 3, armRY = pose === 'travaille' || pose === 'attend' || pose === 'montre' ? 1.2 : 3;
      [3, 5, 10, 12].forEach(lx => R(lx, 7, 1, 3));
      R(0, armLY, 2, 2);
      R(2, 0, 12, 7);
      if (o.role === 'harness') {  // baudrier : deux sangles et une ceinture, sur la face
        const hs = `fill:var(--m-harness);stroke:var(--edge);stroke-width:${sw * .8}`;
        el('rect', { x: S2(3.2, 0)[0], y: S2(0, 0)[1], width: px * 1.1, height: px * 5.2, style: hs }, gg);
        el('rect', { x: S2(11.7, 0)[0], y: S2(0, 0)[1], width: px * 1.1, height: px * 5.2, style: hs }, gg);
        el('rect', { x: S2(2, 0)[0], y: S2(0, 4.8)[1], width: px * 12, height: px * 1.2, style: hs }, gg);
        el('rect', { x: S2(7.3, 0)[0], y: S2(0, 4.65)[1], width: px * 1.4, height: px * 1.5, style: `fill:var(--m-metal);stroke:var(--edge);stroke-width:${sw * .8}` }, gg);
      }
      // les yeux : deux barres noires ; ils baissent pour lire, montent pour réfléchir, glissent vers ce qu'ils regardent
      const eh = pose === 'lit' ? 1.3 : 2.4, ey0 = pose === 'lit' ? 3.1 : pose === 'decide' ? 1.0 : 1.6;
      for (const ex0 of [4.5, 10.4]) {
        const [X, Y] = S2(ex0 + look * .8, ey0);
        el('rect', { x: X, y: Y, width: px * 1.1, height: px * eh, style: 'fill:var(--eye)' }, gg);
      }
      R(14, armRY, 2, 2);
      if (o.role === 'ops') {  // casque de chantier
        R(2.6, -.7, 10.8, .7, 'ops');
        R(4.4, -2.3, 7.2, 1.6, 'ops');
      }
      const hand = S2(16, armRY + 1);
      const sh = `stroke:var(--edge);stroke-width:${sw}`;
      if (o.role === 'po') {  // crayon tenu debout
        const [X, Y] = S2(15.2, armRY - 4.2);
        el('rect', { x: X, y: Y, width: px * 1, height: px * 4.6, style: `fill:var(--m-po);${sh}` }, gg);
        el('polygon', { points: `${X},${Y} ${X + px},${Y} ${X + px / 2},${Y - px * 1.5}`, style: `fill:var(--m-paper);${sh};stroke-linejoin:round` }, gg);
        el('rect', { x: X, y: Y + px * 4.6, width: px * 1, height: px * .7, style: `fill:var(--no);${sh}` }, gg);
      }
      if (o.role === 'qa') {  // loupe
        const [X, Y] = S2(17.6, armRY - 2.4);
        el('line', { x1: hand[0] - px * .2, y1: hand[1] - px * .6, x2: X - px * 1.2, y2: Y + px * 1.4, style: `stroke:var(--edge);stroke-width:${px * .7};stroke-linecap:round` }, gg);
        el('circle', { cx: X, cy: Y, r: px * 2.1, style: `fill:var(--glass);stroke:var(--m-qa);stroke-width:${px * .7}` }, gg);
        el('circle', { cx: X, cy: Y, r: px * 1.75, style: `fill:none;${sh}` }, gg);
        el('circle', { cx: X, cy: Y, r: px * 2.45, style: `fill:none;${sh}` }, gg);
      }
      if (o.role === 'cto') {  // clé
        const [X, Y] = S2(16.4, armRY - 3.6);
        el('rect', { x: X, y: Y + px * 1.2, width: px * 1, height: px * 3.4, rx: px * .3, style: `fill:var(--m-cto);${sh}` }, gg);
        el('path', { d: `M${X - px * .9},${Y + px * 1.4} a${px * 1.4},${px * 1.4} 0 1 1 ${px * 2.8},0 l${-px * .9},0 l0,${-px * 1} l${-px * 1},0 l0,${px * 1} z`, style: `fill:var(--m-cto);${sh};stroke-linejoin:round` }, gg);
      }
      if (o.role === 'designer') {  // pinceau
        const [X, Y] = S2(15.4, armRY - 3.8);
        el('rect', { x: X, y: Y + px * 1.6, width: px * .8, height: px * 3.4, style: `fill:var(--m-kraft);${sh}` }, gg);
        el('path', { d: `M${X - px * .1},${Y + px * 1.7} q${px * .5},${-px * 2.4} ${px * .5},${-px * 2.4} q0,0 ${px * .5},${px * 2.4} z`, style: `fill:var(--m-designer);${sh};stroke-linejoin:round` }, gg);
      }
      if (o.role === 'archi') {  // fiche électrique et son câble
        const [X, Y] = S2(16.3, armRY - 2.4);
        el('path', { d: `M${X + px * .7},${Y + px * 2.4} c0,${px * 3} ${px * 3},${px * 3} ${px * 3},${px * 7}`, style: `fill:none;stroke:var(--edge);stroke-width:${px * .45};stroke-linecap:round` }, gg);
        el('rect', { x: X - px * .2, y: Y, width: px * 1.8, height: px * 2.2, rx: px * .3, style: `fill:var(--m-archi);${sh}` }, gg);
        el('line', { x1: X + px * .3, y1: Y, x2: X + px * .3, y2: Y - px, style: `stroke:var(--edge);stroke-width:${px * .35}` }, gg);
        el('line', { x1: X + px * 1.1, y1: Y, x2: X + px * 1.1, y2: Y - px, style: `stroke:var(--edge);stroke-width:${px * .35}` }, gg);
      }
      if (o.role === 'editor') {  // une page de site : bandeau et deux lignes
        const [X, Y] = S2(15.2, armRY - 4.4);
        el('rect', { x: X, y: Y, width: px * 3.4, height: px * 4.2, rx: px * .3, style: `fill:var(--m-paper);${sh}` }, gg);
        el('rect', { x: X, y: Y, width: px * 3.4, height: px * 1.1, rx: px * .3, style: `fill:var(--m-editor);${sh}` }, gg);
        [2.0, 3.0].forEach(l => el('line', { x1: X + px * .6, y1: Y + px * l, x2: X + px * (l === 2 ? 2.8 : 2.0), y2: Y + px * l, style: `stroke:var(--ink-3);stroke-width:${px * .4}` }, gg));
      }
      if (o.role === 'meta') {  // un tableau de bord : trois barres
        const [X, Y] = S2(15.2, armRY - 4.4);
        el('rect', { x: X, y: Y, width: px * 3.6, height: px * 3.8, rx: px * .3, style: `fill:var(--m-paper);${sh}` }, gg);
        [[.5, 1.2], [1.4, 2.1], [2.3, 2.9]].forEach(([bx, bh]) => el('rect', { x: X + px * bx, y: Y + px * (3.3 - bh), width: px * .75, height: px * bh, style: `fill:var(--m-meta);stroke:var(--edge);stroke-width:${sw * .7}` }, gg));
      }
      if (o.role === 'rempart') {  // un bouclier
        const [X, Y] = S2(15.3, armRY - 4.0), w = px * 3.2, hh = px * 3.8;
        el('path', { d: `M${X},${Y} L${X + w},${Y} L${X + w},${Y + hh * .45} Q${X + w},${Y + hh * .85} ${X + w / 2},${Y + hh} Q${X},${Y + hh * .85} ${X},${Y + hh * .45} Z`, style: `fill:var(--m-rempart);${sh};stroke-linejoin:round` }, gg);
        el('line', { x1: X + w / 2, y1: Y + px * .5, x2: X + w / 2, y2: Y + hh - px * .6, style: `stroke:var(--edge);stroke-width:${sw * .8}` }, gg);
      }
      if (o.role === 'legal') {  // une balance
        const [X, Y] = S2(17, armRY - 4.6);
        el('line', { x1: X, y1: Y, x2: X, y2: Y + px * 4.6, style: `stroke:var(--edge);stroke-width:${px * .5};stroke-linecap:round` }, gg);
        el('line', { x1: X - px * 2, y1: Y + px * .6, x2: X + px * 2, y2: Y + px * .6, style: `stroke:var(--edge);stroke-width:${px * .45};stroke-linecap:round` }, gg);
        [-2, 2].forEach(d => el('path', { d: `M${X + px * (d - 1)},${Y + px * 1.9} Q${X + px * d},${Y + px * 3.1} ${X + px * (d + 1)},${Y + px * 1.9} Z`, style: `fill:var(--m-legal);${sh};stroke-linejoin:round` }, gg));
      }
      if (o.role === 'compta') {  // une calculatrice
        const [X, Y] = S2(15.3, armRY - 4.4);
        el('rect', { x: X, y: Y, width: px * 3, height: px * 3.9, rx: px * .4, style: `fill:var(--m-compta);${sh}` }, gg);
        el('rect', { x: X + px * .45, y: Y + px * .45, width: px * 2.1, height: px * .9, style: `fill:var(--m-paper);stroke:var(--edge);stroke-width:${sw * .6}` }, gg);
        [[.5, 1.8], [1.7, 1.8], [.5, 2.8], [1.7, 2.8]].forEach(([kx, ky]) => el('rect', { x: X + px * kx, y: Y + px * ky, width: px * .8, height: px * .6, style: 'fill:var(--m-paper)' }, gg));
      }
      if (o.role === 'da') {  // une palette
        const [X, Y] = S2(17.2, armRY - 2.2);
        el('ellipse', { cx: X, cy: Y, rx: px * 2.2, ry: px * 1.6, style: `fill:var(--m-da);${sh}` }, gg);
        [[-1, -.5], [0, -.8], [1, -.4]].forEach(([dx2, dy2]) => el('circle', { cx: X + px * dx2, cy: Y + px * dy2, r: px * .4, style: 'fill:var(--m-paper)' }, gg));
        el('circle', { cx: X + px * .6, cy: Y + px * .6, r: px * .45, style: `fill:var(--m-floor);stroke:var(--edge);stroke-width:${sw * .6}` }, gg);
      }
      if (o.role === 'nxt') {  // un panneau : la suite, par là
        const [X, Y] = S2(16.4, armRY - 4.8);
        el('line', { x1: X, y1: Y, x2: X, y2: Y + px * 5, style: `stroke:var(--edge);stroke-width:${px * .45};stroke-linecap:round` }, gg);
        el('path', { d: `M${X - px * .3},${Y + px * .2} L${X + px * 2.4},${Y + px * .2} L${X + px * 3.4},${Y + px * 1.1} L${X + px * 2.4},${Y + px * 2} L${X - px * .3},${Y + px * 2} Z`, style: `fill:var(--m-nxt);${sh};stroke-linejoin:round` }, gg);
      }
      if (o.role === 'dev') {  // un petit écran de code : deux chevrons
        const [X, Y] = S2(15.2, armRY - 4.2);
        el('rect', { x: X, y: Y, width: px * 3.8, height: px * 3.2, rx: px * .4, style: `fill:var(--m-dev);${sh}` }, gg);
        el('rect', { x: X + px * .45, y: Y + px * .45, width: px * 2.9, height: px * 2.3, style: `fill:var(--m-term);stroke:var(--edge);stroke-width:${sw * .6}` }, gg);
        el('path', { d: `M${X + px * 1.4},${Y + px * 1.0} l${-px * .6},${px * .6} l${px * .6},${px * .6} M${X + px * 2.4},${Y + px * 1.0} l${px * .6},${px * .6} l${-px * .6},${px * .6}`, style: `fill:none;stroke:var(--m-paper);stroke-width:${px * .35};stroke-linecap:round;stroke-linejoin:round` }, gg);
      }
      if (o.role === 'bi') {  // un camembert
        const [X, Y] = S2(17.4, armRY - 2.4), r = px * 2;
        el('circle', { cx: X, cy: Y, r, style: `fill:var(--m-paper);${sh}` }, gg);
        el('path', { d: `M${X},${Y} L${X},${Y - r} A${r},${r} 0 0 1 ${X + r * .95},${Y + r * .31} Z`, style: `fill:var(--m-bi);${sh};stroke-linejoin:round` }, gg);
      }
      const headY = oy0 + (o.role === 'ops' ? -2.3 : 0) * px + dy;
      const head = [fx + dx * .5, headY];
      if (pose === 'travaille' || pose === 'montre') {  // trois traits près de la main levée : l'effort, ou ce qu'il désigne
        for (let i = 0; i < 3; i++) {
          const a = (-60 + i * 40) * Math.PI / 180;
          el('line', { x1: hand[0] + Math.cos(a) * px * 2, y1: hand[1] - px + Math.sin(a) * px * 2, x2: hand[0] + Math.cos(a) * px * 3.4, y2: hand[1] - px + Math.sin(a) * px * 3.4,
            style: `stroke:var(--token);stroke-width:${Math.max(1.6, px * .35)};stroke-linecap:round` }, gg);
        }
      }
      let top = head[1];
      if (pose === 'decide' || pose === 'attend') {  // la bulle
        const bx = fx + 6 * px, by = oy0 - 5 * px;
        el('circle', { cx: fx + 3.4 * px, cy: oy0 - 1.6 * px, r: px * .55, style: `fill:var(--panel);stroke:var(--edge);stroke-width:${sw}` }, gg);
        el('rect', { x: bx - 13, y: by - 10, width: 28, height: 20, rx: 10, style: `fill:var(--panel);stroke:var(--edge);stroke-width:1.2` }, gg);
        if (pose === 'decide') [-6, 1, 8].forEach(d => el('circle', { cx: bx + d, cy: by, r: 1.9, style: 'fill:var(--ink)' }, gg));
        else el('path', { d: `M${bx - 3},${by - 7} l0,12 l3,-3 l2.6,5 l2.2,-1 l-2.6,-5 l4.4,0 z`, style: 'fill:var(--ink);stroke:var(--panel);stroke-width:.6;stroke-linejoin:round' }, gg);
        top = Math.min(top, by - 10);
      }
      if (o.role && o.badge !== false) {
        const names = { ops: 'OPS', po: 'PO', qa: 'QA', cto: 'CTO', designer: 'DESIGNER', archi: 'ARCHI', harness: 'HARNESS', editor: 'EDITOR', meta: 'META', rempart: 'REMPART', legal: 'LEGAL', compta: 'COMPTA', da: 'DA', nxt: 'NXT', dev: 'DEV', bi: 'BI' };
        const bubble = pose === 'decide' || pose === 'attend';
        A.tag(gg, bubble ? fx - 3 * px : head[0], (bubble ? head[1] : top) - 14, o.badgeText || names[o.role], { fill: `var(--m-${o.role})`, fs: 9.5, weight: 800 });
      }
      const eye = S2(8 + look * .8, ey0 + eh / 2);
      return { g: gg, head, hand, eye, px };
    };

    return A;
  }
  return { scene, el, col, C, S, ZK, U0 };
})();


