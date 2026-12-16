# Bildvergleich der Außenansicht

Nach `npm ci` mit installiertem Google Chrome startet `npm run check:scene` einen lokalen Vite-Server und zwei isolierte Browserkontexte. Der Test lädt den v1-Musterspielstand aus `save.json` über die reguläre Ladefunktion und prüft den geladenen Zustand. Die Systemzeit bleibt fest. Nur im Test steuert das Skript Pixis Ticker von Hand und stellt Spielzeit, Lampe und Linse ein. Die PNGs zeigen den Pixi-Canvas in Originalauflösung ohne Bedienleiste.

| Bild | Spieluhr | Animation | Licht | Linse |
| --- | --- | --- | --- | --- |
| Sonne | 12:00 | 0 s rechts | 100 % | 0 |
| Regen | 21:00 | 7 s vorn | 100 % | 2 |
| Nebel | 06:00 | 14 s links | 100 % | 5 |
| Nacht | 00:00 | 21 s hinten | 100 % | 2 |
| Aus | 00:00 | 28 s | 0 % | 2 |
| Parallaxe | 10:30 | 31 s, Maus links oben | 100 % | 5 |

Die ursprünglichen Aufnahmen aus Version 0.1.4 bleiben im Ordner [reference](reference) erhalten. Seit Version 0.2.0 verwendet der Test die Nahansicht im Ordner [coast](coast). Der Vergleich prüft die PNG-Dateien bytegenau. Andere Chrome-Versionen oder Grafiksysteme können abweichend zeichnen oder kodieren. Nur zum bewussten Ersetzen der Nahansichten dient `npm run check:scene -- --record`.

## Bedienung der Nahansicht

Mit `npm run check:controls` prüft Chrome sechs Größen von 320 × 568 bis 2560 × 1080. Der Test öffnet die Menüs, startet eine Aufgabe, betritt und verlässt den Turm, prüft die Zoomstufen und verschiebt den Ausschnitt. Die kleinen Fenster verwenden Touch-Emulation. Die Zoomstufen vergrößern das laufende Bild. Die PNGs zeigen den unvergrößerten Canvas.

## Messung bei Regen vor und nach Schritt 02

Nach den Aufnahmen läuft der echte Ticker mit dem bisherigen Limit von 24 Bildern pro Sekunde. Nach zwölf Aufwärmintervallen folgen 72 Messintervalle. Die Tabelle zeigt Mittelwerte und belegten JavaScript-Heap am Ende in dezimalen MB. Die Rohwerte vor dem Umbau einschließlich 95. Perzentil stehen in [metrics.json](reference/metrics.json).

| Chrome 159 unter Windows | Bildabstand vorher / nachher | Pixi-Ticker inkl. Zeichnen vorher / nachher | Heap vorher / nachher |
| --- | --- | --- | --- |
| Desktop 1440 × 900 | 42,04 / 42,05 ms | 1,49 / 1,43 ms | 12,04 / 13,51 MB |
| Mobil emuliert 390 × 844, DPR 3 | 42,05 / 42,15 ms | 1,57 / 1,48 ms | 14,54 / 12,69 MB |

Beide Läufe verwenden denselben Desktop-Rechner. Die mobile Emulation prüft die Darstellung mit Touch und kleinerem Bildschirm. Eine Messung auf echter Mobilhardware steht aus. Die kurzen Stichproben unterliegen der Speicherbereinigung und erfassen weder den gesamten Prozessspeicher noch GPU-Speicher.
