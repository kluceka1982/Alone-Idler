# Alone

## Versionsnummer und Insellogbuch

- Betrifft ein Auftrag ausschließlich Änderungen an `AGENTS.md`, `README.md` oder beiden Dateien, erstelle weder eine neue Spielversion noch einen Eintrag im Insellogbuch. Dasselbe gilt für reine Auskünfte und Prüfungen ohne Änderungen.
- Betrifft ein Auftrag ausschließlich Änderungen an bestehenden Insellogbucheinträgen oder deren englischen Übersetzungen, erstelle weder eine neue Spielversion noch einen neuen Logbucheintrag.
- Aktualisiere bei allen anderen abgeschlossenen Änderungsaufträgen von dir aus die Spielversion und das Insellogbuch. Fasse zusammengehörige Bearbeitungsschritte eines Auftrags zu einer Version zusammen.
- Erhöhe die aktuelle Version standardmäßig mit `npm version patch --no-git-tag-version` (unter Windows bei Bedarf `npm.cmd`). Bei größeren neuen Spielfunktionen verwende `minor`. Eine vom Nutzer vorgegebene Version hat Vorrang. Halte `package.json` und `package-lock.json` synchron.
- Stelle in `src/releases.js` genau einen neuen Eintrag mit derselben Nummer ohne `v` voran. Die bisherige Chronik bleibt erhalten. Der erste Eintrag bestimmt die anklickbare Versionsnummer im Spiel.
- Ergänze bei größeren Änderungen der Spielmechaniken im neuen Eintrag `recommendReset: true`. Damit empfiehlt das Spiel den Betroffenen einen freiwilligen Neustart. Lass das Feld bei anderen Änderungen weg.
- Schreibe auf Deutsch aus der Ich-Perspektive des Leuchtturmwärters. Orientiere dich an „Die erste Wache“. Gib dem Eintrag einen kurzen Titel und erzähle in ein bis drei ruhigen Sätzen, was sich auf der Insel verändert hat. Wähle ein konkretes Bild aus dem Inselalltag, das zur Änderung passt. Vermeide Fachbegriffe, technische Änderungslisten und erfundene Spielfunktionen.
- Führe anschließend `npm test` und `npm run build` aus. Nenne in der Antwort die neue Version und den Titel des Logbucheintrags.

## Englische Übersetzungen und Erzählstil

- Prüfe bei jedem Änderungsauftrag alle neuen und geänderten Spieltexte auch auf Englisch. Dazu gehören stets Titel und Text des neuen Insellogbucheintrags. Vergleiche die englische Fassung im Spielzusammenhang mit dem deutschen Original und überarbeite fehlende oder holprige Übersetzungen in `translation/en.json`.
- Bewahre in Erzähltexten die ruhige Ich-Stimme des Leuchtturmwärters, den schlichten Satzrhythmus und die konkreten Bilder aus dem Inselalltag. Orientiere dich an „Die erste Wache“ und „The first watch“. Formuliere in natürlichem britischem Englisch und löse dich bei Bedarf vom deutschen Satzbau.
- Halte Bedienelemente und Hinweise kurz und eindeutig. Verwende die etablierten englischen Spielbegriffe.
- Lies dynamisch zusammengesetzte Texte so, wie sie im Spiel erscheinen. Teste unterschiedliche Spielzustände und Werte, etwa Mengen, Zeiten und Namen. Achte auf unübersetzte Satzteile, korrekt eingesetzte Platzhalter, natürliche Wortstellung sowie Einzahl und Mehrzahl.
- Wechsle mit einem bestehenden Spielstand von Deutsch zu Englisch und wieder zurück. Prüfe nach jedem Wechsel und nach dem erneuten Laden, ob bereits freigeschaltete Inhalte und automatisch vergebene Namen in der gewählten Sprache erscheinen. Teste auch die Suche und die Filter in beiden Sprachen. Selbst gewählte Namen und andere Spielereingaben müssen unverändert bleiben.
- Führe nach dem Build zusätzlich `npm run check:language -- --preview` aus. Prüfe automatisch übersetzte Texte auch sprachlich von Hand.

## README auf GitHub

- Halte die Versionshistorie in `README.md` bei höchstens fünf Zeilen. Fasse zusammengehörige Versionen nach Meilensteinen zusammen, die neuesten zuerst. Aktualisiere die Übersicht bei größeren Neuerungen und bündle bei Bedarf ältere Etappen. Einzelne Patches gehören nur ins Insellogbuch.
