# Rathaus

[![CI & Deploy](https://github.com/ReinkeSven/politik/actions/workflows/ci.yml/badge.svg)](https://github.com/ReinkeSven/politik/actions/workflows/ci.yml)

Lern-App Politik 8. Klasse zum Kompetenztest „Politik in der Gemeinde“, als installierbare Web-App fürs Handy.

**App:** https://reinkesven.github.io/politik/

## Fokus (für den Test ausdrücklich genannt)

Aufbau einer Gemeinde, Wahlen in der Gemeinde, Aufgaben einer Gemeinde, dazu ein Fokus-Test.

## Themen (nach Kompetenztest, Aufgaben 1–8)

1. Aufgaben der Gemeinde: Pflicht, freiwillig, Auftrag, Alltagsbeispiele (Aufgabe 1)
2. Das Geld der Gemeinde: Steuern, Gebühren, Zuweisungen (Aufgaben 2–4)
3. Wer entscheidet in der Gemeinde? Organe, Aufgabenverteilung, Schaubild (Aufgaben 5 und 8)
4. Die Kommunalwahl: Wahlrecht, Wahlgrundsätze, drei Stimmen, Sitzverteilung (Aufgabe 6)
5. Bürgerbegehren und Bürgerentscheid (Aufgabe 7)
6. Kompetenztest gemischt

Rechtsstand Niedersachsen (NKomVG, NKWG). Das Schaubild ist selbst gezeichnet (SVG).

## Daten

Der Fortschritt liegt nur im Browser (`localStorage`). Kein Server, kein Tracking.

## Entwicklung

```bash
npm install
npm run check   # ESLint und Unit-Tests
npm start       # http://localhost:8080
```

## Lizenz

[MIT](LICENSE)
