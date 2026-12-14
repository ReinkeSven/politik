// Lerninhalte: Themen, Erklärungen, Merksätze, Übungen. Reine Daten, kein DOM.
// Grundlage: Kompetenztest „Politik in der Gemeinde“ (Aufgaben 1–8) im Buch, Kommunalrecht Niedersachsen (NKomVG, NKWG).
// Buchtexte lagen nicht vor: Standardstoff Niedersachsen, im Zweifel mit Heft abgleichen.
//
// Topic:    { id, title, short, tldr: [..], learn: [Abschnitt], merk: [..], exercises: [..] }
// Abschnitt: { h, tag?, cls?, key?, list?, steps?, table?: { head, rows }, fig?: Name, warn?, ex?, note?, more?: [..] }
// Übung:    { id, title, items?: [Aufgabe], gens?: [[Generator, Anzahl, arg?]], pick?: [[Übungs-ID, Anzahl]], mix?, scaffold? }

const ch = (q, opts, a, why) => ({ kind: 'choice', q, opts, a, why });
const rf = (q, right, why) => ({ ...ch(q, ['richtig', 'falsch'], right ? 0 : 1, why), fixed: true });
const ord = (q, a, why) => ({ kind: 'order', q, a, why });

/* ---------- Daten für die Generatoren ---------- */

export const TASK_TYPES = ['Pflichtaufgabe', 'freiwillige Aufgabe', 'Auftragsangelegenheit'];
export const INCOME_TYPES = ['Steuer', 'Gebühr', 'zweckgebundene Zuweisung', 'allgemeine Zuweisung', 'Kredit'];
export const POWER = ['entscheidet verbindlich', 'empfiehlt / bereitet nur vor'];
export const BALLOT = ['gültig: kumuliert', 'gültig: panaschiert', 'gültig: kumuliert und panaschiert', 'gültig: nur eine Stimme vergeben', 'ungültig: zu viele Stimmen'];
export const WHO = ['Rat', 'Verwaltungsausschuss', 'Bürgermeister/in und Verwaltung', 'Fachausschuss', 'Ratsvorsitzende/r'];
export const ENTSCHEID = ['zulässig', 'unzulässig: Gemeinde ist nicht zuständig', 'unzulässig: Steuern, Gebühren oder Haushalt', 'unzulässig: Gehalt und Rechte von Personen', 'unzulässig: innere Organisation der Verwaltung'];

export const DATA = {
  TASK_TYPES, INCOME_TYPES, POWER, BALLOT, ENTSCHEID, WHO,

  tasks: [
    { name: 'Unterhaltung der Feuerwehr', a: 0 },
    { name: 'Sorge für die Abwasserbeseitigung', a: 0 },
    { name: 'Unterhaltung der Schule (Gebäude, Hausmeister)', a: 0 },
    { name: 'Bau und Unterhalt der Gemeindestraßen', a: 0 },
    { name: 'Versorgung mit Trinkwasser', a: 0 },
    { name: 'Bebauungsplan für ein Neubaugebiet aufstellen', a: 0 },
    { name: 'Bau eines Museums', a: 1 },
    { name: 'Gründung eines Jugendfreizeithauses', a: 1 },
    { name: 'Betrieb eines Hallenbads', a: 1 },
    { name: 'Städtepartnerschaft mit einer Stadt in Frankreich', a: 1 },
    { name: 'Zuschuss für den Sportverein', a: 1 },
    { name: 'Stadtbücherei', a: 1 },
    { name: 'Musikschule', a: 1 },
    { name: 'Stadttheater', a: 1 },
    { name: 'Organisation von Wahlen', a: 2 },
    { name: 'Ausstellen von Personalausweisen', a: 2 },
    { name: 'Registrierung von Geburten, Heiraten und Sterbefällen', a: 2 },
    { name: 'Anmelden nach einem Umzug (Meldeamt)', a: 2 },
    { name: 'Ausstellen von Reisepässen', a: 2 },
  ],

  incomes: [
    { name: 'Grundsteuer der Hausbesitzer', a: 0 },
    { name: 'Gewerbesteuer der Firmen im Ort', a: 0 },
    { name: 'Hundesteuer', a: 0 },
    { name: 'Gemeindeanteil an der Einkommensteuer', a: 0 },
    { name: 'Müllabfuhr: Betrag pro Mülltonne', a: 1 },
    { name: 'Abwasser: Betrag pro Kubikmeter', a: 1 },
    { name: 'Gebühr für einen neuen Personalausweis', a: 1 },
    { name: 'Geld vom Land nur für den Bau einer Turnhalle', a: 2 },
    { name: 'Zuschuss vom Bund nur für Radwege', a: 2 },
    { name: 'Schlüsselzuweisung vom Land, frei verwendbar', a: 3 },
    { name: 'Darlehen der Bank, das zurückgezahlt werden muss', a: 4 },
  ],

  organs: [
    { name: 'Rat', a: 0 },
    { name: 'Verwaltungsausschuss', a: 0 },
    { name: 'Bürgermeister/in (laufende Verwaltung)', a: 0 },
    { name: 'Ausschuss für Finanzen und Wirtschaft', a: 1 },
    { name: 'Innerer Ausschuss', a: 1 },
    { name: 'Schulausschuss', a: 1 },
    { name: 'Stadtkämmerer', a: 1 },
    { name: 'Bauamt der Gemeindeverwaltung', a: 1 },
  ],

  /* Pfeile in der Abbildung „organe“; kurz = Text im Auswahlfeld */
  relations: {
    1: { kurz: 'wählen Rat und Bürgermeister/in', lang: 'Die Bürgerinnen und Bürger wählen den Rat (alle 5 Jahre) und direkt die Bürgermeisterin oder den Bürgermeister.' },
    2: { kurz: 'ist stimmberechtigtes Mitglied im Rat', lang: 'Die Bürgermeisterin oder der Bürgermeister gehört dem Rat kraft Amtes an und hat dort eine Stimme.' },
    3: { kurz: 'bestimmt Mitglieder des VA aus seiner Mitte', lang: 'Der Rat bestimmt aus seiner Mitte die Mitglieder des Verwaltungsausschusses (die Beigeordneten).' },
    4: { kurz: 'hat den Vorsitz im VA', lang: 'Die Bürgermeisterin oder der Bürgermeister ist Mitglied und Vorsitzende/r des Verwaltungsausschusses.' },
    5: { kurz: 'wählt die Ratsvorsitzende / den Ratsvorsitzenden', lang: 'Der Rat wählt aus seiner Mitte die oder den Ratsvorsitzenden. Sie oder er leitet die Ratssitzungen.' },
    6: { kurz: 'bildet die Fachausschüsse', lang: 'Der Rat bildet Ratsausschüsse (Fachausschüsse). Sie beraten und bereiten Beschlüsse vor.' },
    7: { kurz: 'bereitet Beschlüsse vor', lang: 'Die Gemeindeverwaltung bereitet die Beschlüsse des Verwaltungsausschusses (und des Rates) vor, z. B. mit Beschlussvorlagen.' },
    8: { kurz: 'leitet die Verwaltung', lang: 'Die Bürgermeisterin oder der Bürgermeister leitet die Gemeindeverwaltung und ist Vorgesetzte/r aller Beschäftigten.' },
  },

  /* Themen für einen Bürgerentscheid; a = Index in ENTSCHEID */
  matters: [
    { name: 'Verlegung der durch den Ort führenden Bundesstraße ins Umland', a: 1, why: 'Für Bundesstraßen ist der Bund zuständig, nicht die Gemeinde. Darüber kann die Gemeinde nicht abstimmen lassen.' },
    { name: 'Bau eines neuen Rathauses', a: 0, why: 'Das ist eine eigene Angelegenheit der Gemeinde, über die sonst der Rat entscheidet.' },
    { name: 'Gehaltsminderung des Bürgermeisters', a: 3, why: 'Das Gehalt ist gesetzlich geregelt. Über die Rechte und Bezahlung von Bürgermeister, Ratsmitgliedern und Beschäftigten gibt es keinen Bürgerentscheid.' },
    { name: 'Verkehrsberuhigung einer innerörtlichen Straße', a: 0, why: 'Eine Gemeindestraße ist Sache der Gemeinde. Darüber dürfen die Bürger entscheiden.' },
    { name: 'Senkung der Grundsteuer', a: 2, why: 'Über kommunale Abgaben (Steuern, Gebühren, Beiträge) und den Haushalt gibt es keinen Bürgerentscheid.' },
    { name: 'Bau eines neuen Hallenbads', a: 0, why: 'Ein Hallenbad ist eine freiwillige Aufgabe der Gemeinde. Darüber dürfen die Bürger entscheiden.' },
    { name: 'Erhalt des alten Freibads statt Abriss', a: 0, why: 'Eigene Einrichtung der Gemeinde: zulässig.' },
    { name: 'Bau einer neuen Autobahnausfahrt', a: 1, why: 'Autobahnen sind Sache des Bundes.' },
    { name: 'Senkung der Müllgebühren', a: 2, why: 'Gebühren gehören zu den kommunalen Abgaben: kein Bürgerentscheid.' },
    { name: 'Erhöhung der Gewerbesteuer', a: 2, why: 'Steuern gehören zu den kommunalen Abgaben: kein Bürgerentscheid.' },
    { name: 'Mehr Lehrerstellen an der Gesamtschule', a: 1, why: 'Lehrkräfte stellt das Land ein, nicht die Gemeinde.' },
    { name: 'Höhere Aufwandsentschädigung für Ratsmitglieder', a: 3, why: 'Rechte und Bezahlung von Ratsmitgliedern sind ausgeschlossen.' },
    { name: 'Zusammenlegung von zwei Ämtern im Rathaus', a: 4, why: 'Wie die Verwaltung intern aufgebaut ist (innere Organisation), entscheiden Bürgermeister und Verwaltung, nicht die Bürger.' },
    { name: 'Neue Öffnungszeiten des Bürgerbüros', a: 4, why: 'Das ist innere Organisation der Verwaltung: kein Bürgerentscheid.' },
    { name: 'Bau eines Jugendzentrums', a: 0, why: 'Freiwillige Aufgabe der Gemeinde: zulässig.' },
    { name: 'Benennung eines Platzes nach einer bekannten Person', a: 0, why: 'Straßen- und Platznamen vergibt die Gemeinde selbst: zulässig.' },
  ],

  /* Aufgabenverteilung zwischen den Organen; a = Index in WHO */
  jobs: [
    { name: 'Haushalt für das nächste Jahr beschließen', a: 0 },
    { name: 'Höhe der Grundsteuer festlegen', a: 0 },
    { name: 'Gebührensatzung für die Müllabfuhr beschließen', a: 0 },
    { name: 'Bebauungsplan für ein Neubaugebiet beschließen', a: 0 },
    { name: 'Beschlüsse des Rates vorbereiten', a: 1 },
    { name: 'Auftrag für die Sanierung der Turnhalle vergeben', a: 1 },
    { name: 'Beschlüsse des Rates ausführen', a: 2 },
    { name: 'Personalausweise ausstellen', a: 2 },
    { name: 'Haushaltsentwurf aufstellen', a: 2 },
    { name: 'Druckerpapier fürs Rathaus kaufen (laufende Verwaltung)', a: 2 },
    { name: 'Gemeinde bei einem Besuch aus der Partnerstadt vertreten', a: 2 },
    { name: 'Neue Schulmensa genau beraten und dem Rat etwas empfehlen', a: 3 },
    { name: 'Ratssitzung leiten und Wortmeldungen aufrufen', a: 4 },
  ],

  /* Wahlgrundsätze (Grundgesetz Art. 28, gelten auch für die Kommunalwahl) */
  principles: [
    { name: 'allgemein', fn: 'Alle Wahlberechtigten dürfen wählen, egal ob arm oder reich, Mann oder Frau.' },
    { name: 'unmittelbar', fn: 'Die Wähler wählen die Personen direkt, ohne Wahlmänner dazwischen.' },
    { name: 'frei', fn: 'Niemand darf zu einer bestimmten Wahl gedrängt oder gezwungen werden.' },
    { name: 'gleich', fn: 'Jede Stimme zählt gleich viel.' },
    { name: 'geheim', fn: 'Niemand darf erfahren, wie jemand gewählt hat (Wahlkabine).' },
  ],

  nations: [['deutsch', true], ['französisch', true], ['polnisch', true], ['italienisch', true], ['türkisch', false], ['amerikanisch', false], ['ukrainisch', false]],
  ages: [15, 16, 17, 18, 20, 22, 25, 40, 58, 70],
  names: ['Lena', 'Jonas', 'Aylin', 'Marek', 'Chiara', 'Tom', 'Sofia', 'Paul'],

  parties: ['Partei A', 'Partei B', 'Partei C', 'Wählergruppe D'],
  people: ['Meyer', 'Öztürk', 'Schulz', 'Nowak', 'Becker', 'Hansen', 'Wagner', 'Krüger'],
};

/* ---------- Themen ---------- */

export const TOPICS = [
  /* ---------- Fokus: explizit für den Test genannt ---------- */
  {
    id: 'f-aufbau',
    focus: true,
    title: 'Aufbau einer Gemeinde',
    short: 'Rat, Verwaltungsausschuss, Bürgermeister/in, Verwaltung',
    tldr: [
      '<b>Rat:</b> von den Bürgern gewählt, beschließt alles Wichtige.',
      '<b>Verwaltungsausschuss:</b> Bürgermeister/in (Vorsitz) und Beigeordnete aus dem Rat. Bereitet vor und entscheidet den Rest.',
      '<b>Bürgermeister/in:</b> direkt gewählt, leitet die Verwaltung, setzt Beschlüsse um.',
      '<b>Fachausschüsse</b> und <b>Verwaltung</b> bereiten nur vor.',
    ],
    learn: [
      { h: 'Das Schaubild', fig: 'organe', note: 'A–E = Fraktionen im Rat.' },
      { h: 'Die Pfeile 1 bis 8', table: { head: ['Nr.', 'Bedeutung'], rows: [1, 2, 3, 4, 5, 6, 7, 8].map(n => [`<b>${n}</b>`, DATA.relations[n].lang]) } },
      { h: 'Wer ist wer?', table: { head: ['Organ', 'Wie ins Amt?', 'Was tut es?'], rows: [
        ['<b>Rat</b>', 'von den Bürgern gewählt, 5 Jahre', 'beschließt Haushalt, Steuern, Gebühren, Satzungen, Bebauungspläne'],
        ['<b>Verwaltungs&shy;ausschuss</b>', 'Bürgermeister/in + vom Rat bestimmte Ratsmitglieder', 'bereitet Ratsbeschlüsse vor, entscheidet, wofür weder Rat noch Bürgermeister zuständig sind'],
        ['<b>Bürger&shy;meister/in</b>', 'direkt gewählt, 8 Jahre', 'leitet die Verwaltung, führt Beschlüsse aus, laufende Geschäfte, vertritt die Gemeinde'],
        ['<b>Fach&shy;ausschüsse</b>', 'vom Rat gebildet', 'beraten und empfehlen'],
        ['<b>Ratsvor&shy;sitzende/r</b>', 'vom Rat gewählt', 'leitet die Ratssitzungen'],
      ] } },
      { h: 'Der Weg eines Beschlusses', steps: ['Verwaltung schreibt eine Vorlage', 'Fachausschuss berät und empfiehlt', 'Verwaltungsausschuss bereitet vor', '<b>Rat beschließt</b>', 'Bürgermeister/in und Verwaltung setzen um'] },
    ],
    merk: [
      'Der Rat entscheidet, die Ausschüsse bereiten vor, die Bürgermeisterin oder der Bürgermeister setzt mit der Verwaltung um.',
      'Verbindlich entscheiden dürfen nur Rat, Verwaltungsausschuss und Bürgermeister/in.',
    ],
    exercises: [
      { id: 'f-aufbau-a', title: 'Fokus-Übung Aufbau (12 Aufgaben)', scaffold: true,
        gens: [['relation', 3], ['who', 3], ['power', 2]], pick: [['organe-wer', 1], ['organe-wissen', 3]] },
    ],
  },
  {
    id: 'f-wahl',
    focus: true,
    title: 'Wahlen in der Gemeinde',
    short: 'Wer, wen, wie: drei Stimmen, kumulieren, panaschieren',
    tldr: [
      'Gewählt werden der <b>Rat</b> (alle 5 Jahre, <b>3 Stimmen</b>) und direkt die <b>Bürgermeisterin</b> oder der <b>Bürgermeister</b> (1 Stimme, 8 Jahre).',
      'Wählen ab <b>16</b>, Deutsche und EU-Bürger. In den Rat gewählt werden ab <b>18</b>.',
      '<b>Kumulieren</b> = häufeln, <b>panaschieren</b> = auf Parteien verteilen. Weniger als 3 Stimmen: gültig.',
    ],
    learn: [
      { h: 'Was wird gewählt?', table: { head: ['', 'Rat', 'Bürgermeister/in'], rows: [
        ['Stimmen', '3', '1'],
        ['Dauer', '5 Jahre', '8 Jahre'],
        ['Wahlart', 'Verhältniswahl, keine 5-%-Hürde', 'mehr als die Hälfte nötig, sonst Stichwahl'],
      ] } },
      { h: 'Wer darf?', table: { head: ['', 'Alter', 'Wer?'], rows: [
        ['<b>wählen</b>', 'ab 16', 'Deutsche und EU-Bürger, die in der Gemeinde wohnen'],
        ['<b>in den Rat</b>', 'ab 18', 'Deutsche und EU-Bürger, seit 6 Monaten in der Gemeinde'],
        ['<b>Bürgermeister/in</b>', '23 bis 66', 'Deutsche und EU-Bürger'],
      ] } },
      { h: 'Drei Stimmen richtig vergeben', list: ['<b>Kumulieren:</b> 2 oder 3 Stimmen für dieselbe Person oder Liste.', '<b>Panaschieren:</b> Stimmen auf verschiedene Parteien verteilen.', 'Beides zusammen geht.', '1 oder 2 Stimmen: <b>gültig</b>. 4 oder mehr: <b>ungültig</b>.'] },
      { h: 'Wahlgrundsätze', key: 'allgemein, unmittelbar, frei, gleich, geheim (a-u-f-g-g)' },
    ],
    merk: [
      'Ratswahl: drei Stimmen, kumulieren und panaschieren erlaubt, weniger als drei Stimmen sind gültig.',
      'Wählen ab 16 (Deutsche und EU-Bürger), in den Rat gewählt werden ab 18.',
    ],
    exercises: [
      { id: 'f-wahl-a', title: 'Fokus-Übung Wahlen (12 Aufgaben)', mix: true,
        gens: [['ballot', 3], ['voter', 3], ['principle', 1]], pick: [['wahl-wissen', 5]] },
    ],
  },
  {
    id: 'f-aufg',
    focus: true,
    title: 'Aufgaben einer Gemeinde',
    short: 'Pflicht, freiwillig, Auftrag',
    tldr: [
      '<b>Pflicht:</b> muss, Gemeinde entscheidet wie (Feuerwehr, Abwasser, Schulgebäude).',
      '<b>Freiwillig:</b> kann (Museum, Hallenbad, Jugendzentrum).',
      '<b>Auftrag:</b> muss, Bund oder Land schreiben vor wie (Wahlen, Ausweise, Standesamt).',
    ],
    learn: [
      { h: 'Zwei Fragen genügen', table: { head: ['', 'Ob?', 'Wie?'], rows: [
        ['<b>Pflichtaufgabe</b>', 'muss', 'Gemeinde entscheidet'],
        ['<b>freiwillige Aufgabe</b>', 'kann', 'Gemeinde entscheidet'],
        ['<b>Auftrags&shy;angelegenheit</b>', 'muss', 'Staat schreibt vor'],
      ] } },
      { h: 'Beispiele zum Auswendiglernen', table: { head: ['Pflicht', 'freiwillig', 'Auftrag'], rows: [
        ['Feuerwehr', 'Museum', 'Wahlen organisieren'],
        ['Abwasser', 'Jugendfreizeithaus', 'Personalausweise'],
        ['Schulgebäude', 'Hallenbad', 'Standesamt (Geburt, Heirat, Tod)'],
        ['Gemeindestraßen', 'Bücherei', 'Meldeamt (Umzug)'],
      ] }, warn: 'Den Ausweis gibt es im Rathaus, trotzdem ist er ein <b>Auftrag</b> vom Bund, keine eigene Aufgabe.' },
    ],
    merk: ['Pflichtaufgaben muss die Gemeinde erfüllen, freiwillige kann sie übernehmen, Auftragsangelegenheiten erledigt sie für Bund oder Land nach deren Weisung.'],
    exercises: [
      { id: 'f-aufg-a', title: 'Fokus-Übung Aufgaben (10 Aufgaben)', scaffold: true,
        gens: [['taskType', 3]], pick: [['aufg-alltag', 4], ['aufg-wissen', 3]] },
    ],
  },
  {
    id: 'f-test',
    focus: true,
    title: 'Fokus-Test',
    short: 'Aufbau, Wahlen und Aufgaben gemischt',
    tldr: ['Nur die drei Fokusthemen, jedes Mal neu gemischt.', 'Ziel: zweimal hintereinander mindestens 80 %.'],
    learn: [{ h: 'So übst du', steps: ['Fokus-Test machen.', 'Bei Fehlern die Erklärung lesen.', 'Das passende Fokusthema nochmal üben.', 'Test wiederholen, bis er sitzt.'] }],
    merk: ['Aufbau, Wahlen, Aufgaben: diese drei Themen müssen sitzen.'],
    exercises: [
      { id: 'f-test-a', title: 'Fokus-Test (15 Aufgaben)', mix: true,
        gens: [['relation', 1], ['who', 1], ['power', 1], ['ballot', 2], ['voter', 2], ['taskType', 2]],
        pick: [['organe-wissen', 2], ['wahl-wissen', 2], ['aufg-alltag', 2]] },
    ],
  },

  /* ---------- Alle Themen ---------- */
  {
    id: 'aufg',
    title: 'Aufgaben der Gemeinde',
    short: 'Pflicht, freiwillig, im Auftrag',
    tldr: [
      '<b>Pflichtaufgabe:</b> Die Gemeinde <b>muss</b>, entscheidet aber selbst, <b>wie</b>.',
      '<b>Freiwillige Aufgabe:</b> Die Gemeinde <b>kann</b>, wenn sie Geld hat.',
      '<b>Auftragsangelegenheit:</b> Bund oder Land <b>beauftragen</b> die Gemeinde und schreiben genau vor, wie.',
    ],
    learn: [
      { h: 'Selbstverwaltung', key: 'Die Gemeinde regelt die Angelegenheiten vor Ort selbst und in eigener Verantwortung (Grundgesetz Art. 28).',
        list: ['Die Bürger wählen dafür einen <b>Rat</b> und eine <b>Bürgermeisterin</b> oder einen <b>Bürgermeister</b>.', 'Aber: Die Gemeinde muss sich an die Gesetze von Bund und Land halten.'] },
      { h: 'Drei Arten von Aufgaben',
        table: { head: ['Art', 'Ob?', 'Wie?', 'Beispiele'], rows: [
          ['<b>Pflicht&shy;aufgabe</b>', 'muss', 'Gemeinde entscheidet', 'Feuerwehr, Abwasser, Schulgebäude, Gemeindestraßen, Trinkwasser'],
          ['<b>freiwillige Aufgabe</b>', 'kann', 'Gemeinde entscheidet', 'Museum, Jugendfreizeithaus, Hallenbad, Bücherei, Sportverein'],
          ['<b>Auftrags&shy;angelegenheit</b>', 'muss', 'Staat schreibt vor', 'Wahlen, Personalausweise, Standesamt (Geburten, Heiraten, Sterbefälle), Meldeamt'],
        ] },
        note: 'Merk dir die zwei Fragen: <b>Ob</b> muss die Gemeinde das tun? <b>Wie</b> darf sie es selbst gestalten?' },
      { h: 'Aufgaben im Alltag erkennen', key: 'Fast alles, was du vor deiner Haustür siehst, ist eine Aufgabe der Gemeinde.',
        list: [
          'Morgens: Wasser aus dem Hahn, Toilettenspülung (Trinkwasser, Abwasser: <b>Pflicht</b>).',
          'Schulweg über die Gemeindestraße, dann ins Schulgebäude (<b>Pflicht</b>).',
          'Nachmittags: Jugendzentrum, Hallenbad, Bücherei, Musikschule (<b>freiwillig</b>).',
          'Abends mit den Eltern im Bürgerbüro: Reisepass für den Urlaub abholen (<b>Auftrag</b>).',
        ] },
      { h: 'Typische Stolperfallen', list: [
        '<b>Schule:</b> Die Gemeinde unterhält das <b>Gebäude</b> (Pflicht). Die <b>Lehrer</b> bezahlt das Land.',
        '<b>Personalausweis:</b> Den bekommst du im Rathaus. Trotzdem ist es keine eigene Aufgabe der Gemeinde, sondern ein <b>Auftrag</b> vom Bund. Der Ausweis sieht überall gleich aus.',
        '<b>Freiwillige Aufgaben</b> werden als Erstes gestrichen, wenn die Gemeinde sparen muss.',
      ] },
    ],
    merk: [
      'Pflichtaufgaben muss die Gemeinde erfüllen, die Art und Weise bestimmt sie selbst.',
      'Freiwillige Aufgaben kann die Gemeinde übernehmen, wenn das Geld reicht.',
      'Auftragsangelegenheiten erledigt die Gemeinde für Bund oder Land nach deren Weisung.',
    ],
    exercises: [
      { id: 'aufg-sort', title: 'Aufgaben sortieren', scaffold: true, gens: [['taskType', 4]] },
      { id: 'aufg-alltag', title: 'Aufgaben im Alltag klären', mix: true, items: [
        ch('Familie Yilmaz zieht nach Göttingen und muss sich im Bürgerbüro anmelden. Welche Aufgabenart ist das?', TASK_TYPES, 2, 'Das Meldewesen regelt der Staat einheitlich: Auftragsangelegenheit.'),
        ch('Im Gewerbegebiet brennt eine Lagerhalle. Wer löscht, ist Aufgabe der Gemeinde. Welche Art?', TASK_TYPES, 0, 'Brandschutz und Feuerwehr: Pflichtaufgabe.'),
        ch('Der Rat überlegt, einen Skaterpark zu bauen. Welche Aufgabenart?', TASK_TYPES, 1, 'Niemand zwingt die Gemeinde dazu: freiwillig.'),
        ch('Im Schulgebäude ist die Heizung kaputt. Welche Aufgabenart ist die Reparatur?', TASK_TYPES, 0, 'Die Gemeinde ist Schulträger und muss die Gebäude unterhalten.'),
        ch('Ein Baby wird geboren. Die Eltern melden es beim Standesamt. Welche Aufgabenart?', TASK_TYPES, 2, 'Standesamt: Auftragsangelegenheit.'),
        ch('Ein Neubaugebiet soll entstehen. Die Gemeinde muss festlegen, wo Häuser und Straßen hinkommen. Welche Aufgabenart?', TASK_TYPES, 0, 'Wenn gebaut werden soll, muss die Gemeinde einen Bebauungsplan aufstellen. Wie er aussieht, entscheidet sie selbst.'),
        ch('Die Stadt will die Partnerschaft mit einer Stadt in Polen pflegen. Welche Aufgabenart?', TASK_TYPES, 1, 'Städtepartnerschaften sind freiwillig.'),
        ch('Bei der Bundestagswahl richtet die Gemeinde die Wahllokale ein. Welche Aufgabenart?', TASK_TYPES, 2, 'Wahlen organisiert die Gemeinde im Auftrag von Bund und Land.'),
      ] },
      { id: 'aufg-wissen', title: 'Wissen: Aufgabenarten', mix: true, items: [
        ch('Was bedeutet „Selbstverwaltung“ der Gemeinde?', ['Sie regelt die Angelegenheiten vor Ort in eigener Verantwortung.', 'Sie darf eigene Gesetze machen, auch gegen das Grundgesetz.', 'Jeder Bürger verwaltet seine Angelegenheiten selbst und allein.'], 0, 'Grundgesetz Art. 28: Angelegenheiten der örtlichen Gemeinschaft in eigener Verantwortung, im Rahmen der Gesetze.'),
        ch('Bei welcher Aufgabenart schreibt der Staat genau vor, <b>wie</b> die Gemeinde sie erledigt?', TASK_TYPES, 2, 'Auftragsangelegenheit: Bund oder Land geben Weisungen.'),
        ch('Bei welcher Aufgabenart darf die Gemeinde entscheiden, <b>ob</b> sie sie überhaupt macht?', TASK_TYPES, 1, 'Nur freiwillige Aufgaben sind wirklich freiwillig.'),
        ch('Eine Gemeinde muss sparen. Was streicht sie am ehesten?', ['den Zuschuss für das Jugendfreizeithaus', 'den Unterhalt der Freiwilligen Feuerwehr', 'die Abwasserbeseitigung im ganzen Ort'], 0, 'Freiwillige Aufgaben fallen zuerst weg. Pflichtaufgaben muss sie weiter erfüllen.'),
        rf('Weil man den Personalausweis im Rathaus bekommt, ist er eine freiwillige Aufgabe der Gemeinde.', false, 'Er ist eine Auftragsangelegenheit: Der Bund beauftragt die Gemeinde.'),
        rf('Bei einer Pflichtaufgabe darf die Gemeinde selbst entscheiden, wie sie sie erfüllt.', true, 'Ob = muss, wie = Gemeinde entscheidet.'),
        rf('Die Gemeinde bezahlt die Lehrkräfte an den Schulen.', false, 'Die Gemeinde kümmert sich um das Schulgebäude. Lehrkräfte bezahlt das Land.'),
      ] },
    ],
  },

  {
    id: 'geld',
    title: 'Das Geld der Gemeinde',
    short: 'Steuern, Gebühren, Zuweisungen',
    tldr: [
      '<b>Steuer:</b> Geld ohne direkte Gegenleistung (z. B. Grundsteuer, Gewerbesteuer).',
      '<b>Gebühr:</b> Geld für eine bestimmte Leistung (z. B. Müllabfuhr). Darf nur die Kosten decken.',
      '<b>Zweckgebundene Zuweisung:</b> Geld von Land oder Bund, der Geldgeber bestimmt den Zweck.',
    ],
    learn: [
      { h: 'Woher kommt das Geld?', table: { head: ['Einnahme', 'Was ist das?', 'Beispiel'], rows: [
        ['<b>Steuern</b>', 'Pflichtzahlung ohne direkte Gegenleistung', 'Grundsteuer, Gewerbesteuer, Hundesteuer, Anteil an der Einkommensteuer'],
        ['<b>Gebühren</b>', 'Bezahlung für eine bestimmte Leistung der Gemeinde', 'Müllabfuhr, Abwasser, Personalausweis'],
        ['<b>zweckgebundene Zuweisungen</b>', 'Geld von Land oder Bund nur für einen bestimmten Zweck', 'Zuschuss nur für eine neue Turnhalle'],
        ['<b>allgemeine Zuweisungen</b>', 'Geld vom Land, frei verwendbar (Schlüsselzuweisungen)', 'Ausgleich für ärmere Gemeinden'],
        ['<b>Kredite</b>', 'geliehenes Geld, muss mit Zinsen zurückgezahlt werden', 'Darlehen für den Bau einer Brücke'],
      ] } },
      { h: 'Grundsteuer und Gewerbesteuer', list: [
        '<b>Grundsteuer:</b> zahlen die Eigentümer von <b>Grundstücken und Gebäuden</b>. Mieter zahlen sie meist indirekt über die Nebenkosten mit. Sie bringt jedes Jahr ziemlich gleich viel Geld.',
        '<b>Gewerbesteuer:</b> zahlen <b>Gewerbebetriebe</b> (Firmen, Geschäfte) auf ihren <b>Gewinn</b>. Läuft die Wirtschaft schlecht, sinkt sie stark.',
        'Bei beiden legt der <b>Rat</b> fest, wie hoch sie in der Gemeinde ist (den sogenannten <b>Hebesatz</b>).',
      ], note: 'Darum freuen sich Gemeinden über neue Firmen: Sie bringen Gewerbesteuer und Arbeitsplätze.' },
      { h: 'Gebühren: Darf die Gemeinde einfach erhöhen?', key: 'Nein. Gebühren dürfen nur die Kosten der Leistung decken. Die Gemeinde darf daran nichts verdienen.',
        list: ['Das nennt man <b>Kostendeckungsprinzip</b>.', 'Die Gebühren stehen in einer <b>Gebührensatzung</b>, die der <b>Rat</b> beschließen muss.', 'Steigen die Kosten (z. B. für die Müllentsorgung), darf die Gemeinde die Gebühr erhöhen. Aber nur so weit, wie die Kosten steigen.'],
        ex: 'Die Müllabfuhr kostet die Gemeinde 2 Mio. € im Jahr. Dann dürfen alle Müllgebühren zusammen höchstens etwa 2 Mio. € bringen, nicht 3 Mio. €.' },
      { h: 'Zweckgebunden oder frei?', key: 'Bei zweckgebundenen Zuweisungen bestimmt der Geldgeber (Land oder Bund), wofür die Gemeinde das Geld ausgibt.',
        list: ['Zweckgebunden: Geld <b>nur</b> für die Turnhalle. Für etwas anderes darf es nicht ausgegeben werden.', 'Schlüsselzuweisungen: Die Gemeinde entscheidet selbst, wofür.'] },
      { h: 'Der Haushalt', list: ['Im <b>Haushaltsplan</b> stehen alle Einnahmen und Ausgaben für ein Jahr.', 'Den Entwurf macht die Verwaltung (der <b>Kämmerer</b> ist für die Finanzen zuständig).', 'Beschließen muss ihn der <b>Rat</b> (Haushaltssatzung).'] },
    ],
    merk: [
      'Steuern sind Zahlungen ohne direkte Gegenleistung, Gebühren sind Entgelte für eine bestimmte Leistung.',
      'Grundsteuer zahlen Eigentümer von Grundstücken und Gebäuden, Gewerbesteuer zahlen Gewerbebetriebe auf ihren Gewinn.',
      'Gebühren dürfen nur die Kosten decken (Kostendeckungsprinzip), über die Gebührensatzung entscheidet der Rat.',
      'Bei zweckgebundenen Zuweisungen bestimmt der Geldgeber, wofür das Geld ausgegeben wird.',
    ],
    exercises: [
      { id: 'geld-sort', title: 'Einnahmen zuordnen', scaffold: true, gens: [['income', 4]] },
      { id: 'geld-wissen', title: 'Wissen: Steuern und Gebühren', mix: true, items: [
        ch('Wer zahlt die Grundsteuer?', ['Eigentümer von Grundstücken und Gebäuden', 'nur Firmen mit Gewinn, keine Privatleute', 'alle Einwohner ab 18 Jahren pro Kopf'], 0, 'Mieter zahlen sie meist indirekt über die Nebenkosten.'),
        ch('Wer zahlt die Gewerbesteuer?', ['Gewerbebetriebe auf ihren Gewinn', 'Hausbesitzer auf ihr Grundstück', 'Arbeitnehmer auf ihren Monatslohn'], 0, 'Sie hängt vom Gewinn ab und schwankt deshalb stark.'),
        ch('Welche Gemeindesteuer schwankt am stärksten, wenn die Wirtschaft schlecht läuft?', ['Gewerbesteuer', 'Grundsteuer', 'Hundesteuer'], 0, 'Weniger Gewinn bedeutet weniger Gewerbesteuer.'),
        ch('Kann die Gemeinde die Müllgebühren nach eigenem Gutdünken beliebig erhöhen?', ['Nein, Gebühren dürfen nur die Kosten decken, der Rat muss zustimmen.', 'Ja, die Bürgermeisterin legt die Gebühren allein und frei fest.', 'Ja, solange sich nicht genug Bürger beim Rathaus beschweren.'], 0, 'Kostendeckungsprinzip: Die Gemeinde darf an Gebühren nichts verdienen.'),
        ch('Bei welcher Einnahmeart bestimmt der Geldgeber, wofür die Gemeinde das Geld ausgibt?', ['zweckgebundene Zuweisungen', 'Gewerbesteuer der Firmen', 'allgemeine Schlüsselzuweisungen'], 0, 'Zweckgebunden = an einen bestimmten Zweck gebunden.'),
        ch('Was ist der Unterschied zwischen Steuer und Gebühr?', ['Für eine Gebühr gibt es eine bestimmte Leistung, für eine Steuer nicht.', 'Steuern zahlt man freiwillig, Gebühren muss man immer bezahlen.', 'Steuern bekommt nur der Bund, Gebühren bekommt immer das Land.'], 0, 'Gebühr = Gegenleistung (Müllabfuhr). Steuer = ohne direkte Gegenleistung.'),
        ch('Wer beschließt den Haushalt der Gemeinde?', ['der Rat der Gemeinde', 'der Stadtkämmerer', 'der Landtag in Hannover'], 0, 'Der Kämmerer bereitet ihn vor, beschließen muss der Rat.'),
        rf('Ein Kredit ist eine Einnahme, die die Gemeinde nicht zurückzahlen muss.', false, 'Kredite müssen mit Zinsen zurückgezahlt werden.'),
        rf('Mieter zahlen die Grundsteuer meist indirekt über die Nebenkosten.', true, 'Der Vermieter darf sie auf die Mieter umlegen.'),
      ] },
    ],
  },

  {
    id: 'organe',
    title: 'Wer entscheidet in der Gemeinde?',
    short: 'Rat, Verwaltungsausschuss, Bürgermeister/in',
    tldr: [
      '<b>Rat:</b> wichtigstes Organ, von den Bürgern gewählt, entscheidet über alles Wichtige.',
      '<b>Verwaltungsausschuss:</b> bereitet Ratsbeschlüsse vor und entscheidet selbst, was weder Rat noch Bürgermeister entscheiden.',
      '<b>Bürgermeister/in:</b> direkt gewählt, leitet die Verwaltung, führt Beschlüsse aus.',
      '<b>Fachausschüsse</b> und <b>Verwaltung</b> bereiten nur vor und geben Empfehlungen.',
    ],
    learn: [
      { h: 'Das Schaubild aus dem Buch', fig: 'organe', note: 'Die Buchstaben A–E im Kreis stehen für die Fraktionen (Parteien und Wählergruppen) im Rat. Die Größe zeigt, wie viele Sitze sie haben.' },
      { h: 'Die Pfeile 1 bis 8', table: { head: ['Nr.', 'Bedeutung'], rows: [1, 2, 3, 4, 5, 6, 7, 8].map(n => [`<b>${n}</b>`, DATA.relations[n].lang]) } },
      { h: 'Rat', key: 'Der Rat ist das wichtigste Organ der Gemeinde, eine Art Parlament vor Ort.',
        list: ['Wird von den Bürgern für <b>5 Jahre</b> gewählt.', 'Beschließt alles Wichtige: Haushalt, Satzungen (z. B. Gebühren), Höhe der Gemeindesteuern, Bebauungspläne, große Bauprojekte.', 'Die Ratsmitglieder machen das <b>ehrenamtlich</b> neben ihrem Beruf.', 'Mitglieder derselben Partei bilden eine <b>Fraktion</b>.'] },
      { h: 'Ausschüsse', list: [
        '<b>Fachausschüsse</b> (z. B. Ausschuss für Finanzen und Wirtschaft, Schulausschuss): Ratsmitglieder beraten ein Thema genauer und geben dem Rat eine <b>Empfehlung</b>. Sie entscheiden nicht selbst.',
        '<b>Verwaltungsausschuss</b> (VA): Bürgermeister/in (Vorsitz) und vom Rat bestimmte Ratsmitglieder (Beigeordnete). Er <b>bereitet</b> die Ratsbeschlüsse <b>vor</b> und <b>entscheidet</b> verbindlich alles, wofür weder Rat noch Bürgermeister zuständig sind.',
      ], warn: 'Nur der Verwaltungsausschuss darf verbindlich entscheiden. Alle anderen Ausschüsse geben nur Empfehlungen.' },
      { h: 'Bürgermeister/in und Verwaltung', list: [
        'Die Bürgermeisterin oder der Bürgermeister wird von den Bürgern <b>direkt gewählt</b> und ist hauptberuflich tätig.',
        'Leitet die <b>Gemeindeverwaltung</b> (Ämter im Rathaus), führt die Beschlüsse von Rat und VA aus, erledigt die <b>laufenden Geschäfte</b> und vertritt die Gemeinde nach außen.',
        'Ist <b>Mitglied im Rat</b> mit Stimmrecht und <b>Vorsitzende/r des VA</b>.',
        'Der <b>Stadtkämmerer</b> leitet die Finanzen in der Verwaltung. Er stellt den Haushaltsentwurf auf, beschließt ihn aber nicht.',
      ], more: ['In großen Städten heißt das Amt Oberbürgermeister/in. Im Gesetz heißt es „Hauptverwaltungsbeamtin oder Hauptverwaltungsbeamter“.', 'In Niedersachsen beträgt die Amtszeit seit 2025 wieder acht Jahre (vorher fünf). Steht in eurem Buch eine andere Zahl, ist das Buch älter.'] },
      { h: 'Aufgabenverteilung: Wer macht was?', key: 'Merkbild: Der Rat entscheidet, die Ausschüsse bereiten vor, die Bürgermeisterin oder der Bürgermeister setzt mit der Verwaltung um.',
        table: { head: ['Wer?', 'typische Aufgaben'], rows: [
          ['<b>Rat</b>', 'Haushalt beschließen, Steuern und Gebühren festlegen, Satzungen, Bebauungspläne, große Projekte'],
          ['<b>Verwaltungs&shy;ausschuss</b>', 'Ratsbeschlüsse vorbereiten; entscheiden, wofür weder Rat noch Bürgermeister zuständig sind (z. B. größere Aufträge vergeben)'],
          ['<b>Bürgermeister/in und Verwaltung</b>', 'Beschlüsse ausführen, laufende Geschäfte, Haushaltsentwurf, Ausweise und andere Auftragsangelegenheiten, Gemeinde nach außen vertreten'],
          ['<b>Fach&shy;ausschüsse</b>', 'ein Thema genau beraten und dem Rat etwas empfehlen'],
          ['<b>Ratsvor&shy;sitzende/r</b>', 'Ratssitzungen leiten'],
        ] } },
      { h: 'Der Weg eines Beschlusses', steps: [
        'Die <b>Verwaltung</b> schreibt eine Beschlussvorlage (z. B. „neue Schulmensa bauen“).',
        'Der <b>Fachausschuss</b> berät und gibt eine Empfehlung.',
        'Der <b>Verwaltungsausschuss</b> bereitet den Beschluss vor.',
        'Der <b>Rat</b> stimmt ab und beschließt.',
        'Die <b>Bürgermeisterin</b> oder der <b>Bürgermeister</b> sorgt mit der Verwaltung für die Umsetzung.',
      ] },
      { h: 'Wer darf verbindlich entscheiden?', table: { head: ['verbindlich entscheiden', 'nur empfehlen / vorbereiten'], rows: [
        ['Rat', 'Ausschuss für Finanzen und Wirtschaft'],
        ['Verwaltungsausschuss', 'Innerer Ausschuss und andere Fachausschüsse'],
        ['Bürgermeister/in (laufende Verwaltung)', 'Stadtkämmerer und Ämter der Verwaltung'],
      ] } },
    ],
    merk: [
      'Der Rat ist das Hauptorgan der Gemeinde und wird alle fünf Jahre von den Bürgern gewählt.',
      'Der Verwaltungsausschuss bereitet die Beschlüsse des Rates vor und entscheidet über alles, wofür weder Rat noch Bürgermeister zuständig sind.',
      'Die Bürgermeisterin oder der Bürgermeister wird direkt gewählt, leitet die Verwaltung und führt die Beschlüsse aus.',
      'Fachausschüsse und Verwaltung bereiten Entscheidungen nur vor.',
      'Ein Beschluss geht von der Verwaltung über Fachausschuss und Verwaltungsausschuss zum Rat und wird dann von der Verwaltung umgesetzt.',
    ],
    exercises: [
      { id: 'organe-pfeile', title: 'Pfeile im Schaubild deuten', scaffold: true, gens: [['relation', 3]] },
      { id: 'organe-wer', title: 'Aufgabenverteilung: Wer macht was?', scaffold: true, gens: [['who', 3]], items: [
        ord('Bringe den Weg eines Beschlusses in die richtige Reihenfolge.', ['Verwaltung schreibt eine Beschlussvorlage', 'Fachausschuss berät und empfiehlt', 'Verwaltungsausschuss bereitet vor', 'Rat beschließt', 'Bürgermeister/in und Verwaltung setzen um'], 'Vorbereiten, beraten, vorbereiten, beschließen, ausführen.'),
      ] },
      { id: 'organe-macht', title: 'Entscheiden oder empfehlen?', scaffold: true, gens: [['power', 3]] },
      { id: 'organe-wissen', title: 'Wissen: Organe', mix: true, items: [
        ch('Welches ist das wichtigste Organ der Gemeinde?', ['der Rat der Gemeinde', 'der Stadtkämmerer', 'der Schulausschuss'], 0, 'Der Rat wird gewählt und entscheidet alles Wichtige.'),
        ch('Wer leitet die Sitzungen des Rates?', ['die oder der Ratsvorsitzende', 'der Stadtkämmerer der Stadt', 'das jüngste Mitglied des Rates'], 0, 'Der Rat wählt sie oder ihn aus seiner Mitte.'),
        ch('Wer ist Vorsitzende/r des Verwaltungsausschusses?', ['die Bürgermeisterin oder der Bürgermeister', 'die oder der Ratsvorsitzende des Rates', 'der Leiter der Kämmerei im Rathaus'], 0, 'Pfeil 4 im Schaubild.'),
        ch('Was machen Fachausschüsse wie der Ausschuss für Finanzen und Wirtschaft?', ['Sie beraten und geben dem Rat Empfehlungen.', 'Sie entscheiden verbindlich über den Haushalt.', 'Sie wählen die Bürgermeisterin aus ihrer Mitte.'], 0, 'Fachausschüsse bereiten nur vor.'),
        ch('Wer erledigt die laufenden Geschäfte der Verwaltung?', ['die Bürgermeisterin oder der Bürgermeister', 'alle Ratsmitglieder gemeinsam in der Sitzung', 'der Innere Ausschuss des Rates'], 0, 'Laufende Geschäfte = alltägliche Verwaltungsarbeit.'),
        ch('Wie wird die Bürgermeisterin oder der Bürgermeister gewählt?', ['direkt von den Bürgerinnen und Bürgern', 'vom Rat aus seinen eigenen Mitgliedern', 'vom Landtag in Hannover für die Stadt'], 0, 'Direktwahl, Pfeil 1 im Schaubild.'),
        ch('Wofür stehen die Buchstaben A bis E im Kreis „Rat“?', ['für die Fraktionen im Rat', 'für die Ämter der Verwaltung', 'für die Stadtteile der Gemeinde'], 0, 'Die Größe der Stücke zeigt die Sitzverteilung.'),
        rf('Die Ratsmitglieder arbeiten ehrenamtlich.', true, 'Sie haben einen normalen Beruf und bekommen nur eine Aufwandsentschädigung.'),
        rf('Der Stadtkämmerer darf den Haushalt allein beschließen.', false, 'Er stellt den Entwurf auf, der Rat beschließt.'),
        rf('Die Bürgermeisterin oder der Bürgermeister hat im Rat eine Stimme.', true, 'Sie oder er gehört dem Rat kraft Amtes an (Pfeil 2).'),
      ] },
    ],
  },

  {
    id: 'wahl',
    title: 'Die Kommunalwahl',
    short: 'Drei Stimmen, kumulieren, panaschieren',
    tldr: [
      'Bei der Ratswahl hast du <b>3 Stimmen</b>.',
      '<b>Kumulieren</b> (häufeln): mehrere Stimmen auf dieselbe Person oder Liste.',
      '<b>Panaschieren</b> (mischen): Stimmen auf verschiedene Parteien verteilen.',
      'Weniger als 3 Stimmen: <b>gültig</b>. Mehr als 3: <b>ungültig</b>.',
    ],
    learn: [
      { h: 'Wählen und gewählt werden', key: '<b>Aktives</b> Wahlrecht = wählen dürfen. <b>Passives</b> Wahlrecht = gewählt werden dürfen.',
        table: { head: ['', 'Alter', 'Wer?'], rows: [
          ['<b>den Rat wählen</b>', 'ab 16', 'Deutsche und EU-Bürger, die in der Gemeinde wohnen'],
          ['<b>in den Rat gewählt werden</b>', 'ab 18', 'Deutsche und EU-Bürger, seit mindestens 6 Monaten in der Gemeinde'],
          ['<b>Bürgermeister/in werden</b>', '23 bis 66 (noch nicht 67)', 'Deutsche und EU-Bürger'],
        ] },
        note: 'Menschen aus Ländern außerhalb der EU (z. B. Türkei, USA) dürfen bei der Kommunalwahl nicht wählen, auch wenn sie lange hier wohnen.' },
      { h: 'Die fünf Wahlgrundsätze', list: ['<b>allgemein:</b> alle Wahlberechtigten dürfen wählen', '<b>unmittelbar:</b> direkt, ohne Zwischenstufe', '<b>frei:</b> ohne Druck und Zwang', '<b>gleich:</b> jede Stimme zählt gleich viel', '<b>geheim:</b> niemand erfährt, wie du gewählt hast'],
        note: 'Merkhilfe: „<b>a</b>lle <b>u</b>nd <b>f</b>reie <b>g</b>leiche <b>G</b>eheimnisse“ (a-u-f-g-g).' },
      { h: 'Was wird gewählt?', list: ['Der <b>Rat</b>: alle 5 Jahre, mit 3 Stimmen.', 'Die <b>Bürgermeisterin</b> oder der <b>Bürgermeister</b>: Direktwahl mit 1 Stimme. Wer mehr als die Hälfte der Stimmen bekommt, hat gewonnen. Sonst gibt es eine <b>Stichwahl</b> zwischen den zwei Besten.'] },
      { h: 'Drei Stimmen für den Rat', key: 'Jede Stimme kannst du einer ganzen Liste (Partei) oder einer einzelnen Person auf einer Liste geben.',
        list: ['<b>Kumulieren:</b> 2 oder 3 Stimmen für dieselbe Person oder Liste.', '<b>Panaschieren:</b> Stimmen auf Listen oder Personen verschiedener Parteien verteilen.', 'Beides zusammen geht auch: 2 Stimmen für Frau Meyer (Partei A), 1 Stimme für Partei B.'],
        warn: 'Du <b>musst nicht</b> alle drei Stimmen vergeben. Ein Stimmzettel mit nur einer Stimme ist gültig. Ungültig wird er erst bei mehr als drei Kreuzen.' },
      { h: 'Wie werden die Sitze verteilt?', list: [
        'Der Rat wird nach <b>Verhältniswahl</b> gewählt: Jede Partei bekommt so viele Sitze, wie es ihrem Anteil an allen Stimmen entspricht.',
        'Es gibt <b>keine 5-%-Hürde</b>. Auch kleine Parteien und Wählergruppen kommen in den Rat.',
        'Innerhalb einer Partei bekommen die Bewerber mit den meisten persönlichen Stimmen die Sitze (deshalb lohnt sich das Kumulieren).',
      ], more: ['Wie viele Sitze der Rat hat, hängt von der Größe der Gemeinde ab.', 'Gerechnet wird mit dem Verfahren nach Hare/Niemeyer.'] },
      { h: 'Kommunalwahl und Bundestagswahl', table: { head: ['', 'Kommunalwahl', 'Bundestagswahl'], rows: [
        ['Alter', 'ab 16', 'ab 18'],
        ['wer?', 'Deutsche und EU-Bürger', 'nur Deutsche'],
        ['Stimmen', '3 (Rat) + 1 (Bürgermeister/in)', '2'],
        ['5-%-Hürde', 'nein', 'ja'],
        ['Wahlperiode', '5 Jahre (Rat)', '4 Jahre'],
      ] } },
      { h: 'Beispiel', ex: 'Stimmzettel mit 3 Kreuzen bei Herrn Schulz (Partei C): gültig, kumuliert.<br>Je 1 Kreuz bei Partei A, Partei B und Wählergruppe D: gültig, panaschiert.<br>4 Kreuze: ungültig.' },
    ],
    merk: [
      'Bei der Kommunalwahl in Niedersachsen hat jeder Wähler für den Rat drei Stimmen.',
      'Kumulieren heißt, mehrere Stimmen auf eine Person oder Liste zu häufeln. Panaschieren heißt, Stimmen auf verschiedene Wahlvorschläge zu verteilen.',
      'Ein Stimmzettel mit weniger als drei Stimmen ist gültig, mit mehr als drei Stimmen ungültig.',
      'Wählen darf man ab 16, auch als EU-Bürger. In den Rat gewählt werden kann man ab 18.',
      'Die Wahl ist allgemein, unmittelbar, frei, gleich und geheim.',
    ],
    exercises: [
      { id: 'wahl-zettel', title: 'Stimmzettel prüfen', gens: [['ballot', 6]] },
      { id: 'wahl-recht', title: 'Wer darf wählen, wer gewählt werden?', gens: [['voter', 8]] },
      { id: 'wahl-grund', title: 'Wahlgrundsätze', scaffold: true, gens: [['principle', 3]] },
      { id: 'wahl-wissen', title: 'Wissen: Kommunalwahl', mix: true, items: [
        ch('Auf einem Stimmzettel zur Wahl des Rates hat ein Wähler nur eine Stimme abgegeben. Ist der Stimmzettel gültig?', ['Ja, man darf bis zu drei Stimmen vergeben, muss es aber nicht.', 'Nein, man muss immer genau drei Stimmen vergeben, sonst ungültig.', 'Nein, mindestens zwei Stimmen sind nötig, damit er zählt.'], 0, 'Weniger als drei Stimmen sind erlaubt. Die nicht vergebenen Stimmen verfallen einfach.'),
        ch('Was bedeutet „kumulieren“?', ['mehrere Stimmen auf dieselbe Person oder Liste häufeln', 'die Stimmen auf Bewerber verschiedener Parteien verteilen', 'den Stimmzettel durch zu viele Kreuze ungültig machen'], 0, 'Kumulieren = häufeln.'),
        ch('Was bedeutet „panaschieren“?', ['Stimmen auf verschiedene Parteien verteilen', 'alle drei Stimmen einer einzigen Person geben', 'vor dem Wahltag per Briefwahl abstimmen'], 0, 'Panaschieren = mischen.'),
        ch('Ab welchem Alter darf man in Niedersachsen den Rat wählen?', ['16', '18', '14'], 0, 'Bei Kommunalwahlen ab 16.'),
        ch('Wer darf außer Deutschen noch den Rat wählen?', ['Bürger anderer EU-Staaten, die in der Gemeinde wohnen', 'alle Ausländer, die seit einem Jahr hier wohnen', 'Touristen, die am Wahltag in der Gemeinde sind'], 0, 'EU-Bürger dürfen bei Kommunalwahlen mitwählen.'),
        ch('Wie viele Stimmen hat man bei der Direktwahl der Bürgermeisterin oder des Bürgermeisters?', ['eine', 'drei', 'zwei'], 0, 'Drei Stimmen gibt es nur für den Rat.'),
        ch('Alle wie viele Jahre wird der Rat gewählt?', ['alle 5 Jahre', 'alle 4 Jahre', 'jedes Jahr'], 0, 'Die Wahlperiode des Rates dauert fünf Jahre.'),
        ch('Wie viele Prozent braucht eine Partei mindestens, um in den Rat zu kommen?', ['Es gibt keine feste Hürde.', 'mindestens 5 % der Stimmen', 'mindestens 10 % der Stimmen'], 0, 'Bei der Kommunalwahl in Niedersachsen gibt es keine 5-%-Hürde.'),
        ch('Für wie viele Jahre wird die Bürgermeisterin oder der Bürgermeister in Niedersachsen gewählt?', ['8 Jahre', '5 Jahre', '4 Jahre'], 0, 'Seit 2025 wieder acht Jahre. Der Rat wird alle fünf Jahre gewählt.'),
        ch('Was bedeutet „passives Wahlrecht“?', ['gewählt werden dürfen', 'wählen gehen dürfen', 'auf das Wählen verzichten'], 0, 'Aktiv = wählen, passiv = gewählt werden.'),
        rf('Wer bei der Bürgermeisterwahl nicht mehr als die Hälfte der Stimmen erreicht, ist trotzdem gewählt, wenn er vorne liegt.', false, 'Dann gibt es eine Stichwahl zwischen den beiden Besten.'),
      ] },
    ],
  },

  {
    id: 'buerger',
    title: 'Bürgerbegehren und Bürgerentscheid',
    short: 'Wann die Bürger selbst entscheiden',
    tldr: [
      '<b>Bürgerbegehren:</b> Bürger sammeln Unterschriften, damit sie statt des Rates selbst abstimmen.',
      '<b>Bürgerentscheid:</b> die Abstimmung. Das Ergebnis gilt wie ein Ratsbeschluss.',
      '<b>Zulässig</b> nur bei Sachen, über die die Gemeinde selbst entscheidet. Nicht über Steuern, Gebühren, Haushalt, Gehälter, innere Organisation.',
    ],
    learn: [
      { h: 'So läuft es ab', steps: [
        'Bürger starten ein <b>Bürgerbegehren</b> mit einer genauen Ja-Nein-Frage.',
        'Sie sammeln genug <b>Unterschriften</b>.',
        'Es wird geprüft, ob das Thema <b>zulässig</b> ist.',
        'Übernimmt der Rat den Vorschlag nicht, gibt es einen <b>Bürgerentscheid</b>: Alle Wahlberechtigten stimmen ab.',
        'Das Ergebnis gilt wie ein <b>Beschluss des Rates</b>.',
      ] },
      { h: 'Prüfschema: Ist ein Bürgerentscheid zulässig?', steps: [
        '<b>Ist die Gemeinde zuständig?</b> Bundesstraßen, Autobahnen, Lehrerstellen: nein, das entscheiden Bund oder Land. Dann unzulässig.',
        '<b>Steht es auf der Verbotsliste?</b> Dann unzulässig.',
        'Sonst: <b>zulässig</b>.',
      ] },
      { h: 'Die Verbotsliste (vereinfacht)', list: [
        '<b>Steuern, Gebühren, Beiträge</b> und der <b>Haushalt</b> (z. B. Grundsteuer senken, Müllgebühr senken)',
        '<b>Gehalt und Rechte von Personen</b>: Bürgermeister, Ratsmitglieder, Beschäftigte',
        '<b>innere Organisation</b> der Verwaltung (wie die Ämter im Rathaus aufgebaut sind)',
        'Ziele, die gegen ein Gesetz verstoßen',
      ] },
      { h: 'Die Beispiele aus dem Buch', table: { head: ['Thema', 'Bürgerentscheid?'], rows: [
        ['Bundesstraße verlegen', '<b>unzulässig</b>: Bund zuständig'],
        ['neues Rathaus bauen', '<b>zulässig</b>'],
        ['Gehalt des Bürgermeisters kürzen', '<b>unzulässig</b>: Rechtsverhältnisse'],
        ['Verkehrsberuhigung einer Straße im Ort', '<b>zulässig</b>'],
        ['Grundsteuer senken', '<b>unzulässig</b>: kommunale Abgaben'],
      ] } },
    ],
    merk: [
      'Mit einem Bürgerbegehren beantragen die Bürger, dass sie selbst statt des Rates entscheiden. Die Abstimmung heißt Bürgerentscheid.',
      'Ein Bürgerentscheid ist nur über Angelegenheiten der Gemeinde zulässig, nicht über Steuern, Gebühren, den Haushalt, Gehälter oder die innere Organisation der Verwaltung.',
    ],
    exercises: [
      { id: 'buerger-pruef', title: 'Zulässig oder nicht?', gens: [['entscheid', 8]] },
      { id: 'buerger-wissen', title: 'Wissen: Bürgerbeteiligung', mix: true, items: [
        ch('Was ist ein Bürgerbegehren?', ['ein Antrag mit Unterschriften, dass die Bürger selbst abstimmen', 'die Abstimmung, deren Ergebnis wie ein Ratsbeschluss gilt', 'die Wahl des Rates und der Bürgermeisterin im September'], 0, 'Erst das Begehren, dann der Entscheid.'),
        ch('Welche Wirkung hat ein erfolgreicher Bürgerentscheid?', ['Er gilt wie ein Beschluss des Rates.', 'Er ist für den Rat nur eine Empfehlung.', 'Er ändert ein Gesetz des Bundestages.'], 0, 'Der Rat ist daran gebunden.'),
        ord('Bringe den Ablauf in die richtige Reihenfolge.', ['Frage formulieren', 'Unterschriften sammeln', 'Zulässigkeit prüfen', 'Bürgerentscheid (Abstimmung)', 'Ergebnis gilt wie ein Ratsbeschluss'], 'Begehren mit Unterschriften, Prüfung, Abstimmung, Wirkung.'),
        rf('Über die Senkung der Grundsteuer kann es einen Bürgerentscheid geben.', false, 'Kommunale Abgaben sind ausgeschlossen.'),
        rf('Über den Bau eines neuen Rathauses kann es einen Bürgerentscheid geben.', true, 'Eigene Angelegenheit der Gemeinde.'),
      ] },
    ],
  },

  {
    id: 'ka',
    title: 'Kompetenztest',
    short: 'Die Aufgaben 1–8 aus dem Buch, gemischt',
    tldr: ['Alle Themen gemischt, jedes Mal etwas anders.', 'Begründungen (Aufgabe 3, 6, 7) auch einmal auf Papier aufschreiben.'],
    learn: [
      { h: 'Checkliste', list: [
        'Aufgabe 1: Pflicht, freiwillig, Auftrag sicher zuordnen, auch bei Alltagsbeispielen?',
        'Aufgabe 2: Grundsteuer und Gewerbesteuer erklären?',
        'Aufgabe 3: Gebühren erhöhen? Mit Kostendeckungsprinzip begründen?',
        'Aufgabe 4: zweckgebundene Zuweisungen?',
        'Aufgabe 5: verbindlich entscheiden oder nur empfehlen?',
        'Aufgabe 6: Stimmzettel mit einer Stimme gültig, mit Begründung? Wer darf wählen, wer gewählt werden?',
        'Aufgabe 7: Bürgerentscheid zulässig? Prüfschema!',
        'Aufgabe 8: Pfeile 1 bis 8 im Schaubild? Wer macht was in der Gemeinde?',
      ], key: 'Etwas falsch? Erklärung lesen, dann die passende Übung im Thema wiederholen.' },
    ],
    merk: ['Begründen heißt: Antwort + weil + Regel. Beispiel: „Nein, weil Gebühren nur die Kosten decken dürfen.“'],
    exercises: [
      { id: 'ka-a', title: 'Kompetenztest (17 Aufgaben)', mix: true,
        gens: [['taskType', 1], ['income', 1], ['power', 1], ['who', 1], ['ballot', 1], ['voter', 1], ['entscheid', 2], ['relation', 1]],
        pick: [['aufg-alltag', 1], ['aufg-wissen', 1], ['geld-wissen', 3], ['organe-wissen', 1], ['wahl-wissen', 1], ['buerger-wissen', 1]] },
      { id: 'ka-b', title: 'Kurztest Schaubild (3 Aufgaben)', gens: [['relation', 3]], scaffold: true },
      { id: 'ka-c', title: 'Kurztest Bürgerentscheid und Wahl (8 Aufgaben)', mix: true, gens: [['entscheid', 4], ['ballot', 4]] },
    ],
  },
];

export const topicById = id => TOPICS.find(t => t.id === id);
export const exerciseById = id => TOPICS.flatMap(t => t.exercises).find(e => e.id === id);
