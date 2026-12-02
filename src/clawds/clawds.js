// Guide vibe.bymaxi.me dans la DA de clawds.fr : outils calculés au build.
// Porté de src/clawds.js du Designer (livrables/bymaxime/depots, 02/12/2026), avec les glyphes V, B et E.

// Police de pixels 5 × 5, au dessin des lettres de CLAWDS (C, L, A, S relevées sur le logo du site ;
// P, R, O, F, I, H, N dessinées par le Designer sur la même grille).
const F = {
  A: ['.###.', '#...#', '#####', '#...#', '#...#'], C: ['.####', '#....', '#....', '#....', '.####'],
  F: ['#####', '#....', '####.', '#....', '#....'], H: ['#...#', '#...#', '#####', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], L: ['#....', '#....', '#....', '#....', '#####'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '####.', '#....', '#....'], R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  S: ['.####', '#....', '.###.', '....#', '####.'],
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'], B: ['####.', '#...#', '####.', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'],
};

/** @param {string} mot */
export function motPixels(mot) {
  const T = 14; let x = 0; /** @type {string[]} */ const avant = []; /** @type {string[]} */ const arriere = [];
  for (const ch of mot) {
    const g = F[/** @type {keyof typeof F} */ (ch)]; if (!g) { x += 3 * T; continue; }
    g.forEach((ligne, r) => [...ligne].forEach((c, k) => {
      if (c === '#') { avant.push(`M${x + k * T} ${r * T}h14v14h-14z`); arriere.push(`M${x + k * T + 6} ${r * T + 6}h14v14h-14z`); }
    }));
    x += (g[0].length + 1) * T;
  }
  const a = avant.join(''), b = arriere.join('');
  return `<svg viewBox="-3 -3 ${x + 8} 82" role="img" aria-label="${mot}">`
    + `<path d="${b}" style="fill:none;stroke:#D97757;stroke-width:6;stroke-linejoin:miter"/><path d="${b}" style="fill:none;stroke:var(--panel);stroke-width:3.6"/>`
    + `<path d="${b}" style="fill:none;stroke:#D97757;stroke-width:1.4"/><path d="${b}" style="fill:var(--panel)"/>`
    + `<path d="${a}" style="fill:#D97757;stroke:rgba(0,0,0,.2);stroke-width:.7"/></svg>`;
}

export const I = {
  github: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
  theme: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 1.8a6.2 6.2 0 010 12.4z" fill="currentColor"/></svg>',
  retour: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M13 8H3.5M7.5 3.5L3 8l4.5 4.5"/></svg>',
  fleche: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5"/></svg>',
  bas: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 2.5v10M3.5 8.5L8 13l4.5-4.5"/></svg>',
};
