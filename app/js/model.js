// Logik ohne DOM: Zahlen, Zufall, Aufgabengeneratoren (Politik: Gemeinde), Prüfen, Lernstand. Reine Funktionen, Zufall wird übergeben.

/* ---------- Zahlen ---------- */

/** 2073600 → "2 073 600", 16.25 → "16,3" (digits Nachkommastellen) */
export function fmt(x, digits = 0) {
  const s = (Math.round(x * 10 ** digits) / 10 ** digits).toFixed(digits);
  const [i, d] = s.split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? ',' + d : '');
}

/** Liest "1 200", "1.200", "12,5", "12.5", "400x", "400-fach" */
export function parseNum(str) {
  let s = String(str).trim().toLowerCase().replace(/-?fach$/, '').replace(/x$/, '').replace(/[\s\u202f]/g, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

/* ---------- Prüfen ---------- */

export function checkInput(item, str) {
  const v = parseNum(str);
  return !Number.isNaN(v) && Math.abs(v - item.a) <= (item.tol || 1e-9);
}

/** Auswahlfelder: je Zeile richtig oder falsch */
export const checkSelects = (item, values) => item.rows.map((r, k) => values[k] === r.a);

/** Reihenfolge: seq enthält die Indizes von item.a in der getippten Reihenfolge */
export const checkOrder = (item, seq) => seq.length === item.a.length && seq.every((v, k) => v === k);

/* ---------- Zufall ---------- */

export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];
export function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Aufgabengeneratoren ----------
   Aufgaben sind Datenobjekte:
   choice:  { kind, q, fig?, opts: [Text], a, why }
   selects: { kind, q, fig?, rows: [{ label, num?, a }], opts: [Text], why? }   je Zeile ein Auswahlfeld
   order:   { kind, q, a: [Schritte in richtiger Reihenfolge], why? }
   fig: { svg: Name, nums?: [hervorgehobene Nummern] } oder { code: Text }; gezeichnet wird in der Oberfläche.
   Signatur: GEN[name](rand, Stufe 0..2, data, arg). data kommt aus content.js. */

export const GEN = {
  /** Aufgaben der Gemeinde: Pflicht, freiwillig, Auftrag. Stufe 0: 3 Aufgaben, 1: 5, 2: 7 (jede Art mindestens einmal) */
  taskType(rand, lvl, data) {
    const n = [3, 5, 7][lvl];
    const one = [0, 1, 2].map(t => pick(rand, data.tasks.filter(x => x.a === t)));
    const rest = shuffle(data.tasks.filter(x => !one.includes(x)), rand).slice(0, n - 3);
    const ts = shuffle([...one, ...rest], rand);
    return { kind: 'selects', fixed: true, q: 'Ist das eine Pflichtaufgabe, eine freiwillige Aufgabe oder eine Auftragsangelegenheit?',
      hint: lvl === 0 ? 'Frag dich: <b>Muss</b> die Gemeinde das tun? Und wenn ja: Darf sie selbst entscheiden, <b>wie</b>?' : '',
      rows: ts.map(t => ({ label: t.name, a: data.TASK_TYPES[t.a] })), opts: data.TASK_TYPES,
      why: 'Pflicht: muss, Gemeinde entscheidet wie. Freiwillig: kann. Auftrag: muss, Bund oder Land schreiben vor, wie.' };
  },

  /** Einnahmen der Gemeinde zuordnen */
  income(rand, lvl, data) {
    const n = [3, 4, 5][lvl];
    const xs = shuffle(data.incomes, rand).slice(0, n);
    return { kind: 'selects', fixed: true, q: 'Welche Art von Einnahme ist das?',
      hint: lvl === 0 ? 'Gegenleistung für eine bestimmte Leistung = Gebühr. Geld mit festem Zweck vom Land = zweckgebunden.' : '',
      rows: xs.map(x => ({ label: x.name, a: data.INCOME_TYPES[x.a] })), opts: data.INCOME_TYPES };
  },

  /** Verbindlich entscheiden oder nur empfehlen (Kompetenztest Aufgabe 5) */
  power(rand, lvl, data) {
    const n = [3, 4, 6][lvl];
    const one = [0, 1].map(t => pick(rand, data.organs.filter(x => x.a === t)));
    const xs = shuffle([...one, ...shuffle(data.organs.filter(x => !one.includes(x)), rand).slice(0, n - 2)], rand);
    return { kind: 'selects', fixed: true, q: 'Darf diese Stelle verbindlich entscheiden oder nur empfehlen bzw. vorbereiten?',
      hint: lvl === 0 ? 'Verbindlich entscheiden dürfen nur drei: Rat, Verwaltungsausschuss, Bürgermeister/in.' : '',
      rows: xs.map(x => ({ label: x.name, a: data.POWER[x.a] })), opts: data.POWER,
      why: 'Rat, Verwaltungsausschuss und Bürgermeister/in (laufende Verwaltung) entscheiden. Fachausschüsse und Verwaltung bereiten vor.' };
  },

  /** Pfeile im Schaubild deuten (Kompetenztest Aufgabe 8): Stufe 0 drei Pfeile, 1 fünf, 2 alle acht */
  relation(rand, lvl, data) {
    const all = Object.keys(data.relations).map(Number);
    const nums = shuffle(all, rand).slice(0, [3, 5, 8][lvl]).sort((x, y) => x - y);
    return { kind: 'selects', q: 'Was bedeuten die markierten Pfeile im Schaubild?', fig: { svg: 'organe', nums },
      hint: lvl === 0 ? 'Lies jeden Pfeil als Satz: „[Start] … [Ziel]“, z. B. „Der Rat … die Ratsausschüsse“.' : '',
      rows: nums.map(n => ({ label: String(n), num: true, a: data.relations[n].kurz })),
      opts: shuffle(nums.map(n => data.relations[n].kurz), rand),
      why: nums.map(n => `<b>${n}:</b> ${data.relations[n].lang}`).join('<br>') };
  },

  /** Stimmzettel der Ratswahl prüfen (Kompetenztest Aufgabe 6) */
  ballot(rand, _lvl, data) {
    const [p1, p2, p3] = shuffle(data.parties, rand);
    const [n1, n2] = shuffle(data.people, rand);
    const cases = [
      [[[`${p1}, Bewerber/in ${n1}`, 3]], 0, 'Alle drei Stimmen für eine Person: kumuliert (gehäufelt).'],
      [[[`${p1} (ganze Liste)`, 2]], 0, 'Zwei Stimmen auf dieselbe Liste: kumuliert. Die dritte Stimme muss man nicht vergeben.'],
      [[[`${p1} (ganze Liste)`, 1], [`${p2}, Bewerber/in ${n1}`, 1], [`${p3} (ganze Liste)`, 1]], 1, 'Je eine Stimme für drei verschiedene Wahlvorschläge: panaschiert.'],
      [[[`${p1}, Bewerber/in ${n1}`, 1], [`${p2}, Bewerber/in ${n2}`, 1]], 1, 'Zwei Stimmen auf zwei verschiedene Parteien: panaschiert.'],
      [[[`${p1}, Bewerber/in ${n1}`, 2], [`${p2} (ganze Liste)`, 1]], 2, 'Zwei Stimmen gehäufelt (kumuliert) und eine Stimme an eine andere Partei (panaschiert).'],
      [[[`${p1} (ganze Liste)`, 1]], 3, 'Nur eine Stimme: gültig. Man darf bis zu drei Stimmen vergeben, muss es aber nicht.'],
      [[[`${p1}, Bewerber/in ${n1}`, 1]], 3, 'Nur eine Stimme: gültig, weil man höchstens drei Stimmen vergeben darf, aber nicht alle nutzen muss.'],
      [[[`${p1}, Bewerber/in ${n1}`, 3], [`${p2} (ganze Liste)`, 1]], 4, 'Vier Kreuze sind mehr als drei Stimmen: Der Stimmzettel ist ungültig.'],
      [[[`${p1} (ganze Liste)`, 2], [`${p2}, Bewerber/in ${n2}`, 2]], 4, 'Vier Kreuze sind mehr als drei Stimmen: Der Stimmzettel ist ungültig.'],
    ];
    const [marks, a, why] = pick(rand, cases);
    const code = marks.map(([who, k]) => `${who}: ${'✗'.repeat(k)}`).join('\n');
    return { kind: 'choice', fixed: true, q: 'Wahl des Rates. So hat jemand angekreuzt. Was stimmt?', fig: { code }, opts: data.BALLOT, a, why };
  },

  /** Ist ein Bürgerentscheid zulässig? (Kompetenztest Aufgabe 7) */
  entscheid(rand, _lvl, data) {
    const m = pick(rand, data.matters);
    return { kind: 'choice', fixed: true, q: `Ist ein Bürgerentscheid zulässig?<br><b>${m.name}</b>`, opts: data.ENTSCHEID, a: m.a, why: m.why };
  },
  /** Aufgabenverteilung zwischen den Organen: wer macht was? */
  who(rand, lvl, data) {
    const xs = shuffle(data.jobs, rand).slice(0, [3, 4, 5][lvl]);
    return { kind: 'selects', fixed: true, q: 'Wer ist dafür zuständig?',
      hint: lvl === 0 ? 'Der Rat entscheidet das Wichtige, Ausschüsse beraten, Bürgermeister/in und Verwaltung setzen um.' : '',
      rows: xs.map(x => ({ label: x.name, a: data.WHO[x.a] })), opts: data.WHO };
  },

  /** Aktives und passives Wahlrecht bei der Kommunalwahl */
  voter(rand, _lvl, data) {
    const name = pick(rand, data.names);
    const age = pick(rand, data.ages);
    const [nat, eu] = pick(rand, data.nations);
    const qs = [
      ['den Rat wählen', eu && age >= 16, 'Wählen (aktives Wahlrecht): ab 16, Deutsche und EU-Bürger.'],
      ['in den Rat gewählt werden', eu && age >= 18, 'In den Rat gewählt werden (passives Wahlrecht): ab 18, Deutsche und EU-Bürger.'],
      ['Bürgermeister/in werden', eu && age >= 23 && age < 67, 'Bürgermeister/in werden: 23 bis 66 Jahre, Deutsche und EU-Bürger.'],
    ];
    const [what, ok, rule] = pick(rand, qs);
    const reason = !eu ? `Die ${nat}e Staatsangehörigkeit ist keine EU-Staatsangehörigkeit.` : ok ? 'Alter und Staatsangehörigkeit passen.' : 'Das Alter passt nicht.';
    return { kind: 'choice', fixed: true, q: `${name} ist ${age} Jahre alt, hat die ${nat}e Staatsangehörigkeit und wohnt seit Jahren in der Gemeinde.<br>Darf ${name} <b>${what}</b>?`,
      opts: ['ja', 'nein'], a: ok ? 0 : 1, why: `${rule} ${reason}` };
  },

  /** Wahlgrundsätze ihrer Bedeutung zuordnen */
  principle(rand, lvl, data) {
    const xs = shuffle(data.principles, rand).slice(0, [3, 4, 5][lvl]);
    return { kind: 'selects', q: 'Ordne jedem Wahlgrundsatz seine Bedeutung zu.', rows: xs.map(x => ({ label: x.name, a: x.fn })), opts: xs.map(x => x.fn) };
  },
  /** Schaubild aus der Mappe: Pfeile beschriften. Stufe 0: 4 Pfeile, 1: 6, 2: alle 8 */
  mappeRel(rand, lvl, data) {
    const rels = data.mappe.rels;
    const nums = shuffle(Object.keys(rels).map(Number), rand).slice(0, [4, 6, 8][lvl]).sort((x, y) => x - y);
    return { kind: 'selects', q: 'Was bedeuten die nummerierten Pfeile? (Aufbau einer Gemeinde)', fig: { svg: 'mappe', nums },
      hint: lvl === 0 ? 'Lies jeden Pfeil als Satz: „Der Gemeinderat … die Verwaltung.“' : '',
      rows: nums.map(n => ({ label: String(n), num: true, a: rels[n] })),
      opts: shuffle([...new Set(Object.values(rels))], rand),
      why: nums.map(n => `<b>${n}:</b> ${data.mappe.pairs[n].replace('→', `<b>${rels[n]}</b> →`)}`).join('<br>') };
  },

  /** Schaubild aus der Mappe: wer hat welche Aufgabe? */
  mappeJob(rand, lvl, data) {
    const xs = shuffle(data.mappe.jobs, rand).slice(0, [3, 4, 5][lvl]);
    return { kind: 'selects', q: 'Welche Aufgabe hat wer?', rows: xs.map(x => ({ label: x.name, a: x.a })), opts: xs.map(x => x.a) };
  },
};

/**
 * Baut die Aufgabenliste einer Übung.
 * ex: { items?: Aufgaben, gens?: [[Generator, Anzahl, arg?]], pick?: [[Übungs-ID, Anzahl]], mix?: true, scaffold?: true }
 * scaffold: Die k-te Aufgabe eines Generators bekommt Stufe k (0 = viel Hilfe, 2 = wie in der KA).
 */
export function buildItems(ex, rand, lookup = () => null, data = {}) {
  let list = ex.pickItems ? shuffle(ex.items || [], rand).slice(0, ex.pickItems) : [...(ex.items || [])];
  for (const [id, n] of ex.pick || []) {
    const src = lookup(id);
    if (src) list.push(...shuffle(src.items || [], rand).slice(0, n));
  }
  for (const [g, n, arg] of ex.gens || []) for (let k = 0; k < n; k++) list.push(GEN[g](rand, ex.scaffold ? Math.min(k, 2) : 2, data, arg));
  if (ex.mix) list = shuffle(list, rand);
  return list.map(it => shuffleOpts(it, rand));
}

/** Mischt Antworten (choice), Auswahllisten (selects) und Startreihenfolge (order) */
export function shuffleOpts(it, rand) {
  if (it.kind === 'choice' && !it.fixed) {
    const order = shuffle(it.opts.map((_, i) => i), rand);
    return { ...it, opts: order.map(i => it.opts[i]), a: order.indexOf(it.a) };
  }
  if (it.kind === 'selects' && !it.fixed && !it.fig?.svg) return { ...it, opts: shuffle(it.opts, rand) };
  if (it.kind === 'order') {
    let shown;
    do shown = shuffle(it.a.map((_, i) => i), rand); while (it.a.length > 1 && shown.every((v, k) => v === k));
    return { ...it, shown };
  }
  return it;
}

/* ---------- Lernstand ---------- */

export const KEY = 'rathaus-v1';
export const freshState = () => ({ v: 1, ex: {} });

export function migrate(o) {
  const f = freshState();
  if (!o || typeof o !== 'object') return f;
  return { ...f, ...o, ex: { ...(o.ex || {}) } };
}

export function recordExercise(S, id, score, total) {
  const r = total ? score / total : 0;
  const old = S.ex[id] || { best: 0, runs: 0 };
  return { ...S, ex: { ...S.ex, [id]: { best: Math.max(old.best, r), last: r, runs: old.runs + 1 } } };
}

export function topicProgress(S, topic) {
  const done = topic.exercises.filter(e => S.ex[e.id]).length;
  return { done, total: topic.exercises.length };
}
