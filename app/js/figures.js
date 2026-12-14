// Abbildung: Organe der Gemeinde mit nummerierten Beziehungen (wie im Buch, Kompetenztest Aufgabe 8).
// figSvg('organe', nums): nums = Liste der hervorgehobenen Pfeilnummern; ohne nums sind alle Pfeile normal.

export const ORGAN_BOXES = ['Bürgermeister/in', 'Verwaltungsausschuss', 'Ratsvorsitzende/r', 'Gemeindeverwaltung', 'Ratsausschüsse', 'Rat', 'Bürgerinnen und Bürger'];

/* Pfeile: [Nummer, x1, y1, x2, y2, Plakette x, Plakette y] (Spitze bei x2, y2) */
const ARROWS = [
  [1, 156, 262, 82, 58, 100, 140],
  [1, 236, 262, 276, 117, 272, 205],
  [2, 122, 32, 240, 50, 180, 25],
  [3, 247, 80, 224, 96, 231, 70],
  [4, 112, 56, 140, 89, 140, 64],
  [5, 253, 96, 222, 163, 250, 140],
  [6, 324, 115, 324, 148, 340, 131],
  [7, 116, 168, 150, 123, 151, 149],
  [8, 40, 56, 40, 163, 26, 110],
];
export const ARROW_NUMS = [...new Set(ARROWS.map(a => a[0]))];

const box = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="obox"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" class="otxt">${t}</text>`;

function arrow([, x1, y1, x2, y2], dim) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = 8, W = 4;
  const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
  const head = [[x2, y2], [bx - W * Math.sin(a), by + W * Math.cos(a)], [bx + W * Math.sin(a), by - W * Math.cos(a)]];
  const d = dim ? ' dim' : '';
  return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" class="oarr${d}"/><polygon points="${head.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" class="ohead${d}"/>`;
}

function badge([n, , , , , cx, cy], dim) {
  const d = dim ? ' dim' : '';
  return `<circle cx="${cx}" cy="${cy}" r="9" class="numc${d}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="numt${d}" style="font-size:11px">${n}</text>`;
}

function pie(cx, cy, r) {
  const shares = [0.24, 0.12, 0.2, 0.3, 0.14];   // Sitzanteile der Fraktionen A–E (Beispiel)
  const letters = ['B', 'C', 'D', 'E', 'A'];
  let a0 = -Math.PI / 2 - 0.5, out = '';
  shares.forEach((s, k) => {
    const a1 = a0 + s * 2 * Math.PI;
    const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
    out += `<path d="M${cx} ${cy} L${p(a0)} A${r} ${r} 0 ${s > 0.5 ? 1 : 0} 1 ${p(a1)} Z" class="pie pie${k}"/>`;
    const am = (a0 + a1) / 2;
    out += `<text x="${(cx + r * 0.72 * Math.cos(am)).toFixed(1)}" y="${(cy + r * 0.72 * Math.sin(am) + 4).toFixed(1)}" text-anchor="middle" class="plet">${letters[k]}</text>`;
    a0 = a1;
  });
  return out + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#4b5563" stroke-width="1.3"/>`
    + `<rect x="${cx - 17}" y="${cy - 10}" width="34" height="18" rx="2" class="ratlbl"/><text x="${cx}" y="${cy + 3}" text-anchor="middle" class="otxt">Rat</text>`;
}

function organe(nums) {
  const hi = nums ? new Set(nums) : null;
  const dim = n => hi && !hi.has(n);
  return box(8, 20, 114, 36, 'Bürgermeister/in')
    + box(96, 90, 126, 32, 'Verwaltungsausschuss')
    + box(130, 164, 104, 30, 'Ratsvorsitzende/r')
    + box(4, 164, 112, 30, 'Gemeindeverwaltung')
    + box(272, 149, 88, 30, 'Ratsausschüsse')
    + pie(298, 70, 52)
    + `<ellipse cx="190" cy="284" rx="140" ry="24" class="obuerg"/><text x="190" y="288" text-anchor="middle" class="otxt">Bürgerinnen und Bürger</text>`
    + ARROWS.map(a => arrow(a, dim(a[0]))).join('')
    + ARROWS.map(a => badge(a, dim(a[0]))).join('');
}

export function figSvg(name, nums = null) {
  if (name !== 'organe') return '';
  return `<svg viewBox="0 0 362 312" class="bfig" role="img" aria-label="Organe der Gemeinde und ihre Beziehungen">${organe(nums)}</svg>`;
}
