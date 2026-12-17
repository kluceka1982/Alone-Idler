# Alone · Grafik-Upgrade

Ergänzung zum [Spielkonzept](Alone-Konzept.md) und zu [Wetter und Atmosphäre](Alone-Wetter-und-Atmosphaere.md) · 18. Dezember 2026

Grundlage des Plans ist Version 0.20.3. Die Auflösungen und Arbeitsanteile sind Vorschläge für die Erprobung.

**Stand 0.20.9 · Etappen 1 bis 3.** Der [Bildvergleich](../checks/graphics/vergleich.html) zeigt die Gebäude, den Schreibtisch und das Bett in 1× bis 4×. Die neue 4×-Ansicht umfasst den ganzen Turm, das Wohnhaus und alle Bauzustände des Gartens und des Gewächshauses. Zusätzliche Aufnahmen zeigen die Gebäude bei wechselndem Wetter und erloschenem Feuer. Unter „Spielmenü → Einstellungen → Grafikprobe“ gilt die gewählte Auflösung bis zum Neuladen. [Messwerte und Prüfablauf](../checks/graphics/README.md) dokumentieren die Grundlage für die nächste Etappe.

## 1. Das Zielbild

Vom Steg aus fällt das warme Licht der Laternen über die Kanten der nassen Stufen. Oben in der Stube glänzt der Messingfuß der Öllampe. Hinter den Fenstersprossen läuft derselbe Schauer über die See, den der Wärter eben noch draußen erlebt hat.

**Alone soll wie eine detailreiche Pixel-Art-Illustration wirken, in der Wetter, Licht und das Leben auf der Insel ihren eigenen Rhythmus behalten.** Die Vorlagen bestimmen Perspektive, Materialwirkung und Stimmung. Was zu sehen ist, bestimmen weiterhin Tageszeit, Wetter, Ausbau und Geschichte.

### Draußen am Turm

![Der Leuchtturm über dem Steg mit erleuchtetem Gewächshaus, Brandung und Felsbogen](Alone-16bit.png)

Der Blick führt vom Wärter mit seiner Angel auf dem Steg über die beleuchteten Stufen zum Turm rechts der Mitte. Links bleibt Raum für die See, den Felsbogen und die Signale. Der Waldweg verschwindet zwischen den Kiefern.

| Bereich | Geplante Gestaltung |
| --- | --- |
| Leuchtturm | Verwitterte Mauersteine, Risse, gebrochener roter Anstrich, tiefe Fensternischen, feine Metallgeländer und segmentiertes Kupferdach |
| Wohnhaus | Einzelne Schindeln, Schornsteine, Fensterläden, Efeu und kleine Gebrauchsspuren an der Tür |
| Gewächshaus | Feine Glasstreben, erkennbare Pflanzen und warmes Innenlicht im fertig gebauten Zustand |
| Klippen und Wege | Schräg geschichteter Fels, Moos, Grasbüschel, Stützmauern, Steinstufen und Holzzäune |
| Wald | Unterschiedlich gewachsene Kiefern mit windgeprägten Kronen und gestaffelten Silhouetten |
| Steg | Verwitterte Bretter, Pfosten, Seile, Metallbeschläge, Fässer und Reusen |
| Meer und Himmel | Gebrochene Lichtspuren, schäumende Wellenkämme, gestaffelte Wolkenbänke und Tiefe im Nebel |
| Wärter | Lesbare Körperhaltung, Falten im gelben Mantel, erkennbare Hände, Stiefel und Angel |

### In der Wärterstube

![Die Wärterstube mit Ofen, Katze, Schreibtisch und Blick durch das verregnete Fenster](Turm-16bit.png)

Ofen und Öllampe bilden zwei warme Lichtinseln. Dazwischen bleibt der Blick durch das große Fenster frei. Die Katze hebt sich als dunkle Silhouette vor dem kühlen Licht der See ab.

| Bereich | Geplante Gestaltung |
| --- | --- |
| Wände und Decke | Unregelmäßige Natursteine, tiefe Fugen, Holzbalken und fein beleuchtete Kanten |
| Fenster | Schlanke Rahmen, Glasreflexe und plastische Sprossen vor der bewegten See |
| Schreibtisch | Holzmaserung, Schubladen, Messinggriffe, aufgeschlagene Buchseiten und Karten |
| Ofen und Öllampe | Gusseisen, Kupferkessel, Glut, Glaskörper, Messingfuß und flackerndes Licht auf nahen Flächen |
| Regale und Wände | Individuelle Buchrücken, Flaschen, Pflanzen, Kräuter, Seekarten und nautische Instrumente |
| Katze und Textilien | Feine Fellkonturen an Ohren und Schwanz, gewebte Muster, Fransen und Stofffalten |
| Wendeltreppe | Plastische Stufen, Geländer und metallische Reflexe |

Das Schlafzimmer übernimmt dieselben Materialien und Lichtregeln. Vorhandene Möbel, hergestellte Stücke und Erinnerungsgegenstände bleiben an ihre Freischaltung und die gewählte Einrichtung gebunden.

## 2. Gemeinsamer Grafikstil

| Motiv | Farbwelt |
| --- | --- |
| Nachthimmel und Schatten | Tiefes Marineblau, kühles Schieferblau und dunkles Blaugrau |
| Meer | Petrol, Stahlblau und gedämpftes Türkis |
| Stein und Putz | Entsättigtes Grau, Sandstein und gebrochenes Weiß |
| Holz und Metall | Walnussbraun, Gusseisen, verwittertes Kupfer und Messing |
| Vegetation | Tannengrün und gedämpftes Moosgrün |
| Licht | Bernstein, Honiggelb und warmes Cremeweiß |

Klare Silhouetten und wenige gezielte Lichtkanten halten die Objekte auch im Hochformat erkennbar. Im Vordergrund dürfen einzelne Fasern, Fugen und Beschläge sichtbar sein. In der Ferne genügen größere Farbflächen. Ruhige Bereiche um Signale und anklickbare Gegenstände erleichtern die Orientierung.

Die Abendstimmung der Vorlagen entsteht aus der Beleuchtung. Für jede Materialprobe sind auch ein heller Sommertag, dichter Nebel und Schnee zu prüfen. Ein erloschenes Leuchtfeuer darf keinen fest eingezeichneten Schein hinterlassen.

## 3. Technische Grundlage

PixiJS, die vorhandenen Zeichenflächen und die Reihenfolge der Ebenen bleiben erhalten. Die Spieluhr liefert weiterhin den Zustand der Welt. Die Grafik stellt diesen Zustand dar.

- **Handgezeichnete Pixelgrafiken** eignen sich für Gebäude, Möbel, Instrumente und Figuren mit charakteristischen Konturen.
- **Prozedural gezeichnete Strukturen** geben Felsen, Pflanzen, Wolken und Wellen natürliche Unterschiede. Gleiche Ausgangswerte sollen reproduzierbare Bilder ergeben.
- **Dynamische Ebenen** tragen Licht, Schatten, Wetter, Spiegelungen und Bewegung. Unveränderte Flächen werden zwischengespeichert und bei relevanten Zustandswechseln neu gezeichnet.

### Zeichenauflösung erproben

Im üblichen Desktopformat beträgt die logische Höhe der Szene rund 284 Pixel. Die Darstellung soll feinere Details erlauben, während Weltkoordinaten, Ausschnitt und Bedienflächen gleich bleiben.

| Versuch | Zeichenhöhe im üblichen Desktopformat | Zweck |
| --- | ---: | --- |
| 1× | 284 px | Bestehende Darstellung für Vergleich und Rückkehr |
| 2× | 568 px | Erster Prototyp an Turm und Schreibtisch |
| 3× | 852 px | Optionaler Vergleich bei ausreichenden Leistungsreserven |
| 4× | 1136 px | Detailprobe für die Bogenfenster, den Schreibtisch und das Bett |

Vierfache Breite und Höhe ergeben sechzehnmal so viele Bildpunkte pro Fläche. Die zusätzlichen Details der drei Proben müssen nach der endgültigen Skalierung sichtbar bleiben. Für das Hochformat gilt weiterhin die bestehende responsive Berechnung.

### Besonders empfindliche Stellen

| Bereich im Projekt | Zu erhaltende Eigenschaft |
| --- | --- |
| `src/sceneFrame.js`, `src/art/anchors.js`, `src/view.js` | Kamera, Horizont, Tür, Felsbogen, Lichtquelle und Trefferflächen bleiben bei jeder Größe deckungsgleich. |
| `src/scene.js`, `src/layers.js` | Der Lichtkegel wechselt vor und hinter die Galerie. Stube und Schlafzimmer zeigen durch transparente Öffnungen dieselbe Außenwelt. |
| `src/layers.js`, Funktion `inSight` | Die Sichtprüfung wertet tatsächlich sichtbare Bildpunkte aus. Höher aufgelöste Texturen müssen für die Prüfung korrekt auf das logische Raster abgebildet werden. |
| `src/art/island.js`, `src/art/motion.js` | Silhouetten, Schneedecke, Schatten, Spiegelungen und Wasserlinie passen auch nach einem Ausbau zusammen. |

Neue Zweige, Sprossen oder Verzierungen können einen Hinweis verdecken. Deshalb für jede betroffene Entdeckung einen sichtbaren und einen verdeckten Fall prüfen. Ein Fund soll im selben Moment wie bisher möglich sein.

## 4. Umsetzung in neun Etappen

Die Arbeitsanteile dienen der ersten Planung. Nach dem Prototyp werden sie anhand von Bildqualität, Zeichenzeit und Speicherverbrauch überprüft.

| Etappe | Anteil | Risiko |
| --- | ---: | --- |
| 1. Ausgangsstand sichern | 5 % | Sehr gering |
| 2. Grafikgrundlage und Prototyp | 15 % | Mittel |
| 3. Leuchtturm und Gebäude | 12 % | Gering bis mittel |
| 4. Landschaft und Steg | 15 % | Mittel |
| 5. Wärterstube und Schlafzimmer | 18 % | Mittel |
| 6. Beleuchtung und Schatten | 12 % | Mittel bis erhöht |
| 7. Meer, Himmel und Wetter | 10 % | Erhöht |
| 8. Figuren, Tiere und Bedienoberfläche | 8 % | Gering bis mittel |
| 9. Optimierung und Abnahme | 5 % | Gering |

### 1. Ausgangsstand sichern

Vor der ersten Grafikänderung vorhandene Arbeiten sichern und einen wiederherstellbaren Stand festhalten. Für alle drei Ansichten aktuelle Bilder auf Desktop und im Hochformat aufnehmen. Spielzeit, Wetter, Ausbaustand, Kameraposition und Animationszeit je Aufnahme dokumentieren. Die historischen Bilder in `checks/` bleiben erhalten.

**Abnahme.** Die Ausgangsbilder lassen sich wiederholen. Testergebnisse, Bildrate und Speicherverbrauch sind für spätere Vergleiche dokumentiert.

### 2. Grafikgrundlage und Prototyp

In `src/art/pixels.js` und der Szenenausgabe eine separat zuschaltbare Probe entwickeln. Farbpaletten und wiederverwendbare Zeichenfunktionen für Stein, Holz, Glas, Metall und Vegetation vorbereiten.

1. Am Turm einen Abschnitt aus Mauerwerk, Fensternische und Lichtkante ausarbeiten.
2. In der Stube Tischplatte, aufgeschlagenes Buch und Öllampe ausarbeiten.
3. Beide Ausschnitte bei identischem Spielzustand in alter und neuer Auflösung sowie neben der jeweiligen Vorlage vergleichen.

**Abnahme.** Materialdetails bleiben bei normaler Größe erkennbar. Licht, Trefferflächen und Sichtprüfung stimmen überein. Bei zu hoher Last zunächst die betroffenen Flächen verkleinern oder besser zwischenspeichern. Erst danach die Auflösung für weitere Bereiche wählen.

### 3. Leuchtturm und Gebäude

In `buildings.js`, `garden.js` und `island.js` zuerst Turm und Laternenkammer, danach Wohnhaus, Garten und Gewächshaus ausarbeiten. Fassaden, Glas und beleuchtete Flächen getrennt halten.

**Abnahme.** Alle Bauzustände erscheinen zum richtigen Zeitpunkt. Tür, Rauch, Galerie, Lichtstrahl und Reflexionen bleiben ausgerichtet. Bei leerer Lampe erlöschen die zugehörigen Lichteffekte.

### 4. Landschaft und Steg

In `island.js`, `coast.js`, `seasons.js` und `winter.js` Felsflächen, Waldstaffelung, Stufen und Steg überarbeiten. Kleine Gegenstände dort platzieren, wo sie weder Bewegungsabläufe noch Hinweise verdecken.

**Abnahme.** Kurzer und verlängerter Steg funktionieren. Wärter, Angel, Holzfällerstelle und Lagerfeuer bleiben am richtigen Ort. Wind, Frost und Schnee folgen den neuen Konturen.

### 5. Wärterstube und Schlafzimmer

In `study.js`, `interior.js`, `furnishings.js`, `bedroom.js` und `bedroomWall.js` zuerst die Raumhülle, dann Möbel, Textilien und persönliche Gegenstände gestalten. Die Fenster frei halten und jede einstellbare Dekoration einzeln prüfen.

**Abnahme.** Durch beide Fenster bleibt das aktuelle Wetter sichtbar. Regentropfen und Eisblumen passen zu den Scheiben. Buch, Fernrohr, Karte, Werkbank, Katze und zweite Tasse bleiben erreichbar, sobald die Geschichte sie vorsieht. Raumwechsel, Schlafen und Aufwachen funktionieren.

### 6. Beleuchtung und Schatten

In `studyLight.js`, `interior.js`, `motion.js` und `buildings.js` das Licht auf angrenzende Oberflächen übertragen. Draußen trifft es auf nasse Bretter, Mauern und Stufen. Drinnen wandern warme Reflexe über Buchseiten, Glas und Metall. Kontaktschatten geben Möbeln Halt auf dem Boden.

**Abnahme.** Sonnenstand, Mondphase, Wetter und die tatsächlichen Lichtquellen bestimmen die Helligkeit. Eine volle Umdrehung des Leuchtfeuers bei unterschiedlichen Linsenstufen prüfen, einschließlich Nebelschein und Spiegelung.

### 7. Meer, Himmel und Wetter

In `weather.js`, `motion.js`, `particles.js`, `glass.js`, `squall.js` und `winter.js` ausschließlich die Darstellung verfeinern. Wolken plastischer staffeln, Nebelübergänge abstufen, Wellenkämme und Gischt auflösen. Regen in allen Tiefenebenen, Wasser auf den Scheiben, Gewitterlicht, abtropfende Dächer und Schneeränder aufeinander abstimmen.

**Abnahme.** Bei gleicher Inselzeit stimmen Wetterwerte und Übergänge mit dem Ausgangsstand überein. Die Wolken ziehen ohne sichtbare Nähte. Die automatische Anpassung der Partikeldichte und die Einstellungen für Bewegung und Blitze bleiben wirksam.

### 8. Figuren, Tiere und Bedienoberfläche

Die Körperhaltung des Wärters beim Angeln, Holzhacken und Warten der Lampe verfeinern. Katze, Möwen und Schiffe im gleichen Maßstab gestalten. Danach Schriftzug, Linien, Symbole, Fortschrittsanzeigen, Logbuch, Ausbau und Einstellungen mit dezenten Goldtönen, cremefarbener Schrift und dunklen Flächen vereinheitlichen.

**Abnahme.** Tätigkeiten dauern gleich lang und die Katze reagiert wie bisher. Alle vorhandenen Funktionen bleiben mit Maus, Touch und Tastatur erreichbar. Große Vorratszahlen, lange Texte und Tastaturfokus sind auch auf schmalen Geräten lesbar.

### 9. Optimierung und Abnahme

Unnötige Neuzeichnungen entfernen, Speicher nach Raumwechseln messen und den Dauerlauf wiederholen. Desktop, Hochformat und Querformat mit dem Ausgangsstand vergleichen. Abweichungen einzeln prüfen und erst danach neue Bildprüfsummen übernehmen.

**Abnahme.** Die folgenden Funktions- und Leistungsziele sind erfüllt. Bis dahin bleibt die bisherige Darstellung wiederherstellbar. Bei einem Fehler nur die betroffene Grafikänderung zurücknehmen und mit demselben Spielstand erneut prüfen.

## 5. Was unverändert bleiben muss

| Bereich | Vergleich mit dem Ausgangsstand |
| --- | --- |
| Spielrechnung und Spielstände | Gleiche Erträge, Kosten, Kapazitäten, Tätigkeitszeiten und Offline-Fortschritte. Vorhandene Spielstände laden und erneut speichern. |
| Inselzeit und Wetter | Gleiche Tageszeiten, Gezeiten, Jahreszeiten, Mondphasen, Wetterverläufe und Intensitäten. |
| Leuchtturm | Gleiche Rotation, Leuchtkraft, Linsenwirkung und Wechsel zwischen den Zeichenebenen. |
| Geschichte und Entdeckungen | Alle Kapitel, Signale, seltenen Erscheinungen und Hinweise bleiben unter denselben Bedingungen sichtbar und erreichbar. |
| Bewohner und Einrichtung | Verhalten der Katze, Werkbank, Freischaltungen, Möbel und Dekorationen bleiben erhalten. |
| Ton und Bedienung | Musik, Umgebungsgeräusche, Effekte, Tastatur, Maus, Touch, reduzierte Bewegung und abschaltbare Blitze bleiben erhalten. |

## 6. Prüfplan

Für jeden Schritt die unmittelbar betroffenen Fälle wiederholen. Vor der Freigabe alle Bereiche zusammen prüfen. Besonders wichtig sind Wechsel während eines laufenden Effekts, etwa der Gang vom regennassen Steg in die Stube.

| Merkmal | Prüffälle |
| --- | --- |
| Licht und Zeit | Morgen, Mittag, Abend, Nacht und verschiedene Mondphasen |
| Wetter | Klar, bewölkt, Nebel, Nieselregen, Regen, Sturm, Gewitter, Schnee und die Zeit nach dem Niederschlag |
| Jahreszeit | Frühling, Sommer, Herbst, Winter und Übergänge |
| Leuchtfeuer | 0 %, 1 %, 50 %, 100 % sowie alle Linsenstufen |
| Ausbau | Anfangszustand, Baustellen, Garten, Gewächshaus, beide Steglängen und vollständiger Ausbau |
| Tätigkeiten | Angeln, Holz sammeln, Wartung, Ruhe, Schlafen und Aufwachen |
| Räume | Küste, Wärterstube und Schlafzimmer, jeweils mit Wechsel und Neuladen |
| Bewegung | Ein und aus, Blitze separat abschalten, Kamera bewegen und Bildausschnitt verschieben |
| Zoom an der Küste | 100 %, 125 % und 150 % |
| Geräte | Desktop, Tablet, Smartphone, Hoch- und Querformat |

### Automatisierte Prüfungen

Die [Dokumentation der Browserprüfungen](../checks/README.md) beschreibt die Vergleichsbilder, die Messverfahren und die Dauerläufe. Vor der Überarbeitung und zur Schlussabnahme dieselben Bedingungen verwenden.

```sh
npm test
npm run build
npm run check:scene
npm run check:bedroom
npm run check:controls
npm run check:watch
npm run check:chapters
npm run check:acceptance
npm run check:realtime
```

Geänderte Grafik führt erwartungsgemäß zu abweichenden Bildprüfsummen. Vor jeder Aktualisierung die alten und neuen Bilder bei gleichem Spielzustand nebeneinander prüfen. Die funktionalen Prüfungen bleiben unabhängig davon bestehen.

### Leistungsziele

- Die Begrenzung auf 24 Bilder pro Sekunde beibehalten und im Leistungstest durchschnittlich mindestens 23 Bilder pro Sekunde erreichen.
- Auch bei Regen, Schnee und Gewitter flüssige Bedienung erhalten. Bei vergleichbarer Last prüfen, ob die bisherige Partikeldichte erreicht wird.
- Bei wiederholten Raumwechseln auf wachsenden Speicherverbrauch, zusätzliche Grafikobjekte und mehrfach laufende Animationen prüfen.
- Die mobile Emulation nach Möglichkeit um einen Test auf einem echten Telefon ergänzen. Gerät, Browser, Drehung des Bildschirms und Rückkehr aus dem Hintergrund dokumentieren.

**Der erste Meilenstein ist erreicht**, wenn sich die beiden beleuchteten Ausschnitte von Turm und Schreibtisch bei identischer Inselzeit mit dem bisherigen Spiel vergleichen lassen. Ihre Bildqualität und die gemessene Leistung entscheiden über die weitere Umsetzung.
