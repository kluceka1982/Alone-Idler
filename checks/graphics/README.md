# Alone · Grafikproben und Abnahme

[Direkter Bildvergleich](vergleich.html) · [Konzept](../../Konzept/Alone-Grafik-Upgrade.md) · [Bestehende Browserprüfungen](../README.md)

## Ausgangsstand und Rückkehr

Bei der Prüfung für „Sicher im Hafen“ wichen im Regenbild der Küste 47 Pixel am Desktop und 53 im Hochformat ab. Die Blütenblätter auf den nassen Bohlen und die Ringe im Wasser erklären die damalige Abweichung vollständig. `npm run check:graphics -- --quick` zeichnet beide Bilder zusätzlich ohne diese Schicht und prüft sie unter den Schlüsseln mit `bare-`.

Für Ansichten, die sich seit der Grafikabnahme verändert haben, enthält [diorama-hashes.json](diorama-hashes.json) die Prüfsummen aus 0.40.150, aufgenommen mit Chrome 159.0.8154.113. Mit 0.40.151 kamen die feineren Gegenstände in Stube und Schlafzimmer hinzu. Dafür änderten sich nur die Prüfsummen der betroffenen 4×-Ansichten. Mit 0.40.152 kamen die feineren Figuren und Tiere hinzu. Die Möwen verwenden bei beiden Auflösungen dasselbe Gefieder, deshalb ändern sich auch einzelne Küstenbilder bei 1×. Mit 0.40.153 wurden die 4×-Prüfsummen für Wolken, Licht auf dem Meer, Wellen, Niederschlag und Fensterscheiben aktualisiert. Mit 0.40.154 folgten die 4×-Aufnahmen von Sonne, Mond, Sternen, Leuchtfeuer und Zimmerlicht. Mit 0.40.155 kamen die feineren Pflanzen in allen vier Jahreszeiten, in den Zimmern und in den Händen des Wärters hinzu. Mit 0.40.156 folgten die 4×-Aufnahmen der Felsen, Wege, Steinstufen und Dielen. Seit 0.40.157 zeigen die 4×-Aufnahmen der Küste und die Szene mit dem Wärter auf der Galerie die feineren Fassaden von Turm und Wärterhaus. Die Probe prüft auch, ob Regentropfen bei dunklen Zimmern über alle drei Fenster laufen. Die 1×-Proben blieben seit 0.40.152 unverändert. Das frühere Regenbild der Küste ließ sich mit 0.29.8 exakt reproduzieren. Seither haben sich unter anderem Felsbogen, Wasser, Laternen und Zimmerlicht verändert. Die historischen Bilder bleiben erhalten. Schlüssel mit `4x-` beziehen sich auf die Reihe aus [figures-4x-hashes.json](figures-4x-hashes.json).

Die Probe vergleicht weiterhin alle 52 Aufnahmen mit den Zeit- und Wetterwerten aus [baseline.json](baseline.json). Seit der Wind aus verschiedenen Richtungen weht, kann sich die Wolkendecke auch zurückbewegen. Ab dem Sommerbild prüft `windDrift` deshalb die seitliche Verschiebung für jede Szene getrennt. Beim Regenbild stimmen sämtliche ursprünglichen Werte weiterhin überein.

Seit 0.20.19 hat das Schlafzimmer einen eigenen kleinen Ofen. Für die früher direkt mit PNGs verglichenen Schlafzimmerbilder in 1× und 4× prüft der Test nun die SHA-256-Werte der PNGs in [bedroom-hashes.json](bedroom-hashes.json). So bleiben die historischen Bilder erhalten. `--quick --rooms` erneuert die Werte für Desktop und Hochformat, `--quick --rooms --final` die für Querformat.

Vor der ersten Grafikänderung war der Arbeitsbaum sauber. Der vollständige Stand von 0.20.5 ist unter Git-Commit `0517bc267096bbb3816abfe5e2261a0593f35f90` erhalten. Mit `git archive --format=zip --output=Alone-0.20.5.zip 0517bc2` lässt sich der Quellstand separat ausgeben. Die alten Vergleichsbilder und Prüfsummen bleiben erhalten.

Der Testspielstand startet in 4×. Unter **Spielmenü → Einstellungen → Grafikauflösung** wechselt die Probe auf 1× (Original). Sie prüft die gespeicherte Auflösung gegen die tatsächliche Darstellung und vergleicht den übrigen Spielstand zwischen beiden Auflösungen auf Gleichheit.

## Etappe 1 · Wiederholbare Aufnahmen

Die [Ausgangsdaten](baseline.json) enthalten Chrome-Version, Fenstergrößen, Startzustand, Werte pro Bild und Messungen. Vor dem Einbau der Probe bestanden 150 Tests, der Build und der bestehende Szenenvergleich. Die 52 PNGs ohne das Präfix `preview-` stammen aus dem ursprünglichen Spiel. Sie zeigen die Zeichenfläche ohne Menü.

- Desktop mit 1440 × 900 und emuliertes Hochformat mit 390 × 844 und dreifacher Gerätedichte. Die logischen Szenen messen 483 × 284 und 276 × 537 Pixel.
- Je sieben Zustände für Küste, Stube und Schlafzimmer. Regen, Nacht, Nebel, Sommerlicht, Schnee, Gewitterblitz und Herbst sind jeweils im selben Moment aus allen drei Blickwinkeln aufgenommen.
- Je fünf zusätzliche Küstenbilder zeigen die Insel ohne Ausbau bei erloschenem Feuer, beide Bauphasen, den Garten und das fertige Gewächshaus. Beide Steglängen sind enthalten.
- Der Test verwendet isolierte Browserdaten mit fester Uhr. Pro neuer Küstenszene läuft die Animation eine halbe Sekunde weiter. Der Raumwechsel erfolgt ohne weiteren Zeitschritt. Die Kamera steht mittig bei 100 % Zoom. Das Protokoll enthält Inselzeit in Millisekunden, Animations- und Windzeit in Sekunden, Kameraversatz, Wetter, Licht und Ausbau. Der Turmstrahl folgt der festgelegten Zeit und Linsenstufe.

## Etappe 2 · Befund

Die dunklen Fugen und Steine um die beiden Bogenfenster folgen der Rundung des Turms. Am Tisch lassen sich die gewölbten Seiten, einzelne Schriftzüge, die Maserung und die Lichtkanten des Lampenfußes unterscheiden. Die Vorlage hat größere Lichtkontraste und mehr Details im übrigen Raum. Die Überarbeitung der gesamten Beleuchtung bleibt Etappe 6 vorbehalten.

Nur die drei Ausschnitte erhalten neue, beim ersten Anzeigen erzeugte Texturen. Die Ausgabefläche hat je nach Probe die doppelte, dreifache oder vierfache Breite und Höhe. Das kann auch die Abtastung gedrehter oder skalierter Ebenen wie des Lichtkegels verändern. Wetter, Lichtberechnung, Trefferflächen und Sichtmaske bleiben auf dem ursprünglichen Raster. Schatten, Regen, Katze, Glas und Lampenflamme werden weiterhin über den neuen Materialien gezeichnet.

Der Bildvergleich stellt 1× und 4× zur selben Inselzeit gegenüber. Das zusätzliche Vergleichsbild beim Bett zeigt die angehobene Wolldecke und die abgelegten Stiefel in einer separaten Schlafprobe. Die folgenden Messreihen für 2× und 3× dokumentieren frühere Proben.

### Messung bei Regen · 1× und 2×

Chrome 159.0.8154.58 unter Windows, 24 Bilder/s als Obergrenze. Nach zwölf Aufwärmbildern wurden je Ansicht 96 Intervalle gemessen. Die letzte Spalte zeigt die Zeit für Ticker und Zeichnen beim 95. Perzentil. In allen Messungen blieb die volle Partikeldichte erhalten.

| Ansicht | Bilder/s vorher | Bilder/s Probe | Zeichenzeit vorher → Probe |
| --- | ---: | ---: | ---: |
| Desktop · Küste | 23,75 | 23,71 | 2,4 → 2,4 ms |
| Desktop · Stube | 23,75 | 23,76 | 2,1 → 2,2 ms |
| Desktop · Schlafzimmer | 23,75 | 23,75 | 2,0 → 1,9 ms |
| Hochformat · Küste | 23,72 | 23,72 | 2,7 → 2,5 ms |
| Hochformat · Stube | 23,76 | 23,75 | 2,2 → 3,2 ms |
| Hochformat · Schlafzimmer | 23,80 | 23,76 | 2,4 → 2,5 ms |

Die [Messwerte der Probe](preview.json) enthalten wie die Ausgangsdaten zwei Stichproben des JavaScript-Heaps pro Ansicht. Die Stichproben lagen vor dem Umbau bei 14,8–19,3 MB und im Vergleichslauf bei 23,4–30,6 MB. Der Vergleichslauf verarbeitet zusätzlich die 2×-Bilder und wiederholte Umschaltungen. Bildkodierung und Speicherbereinigung beeinflussen diese Werte. Sie erlauben keine direkte Zuordnung zum Grafikspeicher. Für eine einzelne RGBA-Ausgabefläche mit vier Bytes je Pixel beträgt der rechnerische Mehrbedarf bei 2× rund 1,65 MB auf dem Desktop und 1,78 MB im Hochformat.

### Messung bei Regen · 3×

Für 3× werden die Steinfugen, Keilsteine, Seitenkanten, Schriftzüge und Lichtreflexe auf Messing und Glas direkt auf dem feineren Raster gezeichnet. Die [Messwerte](preview-3x.json) stammen aus demselben Messverfahren. Die Partikeldichte blieb durchgehend auf der höchsten Stufe.

| Ansicht | Ausgabe | Bilder/s | Zeichenzeit p95 |
| --- | --- | ---: | ---: |
| [Desktop · Küste](preview-3x-desktop-coast-rain.png) | 1449 × 852 | 23,75 | 2,5 ms |
| [Desktop · Stube](preview-3x-desktop-study-rain.png) | 1449 × 852 | 23,75 | 2,1 ms |
| [Hochformat · Küste](preview-3x-mobile-coast-rain.png) | 828 × 1611 | 23,76 | 2,4 ms |
| [Hochformat · Stube](preview-3x-mobile-study-rain.png) | 828 × 1611 | 23,76 | 2,2 ms |

Gegenüber 1× beansprucht eine einzelne RGBA-Ausgabefläche bei 3× rechnerisch rund 4,39 MB mehr auf dem Desktop und 4,74 MB mehr im Hochformat. Kleine Zeitunterschiede zwischen den Durchläufen lassen keinen Schluss auf einen Geschwindigkeitsvorteil zu. Vor einer Freigabe als Standard die Last auf einem echten Telefon messen. Die bisherigen Werte stammen aus Chrome mit Touch-Emulation.

### Messung bei Regen · 4×

Die Bogenfenster haben jetzt Schlusssteine, tiefe Laibungen und abgesetzte Sohlbänke. Auf dem Schreibtisch kommen verzierte Anfangsbuchstaben, einzelne Papierlagen und feine Reflexe am Lampenglas hinzu. Beim Bett sind die Stickerei und der Saum der Wolldecke, die gedrechselten Pfosten und die Kissenfalten in allen drei Probenstufen zu sehen.

Die [4×-Messwerte](preview-4x.json) zeigen volle Partikeldichte in allen sechs Messungen. Die Ausgabefläche folgt dem Seitenverhältnis. Bei 4× sind das 1932 × 1136 Pixel im Desktopversuch und 1104 × 2148 Pixel im Hochformat. Eine einzelne RGBA-Ausgabefläche braucht damit gegenüber 1× rund 8,23 bzw. 8,89 MB zusätzlich. Die Messungen im Hochformat verwenden die Mobilgeräte-Emulation von Chrome.

| Ansicht | Bilder/s | Zeichenzeit p95 |
| --- | ---: | ---: |
| [Desktop · Küste](preview-4x-desktop-coast-rain.png) | 23,76 | 2,7 ms |
| [Desktop · Stube](preview-4x-desktop-study-rain.png) | 23,75 | 2,1 ms |
| [Desktop · Schlafzimmer](preview-4x-desktop-bedroom-rain.png) | 23,75 | 1,9 ms |
| [Hochformat · Küste](preview-4x-mobile-coast-rain.png) | 23,76 | 2,6 ms |
| [Hochformat · Stube](preview-4x-mobile-study-rain.png) | 23,75 | 2,5 ms |
| [Hochformat · Schlafzimmer](preview-4x-mobile-bedroom-rain.png) | 23,79 | 2,0 ms |

## Etappe 3 · Leuchtturm und Gebäude in 4×

Die [Nachtansicht](buildings-4x-desktop-coast-night.png) zeigt das Kupferdach, die Galerie, alle drei Turmfenster, das Portal und das Wohnhaus. In der [Ansicht ohne Leuchtfeuer](buildings-4x-mobile-coast-dark.png) bleiben die Fenster und die Türlaterne hell. Der [Bildvergleich](vergleich.html) zeigt auch die Baustellen, das offene Beet und das fertige Gewächshaus. Die [frühere Turmprobe](preview-4x-desktop-coast-rain.png) bleibt erhalten.

Die Fassade und ihre Schattenmaske belegen je 888 × 496 Pixel, die Laternenkammer 240 × 264 Pixel. Sie teilen den Ursprung der Insel. Das Spiel hält das trockene Turmmauerwerk für weitere Aufbauten vor. Die vorhandenen Schneeflächen folgen der Schneehöhe. Für Sichtprüfung und Spiegelung rechnet das Spiel die neuen Flächen auf das logische Raster zurück.

Die 4×-Abnahme in Chrome mit Regen ergab an der Küste 23,76 Bilder/s bei 1440 × 900 und 23,75 Bilder/s im emulierten Hochformat bei 390 × 844. Die Zeichenzeit am 95. Perzentil lag bei 1,8 und 2,0 ms. Die Messung stammt aus `check:acceptance -- --preview-4x`. Ein Test auf einem echten Telefon steht aus.

## Etappe 4 · Landschaft und Steg in 4×

Im [Bildvergleich](vergleich.html) wechselt die Auswahlliste „Ansicht“ zwischen [Regen](terrain-4x-desktop-coast-rain.png), [kurzem Steg bei Nacht](terrain-4x-desktop-coast-dark.png), [Sommertag](terrain-4x-desktop-coast-summer.png), [Schnee](terrain-4x-desktop-coast-snow.png) und der [Regenansicht aus Etappe 3](buildings-4x-desktop-coast-rain.png). Für das Hochformat gibt es dieselben fünf Aufnahmen. Das Wetter und die Inselzeit folgen weiterhin den [Ausgangsdaten](baseline.json). Durch die Fenster beider Zimmer ist jetzt auch die feinere ferne Küste zu sehen.

Die Zeichenflächen für Felsen, Kiefern und Steg reichen jeweils nur über ihren Teil der Insel. Bei gleicher Fenstergröße, Steglänge und Jahreszeit bleiben sie auch nach einem Wechsel am Leuchtfeuer oder im Garten erhalten. Der Wind verschiebt die verschneiten Zweige samt Schnee. Für die spiegelnden Wasserstreifen und die Sichtprüfung werden die Flächen wieder auf das logische Raster abgebildet.

Der Abnahmelauf in Chrome erreichte an der Küste bei 1440 × 900 und im emulierten Hochformat bei 390 × 844 jeweils 23,76 Bilder/s. Die Zeichenzeit am 95. Perzentil lag bei 1,8 bzw. 2,0 ms. Beide Läufe umfassten je 100 Inseltage und 600 Ansichtswechsel. Ein echtes Telefon wurde nicht getestet.

## Etappe 5 · Wärterstube und Schlafzimmer in 4×

Im [Bildvergleich](vergleich.html#room) zeigt die Auswahlliste „Raum“ die [Wärterstube](rooms-4x-desktop-study-rain.png) und das [Schlafzimmer](rooms-4x-desktop-bedroom-rain.png) bei Regen, die Aufnahmen aus Etappe 4, beide Zimmer mit allen Einrichtungsstücken und den [schlafenden Wärter](rooms-4x-desktop-bedroom-sleep.png). Alle Aufnahmen gibt es auch im Hochformat.

Die beiden Räume teilen sich die Zeichnungen für Naturstein, Holz, Fenster, Bücher, Teppiche und Ofen. Bei 4× ersetzt die Raumansicht die Wand einschließlich ihrer Fensteröffnung. Die Abmessungen von Glasscheiben, Sprossen und Bedienflächen bleiben erhalten. Nur die Katze und die beweglichen Vorhänge benötigen zusätzliche kleine Zeichenflächen für ihre Bewegungen. Die Licht-, Dampf- und Wetterschichten verwenden weiterhin das ursprüngliche Raster.

Bei Regen erreichte die Wärterstube in Chrome 23,79 Bilder/s auf dem Desktop und 23,75 im emulierten Hochformat. Das Schlafzimmer erreichte in beiden Größen 23,75 Bilder/s. Die Zeichenzeit am 95. Perzentil lag in beiden Räumen bei 1,9 bzw. 2,2 ms mit voller Partikeldichte. Der Dauerlauf umfasste je 100 Inseltage und 600 Ansichtswechsel. Die Messung auf einem echten Telefon steht aus.

## Etappe 6 · Beleuchtung und Schatten in 4×

Im [Bildvergleich](vergleich.html) zeigt „4× mit neuem und bisherigem Licht“ jeweils links die neuen Reflexe und rechts die frühere Beleuchtung. Die [Küste](lighting-4x-desktop-coast-rain.png), die [Wärterstube](lighting-4x-desktop-study-rain.png) und das [Schlafzimmer](lighting-4x-desktop-bedroom-rain.png) zeigen denselben Regen um 21 Uhr. Unter „Raum“ ist auch das [Schlafzimmer mit Nachttischlampe](lighting-4x-desktop-bedroom-furnished.png) zu sehen.

Unter „Ansicht“ lassen sich auch die Küste [ohne Leuchtfeuer](lighting-4x-desktop-coast-dark.png), [im Sommer](lighting-4x-desktop-coast-summer.png), [bei Nebel](lighting-4x-desktop-coast-fog.png) und [bei Schnee](lighting-4x-desktop-coast-snow.png) aufrufen.

Die Reflexe folgen der Kamera und verwenden die vorhandenen Licht- und Wetterwerte. Die Sichtprüfung überspringt die zusätzlichen Lichtflächen. Die Kontaktschatten werden mit den Möbeln gezeichnet. Der Test für Nebelschein und Spiegelung prüft alle sechs Linsenstufen bei 0, 1, 50 und 100 % Leuchtkraft in Schritten von einer halben Sekunde über jeweils 28 Sekunden. Im Browser wird zusätzlich geprüft, ob das Licht nur beim vorderen Durchgang über das Geländer wandert.

Bei Regen lagen die [Messwerte](lighting-4x.json) in Chrome zwischen 23,75 und 23,80 Bildern/s mit voller Partikeldichte. Die Zeichenzeit am 95. Perzentil lag auf dem Desktop für Küste, Stube und Schlafzimmer bei 3,2, 2,4 und 2,8 ms, im emulierten Hochformat bei 3,6, 3,3 und 3,0 ms. Ein echtes Telefon wurde nicht getestet.

## Etappe 7 · Meer, Himmel und Wetter in 4×

Im [Bildvergleich](vergleich.html) zeigt „4× vor und nach dem Wetterumbau“ links Etappe 6 und rechts Etappe 7. Über „Ansicht“ lassen sich [Nebel](weather-4x-desktop-coast-fog.png), [Sturm](weather-4x-desktop-coast-storm.png) und [Gewitter](weather-4x-desktop-coast-lightning.png) aufrufen. Unter „Raum“ sind die [Eisblumen in der Stube](weather-4x-desktop-study-snow.png) und der [Regen am Schlafzimmerfenster](weather-4x-mobile-bedroom-rain.png) zu sehen.

Die drei Wolkenbänke, zwei Nebelschichten, Wellenkämme, Gischt und Niederschläge nutzen in 4× ein feineres Raster. Die Bewegungen folgen weiter derselben Inselzeit, denselben Wind- und Wetterwerten und denselben Partikelbahnen. Die Lichtquellen und die Berechnung der Leuchtfeuerreflexe aus Etappe 6 bleiben erhalten.

Bei Regen lagen die [Messwerte in Chrome](weather-4x.json) mit voller Partikeldichte bei 23,71 bis 23,79 Bildern/s. Die Zeichenzeit am 95. Perzentil lag für Küste, Stube und Schlafzimmer auf dem Desktop bei 6,1, 5,2 und 4,8 ms, im emulierten Hochformat bei 6,2, 6,6 und 5,5 ms. Die Zeichenzeit ist gegenüber Etappe 6 gestiegen. Beide Formate durchliefen jeweils 216 Kombinationen aus Wetter, Licht, Bewegung und Ansicht sowie 100 simulierte Inseltage mit 600 Raumwechseln. Unter künstlicher Last sank die Partikeldichte und kehrte danach zum Ausgangswert zurück. Ein echtes Telefon und zwei Stunden in Echtzeit stehen noch aus.

## Etappe 8 · Figuren, Tiere und Bedienoberfläche in 4×

Im [Bildvergleich](vergleich.html) steht links Etappe 7 und rechts Etappe 8. Die [neun Ausschnitte](figures-4x-desktop-actors.png) zeigen drei Phasen beim Angeln, Ausholen und Spalten, die Arbeit an der Lampe, die Möwenfütterung, die Katze am Feuer und die Fahrrinne. Der Test vergleicht dabei Spielzustand, Haltung des Wärters, Katzenverhalten, Licht und Wetter mit 1×. Die Bilder vor der Umstellung stammen aus Version 0.20.13.

Unter „Motiv“ folgen [Vorräte](figures-4x-mobile-ui-coast.png), [Aufgaben](figures-4x-desktop-ui-tasks.png), [Ausbau](figures-4x-mobile-ui-upgrades.png), [Tagebuch](figures-4x-mobile-ui-journal.png) und [Spielmenü](figures-4x-mobile-ui-settings.png). Die Aufnahmen zeigen 121.500 Holz, 60.750 Fisch und 242.999 Münzen. Der Grafiktest prüft die Breite der Inhalte und die Symbolauflösung. Die Schriftwiedergabe wird visuell verglichen.

Vor Übernahme der neuen Prüfsummen wurden die 76 Szenen beider Versionen nebeneinandergestellt und pixelweise verglichen. An der Küste änderten sich höchstens 0,49 % der Bildpunkte, in den Zimmern höchstens 0,05 %. Beide Fensterscheiben werden weiterhin gegen die Prüfsummen aus Etappe 7 geprüft.

Die [Regenmessung in Chrome](figures-4x.json) erreichte 23,71 bis 23,75 Bilder/s bei voller Partikeldichte. Die Zeichenzeit am 95. Perzentil lag für Küste, Stube und Schlafzimmer auf dem Desktop bei 4,8, 3,9 und 3,6 ms, im emulierten Hochformat bei 8,5, 7,7 und 6,1 ms. Andere Browserprüfungen liefen teilweise gleichzeitig. Für beide Formate bestanden jeweils 216 Kombinationen aus Wetter, Licht, Bewegung und Ansicht sowie 100 simulierte Inseltage mit 600 Raumwechseln. Ein echtes Telefon und zwei Stunden in Echtzeit stehen noch aus.

## Etappe 9 · Optimierung und Abnahme

Der [Abnahmebericht](abnahme.md) enthält den Vergleich der beiden Grafikstände, die Speicherstichproben nach Raumwechseln und die Ergebnisse der Dauerläufe. Im [Bildvergleich](vergleich.html) öffnet „Schlussabnahme“ alle drei Ansichten nebeneinander in 1× und 4×. Die Bilder dokumentieren den damaligen Stand. Spätere Änderungen wie der eigene Ofen im Schlafzimmer haben separate Prüfsummen.

## Nachprüfen

- `npm run check:graphics -- --final` ergänzt den normalen Grafiktest. Er vergleicht Spielstand, Kamera und Trefferflächen in drei Formaten und prüft das Fensterbild mit und ohne Auslassen der verdeckten Effekte. Anschließend zählt er nach 400 Wechseln durch alle drei Ansichten die vorhandenen Texturen und misst Regen, Schnee und Gewitter. Mit `--quick` entfallen die Zeitmessungen.

- `npm run check:graphics` vergleicht die 52 Ausgangsbilder, sechs Regenbilder und zwei Schlafbilder in 4×. Sturm, abtropfende Dächer, Raureif und Nieselregen ergänzen die Reihe um 24 Aufnahmen. Für [70 Ansichten und 44 Fensterscheiben](figures-4x-hashes.json) in 4× liegen Prüfsummen vor. Der Test vergleicht Spielzustand, Körperhaltung, Katzenverhalten, Wetter, Licht, Kameradaten und Trefferflächen in beiden Durchläufen und misst die Leistung mit 4×.
- Bei beiden Steglängen prüft der Test Standplatz, Bohlenstruktur, Pfosten, Laterne und Platz für die Flaschenpost. Hinzu kommen Axt und Hackklotz, der Sitzplatz am Feuer, Windstille nach einer Böe und der Wechsel von Raureif zu Schnee und zurück. Die Prüfungen der fünf Bauzustände, der Kammer bei 0, 1, 50 und 100 %, der sechs Linsenstufen und der Wolldecke nach dem Aufwachen bleiben erhalten.
- `npm run check:graphics -- --quick` lässt die Zeitmessung aus. Der Wechseltest prüft bei ruhender Szene die feinen Bildpunkte, die Wiederholbarkeit jeder Stufe, die Anzahl der Grafikobjekte und den Erhalt der Wolkentextur.
- `npm run check:acceptance` prüft Wetter, Sichtbarkeit, Bedienung und Dauerlauf in 4×. Mit `-- --original` läuft die Prüfung in 1×.
- `npm run check:bedroom` prüft das Schlafzimmer einschließlich Möbeln, Schlaf, Ton und Nachtmodus. `npm run check:watch` folgt den Hinweisen bis zur zweiten Tasse. `npm run check:chapters` prüft Kapitel II bis VI. `npm run check:controls` prüft unter anderem die Werkbank, den Fokus beim Umschalten und die Rückkehr zu 4× nach dem Neuladen.
- Der Grafiktest prüft die Wiederholung der acht Wolken- und Nebeltexturen und die Rückkehr zum gleichen Bild nach einem Wechsel von 4× über 1× zu 4×. Er vergleicht die Glasschichten beider Fenster bei elf Wetteraufnahmen, prüft die Fensteröffnung, blendet jedes der neun Einrichtungsstücke einzeln aus und wieder ein und kontrolliert die zweite Tasse.
- `npm run check:graphics -- --figures` oder `--samples-4x` erneuert die Aufnahmen, Prüfsummen und Messwerte mit dem Präfix `figures-4x`. `--rooms` aktualisiert die Räume und Messwerte, `--terrain --quick` nur die Küste. Die früheren Bildreihen einschließlich `weather-4x-` und `before-figures-4x-` bleiben erhalten.
- Die erstmalige Aufnahme mit `--baseline` verlangt ein noch nicht vorhandenes Zielverzeichnis und kann diesen Bestand daher nicht überschreiben.

Bei abweichender Chrome-Version kann die PNG-Kodierung abweichen. Unterschiede vor einer Neuaufnahme überprüfen.
