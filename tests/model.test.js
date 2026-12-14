import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSelects, checkOrder, seeded, GEN, buildItems, shuffleOpts, recordExercise, migrate, freshState, topicProgress } from '../app/js/model.js';
import { TOPICS, DATA, exerciseById, TASK_TYPES } from '../app/js/content.js';
import { figSvg, ARROW_NUMS, ORGAN_BOXES, MAPPE_BOXES, MAPPE_NUMS } from '../app/js/figures.js';

test('Prüfen: Auswahlfelder, Reihenfolge', () => {
  assert.deepEqual(checkSelects({ rows: [{ a: 'x' }, { a: 'y' }] }, ['x', 'z']), [true, false]);
  assert.ok(checkOrder({ a: ['a', 'b', 'c'] }, [0, 1, 2]));
  assert.ok(!checkOrder({ a: ['a', 'b', 'c'] }, [1, 0, 2]));
});

test('Schaubild: alle Organe und Pfeile 1–8 vorhanden, Bedeutungen vollständig', () => {
  const svg = figSvg('organe');
  for (const b of ORGAN_BOXES) assert.ok(svg.includes(`>${b}<`), b);
  assert.deepEqual([...ARROW_NUMS].sort((x, y) => x - y), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(Object.keys(DATA.relations).map(Number), ARROW_NUMS.slice().sort((x, y) => x - y));
  assert.equal(new Set(Object.values(DATA.relations).map(r => r.kurz)).size, 8);
  assert.ok(figSvg('organe', [2]).includes('dim'));
});

test('Schaubild aus der Mappe: Kästen, Pfeile, Daten passen zusammen', () => {
  const svg = figSvg('mappe');
  for (const b of MAPPE_BOXES) assert.ok(svg.includes(`>${b}<`), b);
  assert.deepEqual(MAPPE_NUMS, Object.keys(DATA.mappe.rels).map(Number));
  assert.ok(!svg.includes('Verwaltungsausschuss'));
  const ex = figSvg('mappe', [3]);
  assert.ok(!ex.includes('stimmberechtigtes') && !ex.includes('fasst Beschlüsse'), 'Übungsbild verrät keine Lösung');
  const rand = seeded(8);
  for (let k = 0; k < 60; k++) {
    const r = GEN.mappeRel(rand, k % 3, DATA);
    assert.equal(r.rows.length, [4, 6, 8][k % 3]);
    for (const row of r.rows) assert.ok(r.opts.includes(row.a));
    const j = GEN.mappeJob(rand, k % 3, DATA);
    for (const row of j.rows) assert.ok(j.opts.includes(row.a));
  }
});

test('Fokus ohne Verwaltungsausschuss', () => {
  const rand = seeded(6);
  for (const t of TOPICS.filter(x => x.focus)) for (const ex of t.exercises) for (let k = 0; k < 30; k++) {
    for (const it of buildItems(ex, rand, exerciseById, DATA)) {
      const txt = JSON.stringify(it);
      assert.ok(!/Verwaltungsausschuss|Ratsvorsitz|Beigeordnete/.test(txt), `${ex.id}: ${it.q}`);
    }
  }
});

test('Generatoren: Stufen und Lösungen wählbar', () => {
  const rand = seeded(7);
  for (let k = 0; k < 200; k++) {
    const lvl = k % 3;
    const t = GEN.taskType(rand, lvl, DATA);
    assert.equal(t.rows.length, [3, 5, 7][lvl]);
    assert.equal(new Set(t.rows.map(r => r.a)).size, 3, 'jede Aufgabenart vorhanden');
    assert.equal(new Set(t.rows.map(r => r.label)).size, t.rows.length);
    const p = GEN.power(rand, lvl, DATA);
    assert.equal(p.rows.length, [3, 4, 6][lvl]);
    assert.equal(new Set(p.rows.map(r => r.a)).size, 2);
    const r = GEN.relation(rand, lvl, DATA);
    assert.equal(r.rows.length, [3, 5, 8][lvl]);
    assert.deepEqual(r.fig.nums, r.rows.map(x => Number(x.label)));
    for (const it of [t, p, r, GEN.income(rand, lvl, DATA)]) for (const row of it.rows) assert.ok(it.opts.includes(row.a));
    const b = GEN.ballot(rand, lvl, DATA);
    const marks = [...b.fig.code].filter(c => c === '✗').length;
    assert.equal(b.a === 4, marks > 3, b.fig.code);
    assert.equal(b.a === 3, marks === 1, b.fig.code);
    const e = GEN.entscheid(rand, lvl, DATA);
    assert.ok(e.a >= 0 && e.a < e.opts.length);
  }
});

test('Wahlrecht: Regeln für Wählen, Rat, Bürgermeister', () => {
  const rand = seeded(3);
  const seen = new Set();
  for (let k = 0; k < 500; k++) {
    const it = GEN.voter(rand, 0, DATA);
    const age = Number(it.q.match(/ist (\d+) Jahre/)[1]);
    const eu = DATA.nations.find(([n]) => it.q.includes(`die ${n}e Staats`))[1];
    const ok = it.a === 0;
    if (it.q.includes('den Rat wählen')) assert.equal(ok, eu && age >= 16, it.q);
    else if (it.q.includes('in den Rat gewählt')) assert.equal(ok, eu && age >= 18, it.q);
    else assert.equal(ok, eu && age >= 23 && age < 67, it.q);
    seen.add(it.a);
  }
  assert.equal(seen.size, 2);
});

test('Aufgabenverteilung und Wahlgrundsätze', () => {
  const rand = seeded(4);
  for (let k = 0; k < 100; k++) {
    const w = GEN.who(rand, k % 3, DATA);
    assert.equal(w.rows.length, [3, 4, 5][k % 3]);
    for (const r of w.rows) assert.ok(DATA.WHO.includes(r.a));
    const p = GEN.principle(rand, k % 3, DATA);
    assert.equal(new Set(p.opts).size, p.rows.length);
  }
});

test('Buchbeispiele Bürgerentscheid'
, () => {
  const m = Object.fromEntries(DATA.matters.map(x => [x.name, x.a]));
  assert.equal(m['Bau eines neuen Rathauses'], 0);
  assert.equal(m['Verkehrsberuhigung einer innerörtlichen Straße'], 0);
  assert.notEqual(m['Senkung der Grundsteuer'], 0);
  assert.notEqual(m['Gehaltsminderung des Bürgermeisters'], 0);
  assert.notEqual(m['Verlegung der durch den Ort führenden Bundesstraße ins Umland'], 0);
});

test('Reihenfolge-Aufgaben starten nie schon sortiert', () => {
  const rand = seeded(2);
  const it = { kind: 'order', a: ['a', 'b', 'c'] };
  for (let k = 0; k < 100; k++) assert.ok(!shuffleOpts(it, rand).shown.every((v, j) => v === j));
});

test('Inhalte: IDs eindeutig, Aufgaben gültig, alle Übungen baubar', () => {
  const ids = TOPICS.flatMap(t => t.exercises.map(e => e.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(TOPICS.map(t => t.id)).size, TOPICS.length);
  const rand = seeded(1);
  for (const t of TOPICS) {
    assert.ok(t.tldr.length && t.learn.length && t.merk.length && t.exercises.length, t.id);
    for (const ex of t.exercises) {
      for (const [id] of ex.pick || []) assert.ok(exerciseById(id), `${ex.id}: pick ${id}`);
      for (const [g] of ex.gens || []) assert.ok(GEN[g], `${ex.id}: Generator ${g}`);
      for (let run = 0; run < 20; run++) {
        const items = buildItems(ex, rand, exerciseById, DATA);
        assert.ok(items.length > 0, ex.id);
        for (const it of items) {
          if (it.kind === 'choice') {
            assert.ok(it.a >= 0 && it.a < it.opts.length, `${ex.id}: ${it.q}`);
            assert.equal(new Set(it.opts).size, it.opts.length, `${ex.id}: doppelte Antwort in ${it.q}`);
          }
          if (it.kind === 'selects') for (const r of it.rows) assert.ok(it.opts.includes(r.a), `${ex.id}: ${r.a}`);
          if (it.kind === 'order') assert.equal(it.shown.length, it.a.length);
        }
      }
    }
  }
});

test('Lernstand', () => {
  let S = migrate(null);
  assert.deepEqual(S, freshState());
  S = recordExercise(S, 'aufg-sort', 8, 10);
  S = recordExercise(S, 'aufg-sort', 6, 10);
  assert.equal(S.ex['aufg-sort'].best, 0.8);
  assert.equal(S.ex['aufg-sort'].runs, 2);
  assert.equal(topicProgress(S, TOPICS.find(t => t.id === 'aufg')).done, 1);
});

test('Multiple Choice: Länge der Antwort verrät die Lösung nicht', () => {
  const shared = [TASK_TYPES.join('|')];
  let n = 0, longest = 0, shortest = 0;
  for (const t of TOPICS) for (const e of t.exercises) for (const it of e.items || []) {
    if (it.kind !== 'choice' || it.fixed || shared.includes(it.opts.join('|'))) continue;
    n++;
    const L = it.opts.map(o => o.length), c = L[it.a], others = L.filter((_, i) => i !== it.a);
    assert.ok(c <= 1.2 * Math.max(...others) && c >= 0.8 * Math.min(...others), `${e.id}: ${it.q}`);
    if (c > Math.max(...others)) longest++;
    if (c < Math.min(...others)) shortest++;
  }
  assert.ok(longest / n <= 0.4, `richtige Antwort zu oft die längste (${longest}/${n})`);
  assert.ok(shortest / n <= 0.4, `richtige Antwort zu oft die kürzeste (${shortest}/${n})`);
});
