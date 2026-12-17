# Browserprüfungen und Bildvergleich

## Schritt 9 · Bedienung und Dauerlauf

`npm run check:acceptance` startet Chrome mit einem lokalen Vite-Server und isolierten Spielständen. `npm run check:acceptance -- --quick` lässt die Zeitmessung und den Dauerlauf aus.

- Je 48 Kombinationen auf Desktop und im emulierten Hochformat decken Sonne, Regen, Nebel und Nacht, Küste und Stube, 0, 1 und 100 % Licht sowie beide Bewegungseinstellungen ab. Geprüft werden Wetterwerte, sichtbare Ebenen, Lichtkegel, Lichtschein, Bildänderungen bei laufender Animation und unveränderte Pixel im Standbild bei fester Spielzeit.
- Zwölf Fenstergrößen von 320 × 568 bis 1440 × 900 prüfen die Leisten an Tag 6251 mit großen Vorräten. Dazu kommen Ziehen per Touch, Ansichtswechsel, Tastaturfokus, Escape und die Bedienung mit ausgeschalteten Animationen.
- Zwei echte Tabs wechseln viermal den Vordergrund. Die Prüfung wartet auf den Sichtbarkeitswechsel des Browsers und versetzt die Uhr um neun Stunden, null Sekunden, eine Sekunde und 16 Sekunden. Der Vergleich mit der Spielrechnung umfasst die Achtstundengrenze, das Tagesdatum, Restzeiten, Fänge, Münzen, die Flut und das Neuladen.
- Der Zeitraffer durchläuft je Größe 100 Inseltage in Schritten von zwei Spielstunden mit 600 Ansichtswechseln. Er prüft die Anzahl der Ticker-Einträge und Grafikobjekte, vergleicht 20 Zwischenstände mit dem Browserspeicher und den Endstand nach dem Neuladen mit fünf gebündelten Achtstundenberechnungen.

### Messung bei Regen mit Version 0.8.1

Der echte Pixi-Ticker läuft mit der Begrenzung auf 24 Bilder pro Sekunde. Nach zehn Aufwärmbildern werden 360 Intervalle je Ansicht erfasst. Der Test verlangt im Mittel mindestens 23 Bilder pro Sekunde, beim 95. Perzentil weniger als zwei Bildintervalle zwischen Bildern und weniger als ein Bildintervall für das Zeichnen.

| Chrome unter Windows | Ansicht | Bilder/s | Bildabstand p95 | Ticker mit Zeichnen p95 |
| --- | --- | ---: | ---: | ---: |
| Desktop 1440 × 900 | Küste | 23,76 | 48,40 ms | 1,50 ms |
| Desktop 1440 × 900 | Stube | 23,77 | 48,40 ms | 1,30 ms |
| Hochformat 390 × 844, DPR 3 | Küste | 23,77 | 48,50 ms | 1,60 ms |
| Hochformat 390 × 844, DPR 3 | Stube | 23,76 | 48,20 ms | 1,60 ms |

Beide Messungen liefen auf demselben Rechner. Die mobile Emulation prüft Auflösung und Touch. Die Leistung eines echten Telefons und eine mehrstündige Sitzung in Echtzeit bleiben offen.

## Erste Wache

Mit `npm run check:watch` spielt Chrome die erste Geschichte auf dem Desktop und im emulierten Hochformat ohne Ton und mit reduzierter Bewegung durch. Der Test lädt nach den einzelnen Beobachtungen neu und überspringt die Flut durch simulierte Abwesenheit. Er prüft außerdem die Archivfächer, den einmaligen Glockenschlag bei aktiviertem Ton und den getrennten Speicherplatz der Probewache.

Für einen manuellen Einstieg bei Hochwasser im Inselhandbuch „Probewache bei Flut neu starten“ wählen. „Zurück zum Spiel“ wechselt zum regulären Spielstand. Die reguläre Flut beginnt um 22 Uhr Spielzeit, frühestens eine Spielstunde nach der ersten Skizze. Die Spur bleibt über den Zeitpunkt hinaus verfügbar.

## Kapitel II bis VI

`npm run check:chapters` spielt in zwei isolierten Chrome-Profilen ab der zweiten Tasse mit fertigem Gewächshaus. Der Test springt über Spieltage, vergleicht die Szene vor und nach Entdeckungen und öffnet die Sternbilder und die fertige Seekarte. Im Hochformat holt er verpasste Beobachtungen nach und prüft die Datierung im Archiv. Die Uhr wird am Sommerabend und im Winter geprüft. Mit `-- --screenshots` landen zusätzliche Prüfbilder im temporären Verzeichnis.

`npm test` prüft die Zeitgrenzen und simuliert ab einer neuen Wache einminütige Besuche im Abstand von genau einer und acht Stunden. Beide Durchläufe müssen mit regulärem Ausbau und erneuter Übernahme der Sicherung nach jedem Besuch die zweite Küste erreichen.

## Außenansicht

Nach `npm ci` mit installiertem Google Chrome startet `npm run check:scene` einen lokalen Vite-Server und zwei isolierte Browserkontexte. Der Test lädt den v1-Musterspielstand aus `save.json` über die reguläre Ladefunktion und prüft den geladenen Zustand. Die Systemzeit bleibt fest. Nur im Test steuert das Skript Pixis Ticker von Hand und stellt Spielzeit, Lampe und Linse ein. Die PNGs zeigen den Pixi-Canvas in Originalauflösung ohne Bedienleiste.

| Bild | Spieluhr | Animation | Licht | Linse |
| --- | --- | --- | --- | --- |
| Sonne | 12:00 | 0 s rechts | 100 % | 0 |
| Regen | 21:00 | 7 s vorn | 100 % | 2 |
| Nebel | 06:00 | 14 s links | 100 % | 5 |
| Nacht | 00:00 | 21 s hinten | 100 % | 2 |
| Aus | 00:00 | 28 s | 0 % | 2 |
| Auswerfen | 20:45 | 29 s | 80 % | 1 |
| Einholen | 20:55 | 30 s | 80 % | 1 |
| Ausholen | 21:35 | 30,125 s | 80 % | 1 |
| Holz spalten | 21:35 | 30,25 s | 80 % | 1 |
| Späne | 21:35 | 30,375 s | 80 % | 1 |
| Wartung | 21:46 | 30,5 s | 20 % | 1 |
| Pause | 22:00 | 30,75 s | 80 % | 1 |
| Parallaxe | 10:30 | 31 s, Maus links oben | 100 % | 5 |

Die ursprünglichen Aufnahmen aus Version 0.1.4 bleiben im Ordner [reference](reference) erhalten. Die Nahansicht aus 0.2.0 liegt in [coast](coast). Die Aufnahmen in [evening](evening) und [study](study) stammen aus der Zeit vor dem Entfernen des Segelboots in 0.5.4. Für die geänderten Wasserstände, Reflexe, Mondphasen und Pflanzen enthält [scene-hashes.json](scene-hashes.json) die SHA-256-Prüfsummen aus 0.8.0 (Chrome 159.0.8154.58). `npm run check:scene -- --record-hashes` aktualisiert sie nach einem vollständigen Durchlauf und behält die historischen PNGs. Eine bewusste Neuaufnahme mit `npm run check:scene -- --record` ersetzt die jeweilige Prüfsumme durch die neue PNG-Datei der Außenansicht. Zusätzlich prüft der Test, dass sich alle vier Bau- und Gartenansichten unterscheiden und die ursprüngliche Ansicht wiederhergestellt werden kann. Andere Chrome-Versionen oder Grafiksysteme können abweichend zeichnen oder kodieren.

## Wärterstube

Nach den Außenbildern prüft derselbe Lauf je zwanzig Hin- und Rückwege mit eingeschaltetem Ton. Der Test vergleicht den Angelauftrag mit durchgehendem Fortschritt, prüft den Regen und die Rückkehr zum verschobenen Ausschnitt bei 150 % und zählt Texturen, Ticker-Listener und neu angelegte Audioknoten. Die Prüfung umfasst auch ein Standbild bei ausgeschalteten Animationen. Die Innenbilder in [study](study) lassen sich getrennt mit `npm run check:scene -- --record-room` erneuern. Die bisherigen Außenbilder bleiben dabei unverändert.

## Bedienung der Nahansicht

Mit `npm run check:controls` prüft Chrome sechs Größen von 320 × 568 bis 2560 × 1080. Der Test öffnet die Menüs, startet eine Aufgabe, betritt und verlässt den Turm, prüft die Zoomstufen und verschiebt den Ausschnitt. Die kleinen Fenster verwenden Touch-Emulation. Die Zoomstufen vergrößern das laufende Bild. Die PNGs zeigen den unvergrößerten Canvas.

## Messung bei Regen vor und nach Schritt 02

Nach den Aufnahmen läuft der echte Ticker mit dem bisherigen Limit von 24 Bildern pro Sekunde. Nach zwölf Aufwärmintervallen folgen 72 Messintervalle. Die Tabelle zeigt Mittelwerte und belegten JavaScript-Heap am Ende in dezimalen MB. Die Rohwerte vor dem Umbau einschließlich 95. Perzentil stehen in [metrics.json](reference/metrics.json).

| Chrome 159 unter Windows | Bildabstand vorher / nachher | Pixi-Ticker inkl. Zeichnen vorher / nachher | Heap vorher / nachher |
| --- | --- | --- | --- |
| Desktop 1440 × 900 | 42,04 / 42,05 ms | 1,49 / 1,43 ms | 12,04 / 13,51 MB |
| Mobil emuliert 390 × 844, DPR 3 | 42,05 / 42,15 ms | 1,57 / 1,48 ms | 14,54 / 12,69 MB |

Beide Läufe verwenden denselben Desktop-Rechner. Die mobile Emulation prüft die Darstellung mit Touch und kleinerem Bildschirm. Eine Messung auf echter Mobilhardware steht aus. Die kurzen Stichproben unterliegen der Speicherbereinigung und erfassen weder den gesamten Prozessspeicher noch GPU-Speicher.
