# Alone

## Versionsnummer und Insellogbuch

- Aktualisiere bei jedem abgeschlossenen Änderungsauftrag von dir aus die Spielversion und das Insellogbuch. Fasse zusammengehörige Bearbeitungsschritte eines Auftrags zu einer Version zusammen. Reine Auskünfte und Prüfungen ohne Änderungen erhalten keine neue Version.
- Erhöhe die aktuelle Version standardmäßig mit `npm version patch --no-git-tag-version` (unter Windows bei Bedarf `npm.cmd`). Bei größeren neuen Spielfunktionen verwende `minor`. Eine vom Nutzer vorgegebene Version hat Vorrang. Halte `package.json` und `package-lock.json` synchron.
- Stelle in `src/releases.js` genau einen neuen Eintrag mit derselben Nummer ohne `v` voran. Die bisherige Chronik bleibt erhalten. Der erste Eintrag bestimmt die anklickbare Versionsnummer im Spiel.
- Ergänze bei größeren Änderungen der Spielmechaniken im neuen Eintrag `recommendReset: true`. Damit empfiehlt das Spiel den Betroffenen einen freiwilligen Neustart. Lass das Feld bei anderen Änderungen weg.
- Schreibe auf Deutsch aus der Ich-Perspektive des Leuchtturmwärters. Orientiere dich an „Die erste Wache“. Gib dem Eintrag einen kurzen Titel und erzähle in ein bis drei ruhigen Sätzen, was sich auf der Insel verändert hat. Wähle ein konkretes Bild aus dem Inselalltag, das zur Änderung passt. Vermeide Fachbegriffe, technische Änderungslisten und erfundene Spielfunktionen.
- Führe anschließend `npm test` und `npm run build` aus. Nenne in der Antwort die neue Version und den Titel des Logbucheintrags.

## README auf GitHub

- Halte die Versionshistorie in `README.md` bei höchstens fünf Zeilen. Fasse zusammengehörige Versionen nach Meilensteinen zusammen, die neuesten zuerst. Aktualisiere die Übersicht bei größeren Neuerungen und bündle bei Bedarf ältere Etappen. Einzelne Patches gehören nur ins Insellogbuch.
