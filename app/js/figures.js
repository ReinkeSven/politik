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
  if (name === 'mappe') return figSvgMappe(nums);
  if (name !== 'organe') return '';
  return `<svg viewBox="0 0 362 312" class="bfig" role="img" aria-label="Organe der Gemeinde und ihre Beziehungen">${organe(nums)}</svg>`;
}

/* ---------- Schaubild aus der Mappe: Aufbau einer Gemeinde (ohne Verwaltungsausschuss) ---------- */

export const MAPPE_BOXES = ['Bürgermeister', 'Gemeinderat', 'Verwaltung', 'Bürgerinnen und Bürger', 'Ausschüsse'];

const MB = { // [x, y, w, Name, Aufgabe]
  bm: [120, 46, 110, 'Bürgermeister', 'vertritt nach außen'],
  rat: [10, 126, 110, 'Gemeinderat', 'fasst Beschlüsse'],
  vw: [240, 126, 110, 'Verwaltung', 'führt Beschlüsse aus'],
  bg: [112, 238, 134, 'Bürgerinnen und Bürger', ''],
  aus: [2, 238, 106, 'Ausschüsse', 'bereiten Beschlüsse vor'],
};

/* Pfeile: [Nr, Pfad, Spitze von, Spitze nach, Beschriftung: [x, y, anchor, Zeilen]] */
const MA = [
  [1, 'M130 238 L96 164', [130, 238], [96, 164], [118, 200, 'start', ['wählen']]],
  [2, 'M220 238 L220 82', [220, 238], [220, 82], [225, 205, 'start', ['wählen']]],
  [3, 'M128 82 L100 124', [128, 82], [100, 124], [124, 98, 'start', ['leitet und ist', 'stimmberechtigtes', 'Mitglied']]],
  [4, 'M24 126 Q8 46 118 58', [60, 50], [118, 58], [46, 96, 'start', ['kontrolliert']]],
  [5, 'M230 70 L298 124', [230, 70], [298, 124], [266, 88, 'start', ['leitet']]],
  [6, 'M120 138 L238 138', [120, 138], [238, 138], [165, 133, 'middle', ['kontrolliert']]],
  [7, 'M240 154 L122 154', [240, 154], [122, 154], [170, 167, 'middle', ['schlägt Maßnahmen vor']]],
  [8, 'M55 162 L55 236', [55, 162], [55, 236], [60, 204, 'start', ['bildet']]],
];
export const MAPPE_NUMS = MA.map(a => a[0]);

function mbox([x, y, w, name, job], showJob) {
  const h = 36;
  const two = showJob && job;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="obox"/>`
    + `<text x="${x + w / 2}" y="${y + (two ? 15 : 22)}" text-anchor="middle" class="otxt">${name}</text>`
    + (two ? `<text x="${x + w / 2}" y="${y + 29}" text-anchor="middle" class="ojob">${job}</text>` : '');
}

function mhead([x1, y1], [x2, y2]) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 8, W = 4;
  const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
  return `<polygon points="${[[x2, y2], [bx - W * Math.sin(a), by + W * Math.cos(a)], [bx + W * Math.sin(a), by - W * Math.cos(a)]].map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" class="ohead"/>`;
}

/** nums: Liste der Pfeilnummern (Übung: Nummern statt Beschriftung); jobs: Aufgaben in den Kästen zeigen */
function mappe(nums, jobs) {
  let out = Object.values(MB).map(b => mbox(b, jobs)).join('');
  for (const [n, d, from, to, [lx, ly, anchor, lines]] of MA) {
    out += `<path d="${d}" class="oarr"/>` + mhead(from, to);
    if (nums) {
      if (!nums.includes(n)) continue;
      const cx = anchor === 'middle' ? lx : anchor === 'start' ? lx + 9 : lx - 9;
      out += `<circle cx="${cx}" cy="${ly - 3}" r="9" class="numc"/><text x="${cx}" y="${ly + 1}" text-anchor="middle" class="numt" style="font-size:11px">${n}</text>`;
    } else {
      out += lines.map((t, k) => `<text x="${lx}" y="${ly + k * 10}" text-anchor="${anchor}" class="olbl">${t}</text>`).join('');
    }
  }
  return out;
}

export function figSvgMappe(nums = null, jobs = !nums) {
  return `<svg viewBox="0 0 360 282" class="bfig" role="img" aria-label="Aufbau einer Gemeinde">${mappe(nums, jobs)}</svg>`;
}
