# Alone · Schlussabnahme der 4×-Grafik

[Bildvergleich](vergleich.html) · [Messreihen](final-4x.json) · [Prüfplan](../../Konzept/Alone-Grafik-Upgrade.md)

## Was die Optimierung verändert hat

Für Etappe 9 wurden die Grafikstände 0.20.14 (`35f63ce`) und 0.20.15 („Der lange Schauer“) getrennt geprüft. Die Vergleichsmessungen beziehen sich auf den Stand vor den weiteren Grafikarbeiten ab 0.20.16. Die Nachprüfung des gemeinsamen Projektstands folgt am Ende.

Beim Start in 4× entsteht nur die feine Insel. Beim ersten Wechsel zum Original kommt die ursprüngliche Insel hinzu. Jede Fassung aktualisiert ihre eigenen Schneeschichten, sobald sie sichtbar wird. Die Spiegelung übernimmt den aktuellen Stand. Linien und Flächen setzen ihre Farbe einmal je Strich. Die einzelnen Pixel behalten ihre Deckkraft, auch wenn sie sich überlagern.

In den Zimmern entfallen Wellenkämme, Regentropfen und Flocken, die vollständig hinter Mauerwerk liegen. Die Grenzen folgen der jeweiligen Fensteröffnung einschließlich eines Rands für Gischt und Tropfenspuren. Trockene Scheiben werden bei gleichem Tageslicht und Frost wiederverwendet. Regen und Schnee heben die Wiederverwendung auf.

## Bild und Funktion

- Die 63 direkten Vergleiche der beiden 4×-Stände waren bytegleich. Geprüft wurden drei Formate, drei Ansichten und je sieben Inselzeiten mit Regen, Nacht, Nebel, Sommerlicht, Schnee, Gewitter und Herbstlaub. Für die Optimierung mussten keine bestehenden Prüfsummen ersetzt werden.
- Die 42 Zimmerbilder wurden zusätzlich zur selben Animationszeit mit und ohne Auslassen der verdeckten Effekte gezeichnet. Beide Fassungen stimmten bis zum Rand der Fenster überein. Im Querformat stammen die ersten Referenzen aus 0.20.14. Die früheren Etappen hatten nur Desktop und Hochformat aufgezeichnet.
- Der Grafiklauf prüfte auch die 52 Ausgangsaufnahmen, die weiteren 24 Wetteransichten, beide Glasschichten, alle vier Auflösungen und die Rückkehr zum gleichen Bild. Der Szenentest blieb auf dem ursprünglichen Raster für die 34 historischen Prüfsummen.
- Desktop und Hochformat durchliefen je 216 Kombinationen aus Wetter, Licht, Bewegung und Ansicht sowie 100 simulierte Inseltage mit 600 Ansichtswechseln. Die künstliche Begrenzung auf 15 Bilder/s senkte die Partikeldichte in zwei Stufen. Nach der Rückkehr zur vollen Dichte stimmten die Bildpunkte wieder überein.
- Die Browserprüfungen umfassten außerdem die erste Wache, Kapitel II bis VI, Entdeckungen, Bedienung, Ton, Einrichtung, Schlafen und Aufwachen. Bei Regen und Schnee blieben Wetter und Spielstand beim Drehen des emulierten Telefons in der Stube und zurück erhalten. Der Hintergrundtest verwendete zwei echte Browser-Tabs. Ein physisches Telefon stand nicht zur Verfügung.

## Leistung in Chrome 159.0.8154.58 unter Windows

Die beiden Messreihen liefen nacheinander auf demselben Rechner. Der Test hält die Inselzeit für die Wetterlage fest und lässt die Animation bei maximal 24 Bildern/s weiterlaufen. Je Kombination folgen auf zwölf Aufwärmbilder 96 Intervalle. Die Tabelle zeigt den Median der neun Werte für das 95. Perzentil der Ticker- und Zeichenzeit je Ansicht. In den [Rohdaten](final-4x.json) stehen bei Wertepaaren zuerst 0.20.14 und dann 0.20.15.

| Ansicht | 0.20.14 | 0.20.15 |
| --- | ---: | ---: |
| Küste | 5,4 ms | 4,7 ms |
| Wärterstube | 4,5 ms | 2,9 ms |
| Schlafzimmer | 4,0 ms | 2,4 ms |

Alle 27 Läufe mit Regen, Schnee und Gewitter erreichten in 0.20.15 durchschnittlich 23,70 bis 23,80 Bilder/s bei voller Partikeldichte. Einzelne Küstenwerte schwankten, etwa bei Regen im Querformat von 5,4 auf 6,5 ms. Der höchste Wert für die Zeichenzeit am 95. Perzentil lag bei 8,2 ms. Ein erster kurzer Versuch mit 0.20.14 direkt nach zahlreichen Bildauslesungen hatte nur 19,9 Bilder/s erreicht. Für beide Vergleichsreihen wurde die Zeichenfläche vor der Messung neu geladen.

### Speicher nach Raumwechseln

Nach zwei Aufwärmrunden ging es je hundertmal von der Küste über Stube und Schlafzimmer zurück durch die Stube zur Küste. Nach je 100 Wechseln wurden die Objekte und die Zahl der Ticker-Einträge geprüft und der JavaScript-Heap nach erzwungener Speicherbereinigung gemessen. Die Spalten für die Texturen geben die Summe der unterschiedlichen Zeichenflächen an den Sprites mit vier Bytes je Bildpunkt in dezimalen MB an. Weitere Hilfsflächen, Browser- und GPU-Speicher sind darin nicht enthalten.

| Fenster | Texturen 0.20.14 | Texturen 0.20.15 | JS-Heap 0.20.15 nach 0 / 100 / 200 / 300 / 400 Wechseln |
| --- | ---: | ---: | --- |
| Desktop 1440 × 900 | 149,15 MB | 146,36 MB | 9,08 / 9,53 / 9,57 / 9,67 / 9,70 MB |
| Hochformat 390 × 844, DPR 3 | 151,85 MB | 149,25 MB | 9,08 / 9,50 / 9,58 / 9,68 / 9,71 MB |
| Querformat 844 × 390, DPR 3 | 207,75 MB | 204,47 MB | 9,16 / 9,60 / 9,64 / 9,74 / 9,77 MB |

Die Zahl der Sprites und Texturen sank jeweils von 76 auf 70. Alle 70 blieben über die 400 Wechsel dieselben, ebenso die zwei Ticker-Einträge. Der Heap stieg wie im Ausgangslauf vor allem während der ersten 100 Wechsel. Die Stichproben allein schließen ein langsames Speicherwachstum nicht aus.

## Zwei Stunden in Echtzeit

Vom 18. Dezember 2026 um 22:01 Uhr bis zum 19. Dezember um 00:01 Uhr MEZ lief 0.20.15 in zwei isolierten Chrome-Profilen mit 4×. Pro Profil stimmten 120 Stichproben aus der laufenden Wache und der automatischen Sicherung mit der Kontrollrechnung überein, ebenso die Spielstände nach 119 Wechseln zwischen Küste und Stube und dem Neuladen. Die Partikeldichte blieb durchgehend voll. Die 62 Sprites nach dem ersten Besuch der Stube enthalten keine Schlafzimmeransicht.

| Profil | Bilder/s im Mittel | Niedrigstes Minutenmittel | JS-Heap |
| --- | ---: | ---: | ---: |
| Desktop | 23,75 | 23,55 | 16,14–30,19 MB |
| Hochformat | 23,75 | 23,54 | 16,08–30,14 MB |

Ein früherer Lauf endete beim Zugvogelschwarm nach 16 Minuten. Die rein zeitbasierte Kontrollrechnung hatte die Sichtung durch das Fenster ausgelassen. Seitdem zeichnet der Test die tatsächlichen Sichtungen auf und überprüft ihre Zeitfenster und Einmaligkeit beim Nachspielen. Die Prüfung sichtbarer und verdeckter Vögel bleibt ein eigener Test.

## Nachprüfung mit 0.20.26

Seit 0.20.18 startet das Spiel in 4×. Das Original lässt sich für die geöffnete Seite unter „Spielmenü → Einstellungen → Grafikauflösung“ auswählen. Die Abnahme mit 100 simulierten Tagen und 600 Raumwechseln pro Profil bestand sowohl in 4× als auch in 1×. Die nach Bedarf erzeugte zusätzliche 4×-Textur für seltene Himmelserscheinungen wird getrennt gezählt. Ein zweites Exemplar gilt als Fehler.

Die folgenden 27 Stichproben enthalten die weiteren Grafikänderungen sowie den eigenen Ofen im Schlafzimmer. Über je 400 Raumwechsel behielten alle 79 Sprites und ihre Zeichenflächen ihre Identität. Die zwei Ticker-Einträge und die volle Partikeldichte blieben erhalten.

| Format | Bilder/s bei Regen, Schnee und Gewitter | Höchstes 95. Perzentil der Zeichenzeit | RGBA-Flächen der Sprites |
| --- | ---: | ---: | ---: |
| Desktop | 23,75–23,80 | 7,5 ms | 184,91 MB |
| Hochformat | 23,71–23,80 | 7,2 ms | 190,69 MB |
| Querformat | 23,74–23,80 | 8,9 ms | 258,87 MB |

Ein zusätzlicher Echtzeitlauf mit 0.20.26 über 20 Minuten erreichte in beiden Profilen 23,74 Bilder/s bei voller Partikeldichte. Die 20 Stichproben, 19 Wechsel und das Neuladen stimmten jeweils mit der Kontrollrechnung überein. Für die Zeitprüfung wird die bereits vor Messbeginn verstrichene Spielzeit einschließlich Lade- und Aufwärmphase berücksichtigt. Die zulässige Abweichung bleibt unter fünf Sekunden.

Mit 0.20.28 wurden nach den Änderungen am Galeriegeländer die Szenen- und Grafikprüfung, die 159 automatisierten Tests und der Produktionsbuild wiederholt. Die zweistündige Messung gilt für den isolierten Stand 0.20.15.
