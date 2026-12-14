import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSelects, checkOrder, seeded, GEN, buildItems, shuffleOpts, recordExercise, migrate, freshState, topicProgress } from '../app/js/model.js';
import { TOPICS, DATA, exerciseById } from '../app/js/content.js';
import { figSvg, ARROW_NUMS, ORGAN_BOXES } from '../app/js/figures.js';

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

test('Buchbeispiele Bürgerentscheid', () => {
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
  assert.equal(topicProgress(S, TOPICS[0]).done, 1);
});
