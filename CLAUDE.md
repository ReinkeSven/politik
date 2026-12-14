# Hinweise für Claude

- Lerninhalte und Generator-Daten (`DATA`) gehören in `app/js/content.js` (reine Daten).
- Aufgabengeneratoren und Prüflogik gehören in `app/js/model.js` (reine Funktionen, Zufall injizierbar) und werden in `tests/` getestet.
- Das Schaubild „Organe der Gemeinde“ ist in `app/js/figures.js`. Pfeilnummern müssen mit `DATA.relations` übereinstimmen (Test prüft das).
- `app/` wird unverändert ausgeliefert: kein Build-Schritt, keine Laufzeit-Abhängigkeiten.
- Vor jedem Commit `npm run check`.
- Bei Änderungen in `app/` die Version erhöhen, gleichlautend in `app/sw.js`, `app/js/app.js` und `package.json`.
- Keine Buchscans ins Repo (öffentlich, urheberrechtlich geschützt).
- Rechtsstand Niedersachsen (Rat, Verwaltungsausschuss, Hauptverwaltungsbeamter). Inhalte auf den Kompetenztest beschränken.
- UI-Texte auf Deutsch, Zielgruppe 8. Klasse Gymnasium. Bewusst schlicht halten.
