# Alone

[Jetzt im Browser spielen](https://kluceka1982.github.io/Alone-Idler/)

Ein ruhiges Idle-Spiel für den Browser. Du betreust den Leuchtturm, sammelst Holz und Fisch und baust die Insel aus. Ein Spieltag dauert 24 Minuten.

## Installation und Start

Vorausgesetzt werden Node.js 22.12 oder neuer und npm. Das Projekt wurde mit Node.js 26 getestet. Führe im Projektordner folgende Befehle aus.

```sh
npm ci
npm run dev
```

Öffne die von Vite ausgegebene lokale Adresse im Browser. Standardmäßig ist das [localhost:5173](http://localhost:5173). Unter Windows kannst du bei gesperrten PowerShell-Skripten `npm.cmd` verwenden.

## So spielst du

- Wähle **Holz sammeln** oder **Fischen**. Die Aufgabe wiederholt sich automatisch. Ein zweiter Klick stoppt sie. Beim Wechsel verfällt nur die angefangene Runde.
- Solange das Feuer brennt, gibt es alle zehn Sekunden zunächst zwei Münzen. Die Leuchtkraft sinkt dabei um einen Prozentpunkt.
- **Lampe warten** stellt alle sechs Sekunden bis zu 20 Prozentpunkte wieder her und endet bei 100 %. Die Wartung kostet nichts und funktioniert auch bei erloschenem Licht.
- Unter **Ausbau → Ausrüstung** kaufst du mit einem Klick die nächste von fünf Stufen. Die Axt bringt zwei zusätzliche Holz pro Runde, der Steg zwei Fisch und die Linse zwei Münzen pro Auszahlung. Der Steg wird beim ersten Kauf länger. Mit jeder Linsenstufe wird der Lichtkegel breiter.
- Unter **Ausbau → Insel & Vorräte** verdreifacht jede der fünf Lagerstufen den Platz für Holz, Fisch und Münzen. Volle Lager stoppen die jeweilige Aufgabe. Starte sie nach dem Verbrauch erneut.
- Mit einem Klick auf **Lampenöl** bereitest du so viele Kannen wie möglich vor. Jede kostet 10 Holz und 5 Fisch und füllt die noch brennende Lampe beim letzten Lichtpunkt automatisch auf. Eine Kanne reicht für 16 Minuten und 40 Sekunden. Eine erloschene Lampe musst du selbst warten.
- Mit Lagerstufe 2 kannst du das **Gartenbeet** anlegen. Nach zehn angerechneten Stunden hast du Platz für zwölf statt drei Kannen und kannst bis Lagerstufe 4 ausbauen. Dann kannst du das **Gewächshaus** errichten. Nach weiteren 40 Baustunden sind 29 Kannen und die letzte Lagerstufe möglich. Während der Bauzeit läuft deine Aufgabe weiter.
- Der Lautsprecher schaltet den Ton ein oder aus. Das Zahnrad öffnet die Spielhilfe und die Einstellungen. Musik und Effekte starten erst nach einer Interaktion.
- Ein Klick auf die Versionsnummer neben **Alone** öffnet das Insellogbuch. Dort erzählt der Leuchtturmwärter, was sich auf der Insel getan hat.

## Küstendienst

Ab Lagerstufe 5 kannst du unter **Ausbau → Küste** die Schiffe vor der Insel versorgen. Wenn du Holz sammelst, können die Kutter nebenbei Fisch bringen. Während du angelst, können die Flößer dein Holzlager füllen.

| Dienst | Kosten für acht Stunden | Lieferung alle 24 Minuten |
| --- | --- | --- |
| Leuchttonnen für die Kutter | 40.000 Holz und 17.280 Münzen | 150 Fisch |
| Proviant für die Flößer | 20.000 Fisch und 17.280 Münzen | 300 Holz |

Ein Kauf reicht für 20 Fahrten. Du kannst beide Dienste einzeln oder zusammen betreiben und bis zu 16 Stunden je Dienst vorbereiten. Jeder Kauf ist freiwillig. Die Fahrten laufen auch während der angerechneten Abwesenheit. Erlischt das Leuchtfeuer, bleibt die restliche Fahrzeit erhalten, bis du die Lampe wieder anzündest.

Nur der freie Platz im Lager kann Ladung aufnehmen. Das Logbuch zählt die Ankünfte auch bei vollem Lager. Fürs Fangbuch zählen ausschließlich selbst geangelte Fische.

## Werkbank und Wärterstube

Bei Regen sammeln sich Tropfen an den Scheiben und laufen gemeinsam bis zur nächsten Sprosse. Die Katze sucht sich je nach Tageslicht, Wetter und Jahreszeit einen Platz am Ofen, auf dem Stuhl, auf dem Teppich oder auf dem Fensterbrett. Den blauen Webteppich mag sie besonders. Manchmal spitzt sie die Ohren und folgt mit den Augen einem Punkt in der Luft.

Jede Jahreszeit hat ein eigenes Lied. Beim Wechsel der Jahreszeit blendet die Musik sanft zum nächsten Stück über. Musik, Umgebung und Rückmeldungen lassen sich getrennt regeln.

Mit eingeschaltetem Ton hörst du draußen Möwen und das Knarren des Stegs. In der Stube klingt die See gedämpft. Zwischen den Musikstücken hörst du den Regen am Glas, das Gebälk, den Kessel und das Schnurren der Katze beim Putzen und Schlafen.

Nach dem Gewächshaus kannst du unter **Ausbau → Werkbank** für 32.000 Holz und 48.000 Münzen die Werkbank bauen. In der Stube öffnet auch ein Klick auf den kleinen Tisch mit dem Schraubstock die Werkbank.

- **Einrichtung** bietet Leinenvorhänge, einen blauen Webteppich, einen Modellschoner und einen Blumenkasten. Jedes Stück bezahlst du einmal. Du kannst es danach kostenlos wegräumen und wieder aufstellen. Das Logbuch hält den Tag der Herstellung fest.
- **Jahrgänge** fasst jeweils 20 Inseltage zusammen. Nach dem Winter kannst du jeden abgeschlossenen Jahrgang mit Aufzeichnungen für 4.000 Holz, 2.000 Fisch und 12.000 Münzen binden. Auch ältere Einträge bleiben verfügbar. Ab dem Bau der Werkbank zählt die Jahresbilanz selbst gesammeltes Holz, selbst gefangenen Fisch, Brenndauer und Ankünfte. Die Bände findest du unter **Tagebuch → Logbuch → Gebundene Jahrgänge**.
- **Vorhaben** wird mit dem ersten gebundenen Band frei. Wähle eine Tätigkeit, setze dir ein eigenes Mengenziel und gib ihm auf Wunsch einen Namen. Du kannst Holz sammeln, Fische angeln, das Feuer hüten oder ab Lagerstufe 5 Schiffe empfangen. Die passende Aufgabe oder den Küstendienst startest du wie gewohnt. Lieferungen zählen nur für das Ankunftsziel.

Pro Tätigkeit kannst du ein offenes Vorhaben haben. Nur das aktive zählt weiter, auch während der angerechneten Abwesenheit. Du kannst es pausieren oder wechseln und später fortsetzen. Unter **Aufgaben** siehst du den Fortschritt. Erfüllte Vorhaben stehen im Logbuch. Am Fenster hängen die Wimpel der jüngsten Erfolge.

## Fangbuch und weitere Kapitel

Im **Tagebuch** und im **Archiv** öffnet die Zeile mit Jahreszeit, Mond und Wasserstand das Fangbuch. Es zeigt die acht Fischarten, die ersten Fänge und die nächsten Fangzeiten. Auch beim Nachholen zählt der Zeitpunkt, zu dem eine Angelrunde endet. Bei vollem Korb kannst du im Fangbuch einen Fisch freilassen und anschließend wieder fischen.

Hochwasser herrscht von 19 bis 1 Uhr, Ebbe von 1 bis 7 Uhr, Niedrigwasser von 7 bis 13 Uhr und Flut von 13 bis 19 Uhr. Um Mitternacht beginnt die nächste von vier Mondphasen. Eine Jahreszeit dauert fünf Spieltage. Sonne und Mond an der Uhr folgen dem jahreszeitlichen Licht der Insel. Die Uhr läuft auch bei ausgeschalteten Animationen weiter.

Nach der **zweiten Tasse** führt das Tagebuch durch fünf weitere Kapitel. Für die Flaschenpost brauchst du den ausgebauten Steg und einen Eintrag im Fangbuch. Später helfen Gartenbeet, Gewächshaus und Fänge aus verschiedenen Jahreszeiten. Das Tagebuch zeigt an, wann und wo du weitermachen kannst.

Sobald du die Voraussetzungen für die nächste Beobachtung erfüllst, hinterlässt die erste passende Gezeit, Nacht oder Mondphase eine dauerhafte Spur. Das gilt auch während der angerechneten Abwesenheit. Du kannst die Beobachtung über das Tagebuch am jeweiligen Ort nachholen. Im Archiv siehst du die Bedingungen der Spur und wann du ihr nachgegangen bist.

## Sammelbuch und Küstenskizzen

Im **Tagebuch** und im **Archiv** öffnest du das Sammelbuch. Jede Jahreszeit hat eine Seite mit acht Plätzen. Wähle einen Platz, um Fundort, Bedingungen und den nächsten Zeitpunkt zu sehen. Eine goldene Raute zeigt an, dass du einer Spur nachgehen kannst. Für jede vollständige Seite hängt eine farbige Glasperle an der Seekarte in der Stube.

| Fund pro Jahreszeit | So kommst du weiter |
| --- | --- |
| Zwei Fischarten | Angle zur passenden Zeit. Die ersten Fänge zählen auch aus älteren Spielständen. |
| Zwei Muscheln | Nach dem ersten Fang kannst du bei Ebbe eine Schale aufheben. Suche danach bei Vollmond und Niedrigwasser im Watt. |
| Eine Blüte | Die erste gepresste Blüte aus Kapitel III zählt bereits. Die übrigen kannst du bei Flut am Beet pressen. |
| Ein Brief | Nach der ersten Flaschenpost in Kapitel II bringt Hochwasser weitere Briefe an den Steg. |
| Ein Sternbild | Nach der Reparatur des Fernrohrs in Kapitel V kannst du bei zunehmendem Mond zwischen 21 und 05 Uhr zeichnen. |
| Ein Traum | Vergleiche bei Neumond zwischen 21 und 05 Uhr am Ofen den Brief mit der Himmelszeichnung derselben Jahreszeit. Du kannst es beliebig oft versuchen. |

Die Fänge zählen wie gewohnt erst beim Einholen. Für alle anderen Plätze bleibt nach Freischaltung die erste passende Spur erhalten, auch bei Abwesenheit. Im **Archiv** kannst du Kategorie, Fundort und eine Bedingung kombinieren. Die Filter verwenden die tatsächlichen Verhältnisse zur Zeit der Spur. Im gebundenen Jahrgang findest du die Einträge unter dem Tag, an dem du sie festgehalten hast.

Nach der **zweiten Küste** kannst du pro Inseljahr eine Küstenskizze zeichnen. Wähle zwischen einem Blick vom Steg bei Niedrigwasser und einem Blick durchs Fenster in einer Vollmondnacht. Das Motivpaar bleibt bis zur Entscheidung erhalten. Mit dem nächsten Jahr nach deiner Zeichnung wird ein neues Blatt frei. Die acht Motive wechseln sich ab. Küstenverlauf, Bildaufteilung und Wasser variieren von Jahr zu Jahr. Alle Zeichnungen bleiben im Archiv und im jeweiligen Jahrgang erhalten.

## Neue Spielversion

Aktualisiere die Versionsnummer mit `npm version patch --no-git-tag-version` (je nach Umfang auch `minor` oder `major`). Setze den neuen Eintrag in [src/releases.js](src/releases.js) an die erste Stelle. Verwende die Nummer ohne `v`, eine kurze Überschrift und ein paar Sätze aus Sicht des Leuchtturmwärters. `npm test` prüft, ob die angezeigte Version mit `package.json` übereinstimmt.

## Speichern und Offline-Zeit

Der Spielstand liegt im `localStorage` des jeweiligen Browsers unter `licht-ueber-der-see:v1`. Das Spiel speichert alle fünf Sekunden, bei Aktionen und beim Verlassen der Seite. Aktive Aufgaben, Bauprojekte, Einnahmen und Lichtverbrauch laufen für höchstens acht Stunden pro Abwesenheit weiter. Holz und Fisch sammeln sich auch bei erloschenem Licht an. Münzen gibt es nur bei brennender Lampe und freiem Platz im Geldbeutel. Bei deiner Rückkehr siehst du die angerechnete Zeit, die Erträge und gegebenenfalls eine neue Spur. Ältere Spielstände und exportierte Sicherungen werden beim Einlesen um die neuen Felder ergänzt. Ein ausgeblendeter Tab zählt als Abwesenheit.

Verwende für denselben Spielstand immer dieselbe Adresse einschließlich Port und nur einen aktiven Spieltab. Entwicklungsserver und Build-Vorschau haben standardmäßig getrennte Spielstände. Ohne verfügbaren Browserspeicher bleibt das Spiel bis zum Schließen der Seite spielbar.

## Tests und Produktionsbuild

```sh
npm test
npm run check:economy
npm run check:acceptance
npm run build
npm run preview
```

Die [Wirtschaftssimulation](checks/economy.md) vergleicht fünf Spielweisen mit und ohne Küstendienst über bis zu 2.500 Stunden. Die Tests laufen mit dem eingebauten Test-Runner von Node.js. Die [Browserprüfung](checks/README.md) benötigt zusätzlich ein installiertes Google Chrome und verwendet getrennte Testprofile. Vite erzeugt in `dist/` eine statische Website mit relativen Pfaden. `npm run preview` stellt sie zum Prüfen über HTTP bereit.

Für den zweistündigen [Echtzeittest](checks/README.md#echtzeitlauf) auf Desktop und im emulierten Hochformat gibt es zusätzlich `npm run check:realtime`. Beide Spielstände laufen parallel mit normaler Spieluhr.

## Veröffentlichung auf GitHub Pages

Bei jedem Push auf `main` führt [GitHub Actions](https://github.com/kluceka1982/Alone-Idler/actions/workflows/pages.yml) die Tests aus, baut das Spiel und veröffentlicht den Inhalt von `dist/` auf GitHub Pages. Wenn die Tests oder der Build fehlschlagen, bleibt die bisherige Version online.

## Projektstruktur

| Pfad | Inhalt |
| --- | --- |
| `index.html`, `src/style.css` | Responsive Oberfläche und Dialog |
| `src/main.js` | Spielstart, Zeitsteuerung und Speichern beim Tabwechsel |
| `src/game/state.js` | Startwerte, Validierung und lokaler Spielstand |
| `src/game/rules.js` | Aufgaben, Ausbau, Zeit und Offline-Berechnung |
| `src/game/workshop.js` | Werkbank, Jahresbilanzen und Fortschritt der Vorhaben |
| `src/workshop.js` | Einrichtung, Buchbinden und eigene Ziele |
| `src/scene.js` | PixiJS-Bühne, Texturen, Skalierung und Animationstakt |
| `src/art/` | Pixel-Zeichenfunktionen, Landschaft, Gebäude, Bewegung und Symbole |
| `src/ui.js` | Eingaben, Anzeigen und Rückmeldungen |
| `src/audio.js`, `src/music.js`, `src/ambience.js` | Zur Laufzeit erzeugte Musik und Geräusche über die Web Audio API |
| `test/` | Automatisierte Tests für Spiellogik und Spielstände |

Alle Grafiken entstehen lokal im Code. PixiJS setzt die Ebenen mit dem Canvas-Renderer zusammen. Vite bündelt die Schriften Jersey 10 und Nunito aus den Fontsource-Paketen. Das Spiel lädt keine Bilder, Schriften oder Audiodateien von externen Diensten.
