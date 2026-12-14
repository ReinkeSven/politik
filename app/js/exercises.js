// Übungsansicht: zeigt die Aufgaben einer Übung nacheinander, prüft und erklärt.
import { buildItems, checkInput, checkSelects, checkOrder } from './model.js';
import { exerciseById, DATA } from './content.js';
import { figSvg } from './figures.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function figHtml(fig) {
  if (!fig) return '';
  if (fig.svg) return `<div class="fig">${figSvg(fig.svg, fig.nums || null)}</div>`;
  if (fig.code) return `<p class="code">${esc(fig.code)}</p>`;
  return '';
}

const stepsHtml = (steps, open) => (steps && steps.length
  ? `<details class="steps"${open ? ' open' : ''}><summary>Lösungsweg</summary><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></details>` : '');

/**
 * Startet eine Übung in el. onDone(score, total) wird am Ende aufgerufen.
 * Gibt eine Aufräumfunktion zurück.
 */
export function mountExercise(el, ex, onDone, rand = Math.random) {
  let items, i, score, answered, seq;

  function start() {
    items = buildItems(ex, rand, exerciseById, DATA);
    i = 0; score = 0;
    show();
  }

  function head() {
    return `<p class="step">Aufgabe ${i + 1} von ${items.length}</p><div class="bar"><span style="width:${(i / items.length) * 100}%"></span></div>`;
  }

  function show() {
    answered = false;
    const it = items[i];
    let body = '';
    if (it.kind === 'choice') {
      body = `<div class="opts">${it.opts.map((o, k) => `<button class="opt" data-o="${k}">${esc(o)}</button>`).join('')}</div>`;
    } else if (it.kind === 'input') {
      body = `<form class="answer" autocomplete="off"><input name="a" inputmode="decimal" placeholder="Zahl" aria-label="Antwort">
        ${it.unit ? `<span class="unit">${esc(it.unit)}</span>` : ''}<button class="btn primary">Prüfen</button></form>`;
    } else if (it.kind === 'selects') {
      const opts = `<option value="">– wählen –</option>${it.opts.map(o => `<option>${esc(o)}</option>`).join('')}`;
      const wide = it.rows.some(r => r.label.length > 12);
      body = `<form class="sels" autocomplete="off">${it.rows.map((r, k) => `<label class="selrow"><span class="rl${r.num ? ' num' : ''}${wide ? ' wide' : ''}">${esc(r.label)}</span>
        <select data-s="${k}" aria-label="${esc(r.label)}">${opts}</select></label>`).join('')}
        <div class="btns"><button class="btn primary">Prüfen</button></div></form>`;
    } else if (it.kind === 'order') {
      seq = [];
      body = `<p class="small">Tippe die Schritte in der richtigen Reihenfolge an. Nochmal tippen nimmt einen Schritt zurück.</p>
        <div class="ord">${it.shown.map(k => `<button class="ordbtn" data-k="${k}"><span class="n"></span><span>${esc(it.a[k])}</span></button>`).join('')}</div>
        <div class="btns"><button class="btn primary" data-act="check-order" disabled>Prüfen</button></div>`;
    }
    el.innerHTML = `<section class="card quiz">${head()}<div class="q">${it.q}</div>${it.hint ? `<p class="hint">${it.hint}</p>` : ''}${figHtml(it.fig)}${body}<div id="fb"></div></section>`;
    const inp = el.querySelector('input[name=a]');
    if (inp) inp.focus({ preventScroll: true });
  }

  function feedback(ok, extra = '') {
    const it = items[i];
    answered = true;
    if (ok) score++;
    const last = i === items.length - 1;
    el.querySelector('#fb').innerHTML = `<div class="why ${ok ? 'ok' : 'err'}"><b>${ok ? 'Richtig!' : 'Leider falsch.'}</b>
      ${!ok && it.show ? ` Richtig ist: <b>${esc(it.show)}</b>` : ''}${it.why ? `<p>${it.why}</p>` : ''}${extra}</div>
      ${stepsHtml(it.steps, !ok)}<div class="btns"><button class="btn primary" data-act="next">${last ? 'Auswertung' : 'Weiter'}</button></div>`;
    el.querySelector('[data-act=next]').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function result() {
    const pct = Math.round((score / items.length) * 100);
    onDone(score, items.length);
    const msg = pct === 100 ? 'Perfekt!' : pct >= 80 ? 'Sehr gut!' : pct >= 60 ? 'Gut, da geht noch was.' : 'Lies die Erklärung noch einmal und versuch es nochmal.';
    el.innerHTML = `<section class="card result"><p class="big">${score} von ${items.length} richtig (${pct} %)</p><p>${msg}</p>
      <div class="btns"><button class="btn primary" data-act="again">Nochmal mit neuen Aufgaben</button><button class="btn" data-act="back-topic">Zurück zum Thema</button></div></section>`;
  }

  function drawOrder() {
    el.querySelectorAll('.ordbtn').forEach(b => {
      const pos = seq.indexOf(Number(b.dataset.k));
      b.classList.toggle('set', pos >= 0);
      b.querySelector('.n').textContent = pos >= 0 ? pos + 1 : '';
    });
    el.querySelector('[data-act=check-order]').disabled = seq.length !== items[i].a.length;
  }

  function onClick(e) {
    const it = items[i];
    const opt = e.target.closest('[data-o]');
    if (opt && !answered && it.kind === 'choice') {
      const k = Number(opt.dataset.o);
      el.querySelectorAll('.opt').forEach((b, j) => {
        b.disabled = true;
        if (j === it.a) b.classList.add('right');
        else if (j === k) b.classList.add('wrong');
        else b.classList.add('faded');
      });
      feedback(k === it.a);
      return;
    }
    const ob = e.target.closest('[data-k]');
    if (ob && !answered && it.kind === 'order') {
      const k = Number(ob.dataset.k);
      seq = seq.includes(k) ? seq.filter(x => x !== k) : [...seq, k];
      drawOrder();
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'check-order' && !answered) {
      el.querySelectorAll('.ordbtn').forEach(b => {
        const k = Number(b.dataset.k);
        b.disabled = true;
        b.classList.add(seq.indexOf(k) === k ? 'right' : 'wrong');
      });
      act.remove();
      const ok = checkOrder(it, seq);
      feedback(ok, ok ? '' : `<p>Richtige Reihenfolge:</p><ol class="solution">${it.a.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`);
    } else if (act.dataset.act === 'next') {
      if (++i < items.length) { show(); el.scrollIntoView({ block: 'start' }); } else result();
    } else if (act.dataset.act === 'again') start();
  }

  function onSubmit(e) {
    e.preventDefault();
    if (answered) return;
    const it = items[i];
    if (it.kind === 'selects') {
      const sels = [...el.querySelectorAll('select[data-s]')];
      const empty = sels.find(s => !s.value);
      if (empty) { empty.focus(); return; }
      const res = checkSelects(it, sels.map(s => s.value));
      sels.forEach((s, k) => {
        s.disabled = true;
        s.classList.add(res[k] ? 'ok' : 'err');
        if (!res[k]) s.insertAdjacentHTML('afterend', `<span class="fix">✓ ${esc(it.rows[k].a)}</span>`);
      });
      el.querySelector('form.sels button').disabled = true;
      const n = res.filter(Boolean).length;
      feedback(n === res.length, n === res.length ? '' : `<p>${n} von ${res.length} richtig. Die richtige Lösung steht grün unter den falschen Feldern.</p>`);
      return;
    }
    const inp = el.querySelector('input[name=a]');
    if (!inp.value.trim()) return;
    inp.disabled = true;
    el.querySelector('form.answer button').disabled = true;
    feedback(checkInput(it, inp.value));
  }

  el.addEventListener('click', onClick);
  el.addEventListener('submit', onSubmit);
  start();
  return () => { el.removeEventListener('click', onClick); el.removeEventListener('submit', onSubmit); };
}
