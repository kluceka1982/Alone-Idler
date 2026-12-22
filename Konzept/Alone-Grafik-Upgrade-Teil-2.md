# Alone · Grafiküberarbeitung II

Konzept und Bildprüfung zur Spielversion 0.36.0 · [Bildbericht mit 35 Aufnahmen](Alone-Grafik-Upgrade-Teil-2.html)

## Stand nach der Nachprüfung in 0.36.3

Die folgenden Bildbefunde im Konzept zeigen den Ausgangszustand. In 0.36.2 wurden die fünf großen Überdeckungen beseitigt, die Raumwechsel neu angeordnet und die Innenräume auf gemeinsames Wetter und Licht abgestimmt. Die Nachprüfung hat weitere Probleme bei Zwischenformaten, Bewegung und Gezeiten ergeben.

| Szene | Bei der Nachprüfung gefunden | Änderung in 0.36.3 |
| --- | --- | --- |
| Küste und Terrassen | Bei 480 × 320 öffnete ein Tipp auf die Turmtür die Freizeit unter dem Vordach. Bei annähernd quadratischen Fenstern stießen Waldweg und Hängematte zusammen. | Tür und Vordach teilen sich eine feste Grenze. Die Hängematte hat in der mittleren Breite einen eigenen Platz. Gartenstufe, Netz, Tau und Fassreifen sind deutlicher voneinander abgesetzt. |
| Wärterstube | In kurzen Hochformaten schnitten sich die Flächen von Grammophon und Schoner. | Größerer Abstand auf dem Regal, angepasste Trefferflächen und ein kühler Lichtsaum an der Katze auf der Fensterbank. |
| Schlafzimmer | Bei 360 × 480 und 412 × 480 lag der Wollfaden unter dem Status. Bei 1× blieb ein warmer Lichtfleck nach dem Wegräumen der Lampe. | Die tatsächlich gemessene Leistenhöhe bestimmt den freien Boden. Die Messinglampe beleuchtet den Raum nur im aufgestellten Zustand. Beim Schlafen sind auch die Lichtinseln von Ofen, Kerzen und Lichterkette kleiner. |
| Kartenstube | Der zweite Fenstersteg und die Abschattung durch die Tischfüße fehlten im Licht. Die Klickfläche war an einen festen Bildschirmanteil gebunden. | Geteiltes Licht mit weichen Regenübergängen, Schatten an den Tischfüßen, kleine Messingreflexe und eine aus der Tischplatte berechnete Bedienfläche. Die Skizzen passen sich dem Platz über der Lampe an. |
| Obere Klippen | Das Fernrohr stand schon zu Beginn der Öffnung in voller Länge vor der Kuppel. Das Nebelschiff geriet im Hochformat hinter das Glockendach. | Das Rohr fährt mit der Öffnung aus. Der Schiffsweg nutzt die Lücke zwischen Glocke und Sternwarte. Die Hand folgt dem Glockenseil. |
| Kleine Bucht | Die Steine wanderten mit der Tide. Laterne und Riemen überschnitten sich, der Schwimmer übernahm den Höhenunterschied des Stegs. | Der Wellenbrecher bleibt fest. Wasser und Schaum folgen dem Pegel. Hand und Riemen bewegen sich um dieselbe Dolle. Der Schwimmer richtet sich nach dem Boot. |

### Abnahme

- `npm run check:layout` prüft alle sechs Szenen mit voller Einrichtung bei 320 × 568, 360 × 480, 390 × 844, 412 × 480, 480 × 320, 568 × 320, 844 × 390 und 1280 × 800. Für die fünf ursprünglichen Ziele erreichten jeweils 400 von 400 Rasterpunkten das richtige Element bei 100 % Zoom. Zusätzlich wurden Zielmitten nach Zoom und Verschieben sowie direkte Klicks und Touch-Eingaben geprüft.
- Ergänzende Bildproben umfassten die Bilderwand mit null, einer, vier und fünf Skizzen, alle drei Sternbilder mit und ohne Karte, die Kuppel während der Öffnung, Nebel, Hoch- und Niedrigwasser, Lesen, Schlaf und Nachtmodus. Einzelne Animationsphasen wurden für den Vergleich gezielt eingestellt.
- Die Lichtprobe in der Kartenstube bei Regen und 4× erreichte über 120 Bildintervalle im lokalen Chrome 23,77 Bilder pro Sekunde bei 1280 × 800 und 23,74 bei 390 × 844. Die Begrenzung lag bei 24. Diese Messung beschreibt den Testrechner. Smartphoneformate und Touch wurden emuliert.
- **Optional geblieben** ist der Vergleich mit einem GPU-Shader. Das Spiel nutzt den Canvas-Renderer. Vier Helligkeitsstufen auf den Messingteilen lassen sich direkt dort zeichnen. Eine Shaderleistung lässt sich aus dieser Messung nicht ableiten.

## Entscheidungen

- Warme Lichtinseln und kühles Fensterlicht mit klaren Pixelkanten. Die Kartenstube dient als erste Probe.
- Raumwechsel auf kleinen Bildschirmen über die schmale Reihe „Karten“, „Schlafen“ und „Steg“ unter dem Bild. Der mittlere Knopf führt ins Schlafzimmer. Die Schlafaktion bleibt separat.
- Bei der Sternbeobachtung erscheint der Wärter als kleine Silhouette am Okular in der offenen Kuppel.

## Zuerst die Bedienung freilegen

Auf der voll ausgebauten Insel liegen Anzeigen vor mehreren anklickbaren Zielen. Die Prüfpunkte wurden gleichmäßig in einem Raster von 20 × 20 über jede vorgesehene Trefferfläche verteilt. Die Zahlen beschreiben den Anteil der Punkte, an denen das richtige Element oben lag. Die Zielmitte wurde zusätzlich per emuliertem Fingertipp geprüft.

| Ziel bei 568 × 320 | Erreichte Punkte | Überlagerung |
| --- | ---: | --- |
| Wegweiser zu den Klippen | 0 von 400 | Vorratsanzeige |
| Katzenkorb | 0 von 400 | Schlafleiste und Schlaftaste |
| Stubenofen | 60 von 400 | Kartenstube und Schlafzimmer |
| Werkbank | 160 von 400 | Rückweg zum Steg |
| Grammophon | 180 von 400 | Kalender |

Auch bei 320 × 568 und 844 × 390 öffnete ein Tipp auf die Ofenmitte die Kartenstube. Bei 390 × 844 blieb die Mitte erreichbar, die untere Fläche war teilweise verdeckt.

Erst die tatsächlichen Abmessungen von Datum, Vorräten, Navigation und Meldungen bestimmen. Aus dem verbleibenden Platz die Bildausschnitte ableiten. Objekt und Trefferfläche erhalten denselben Bezugspunkt. Im Diorama darf die Szene den frei gewordenen Platz nutzen.

## Szenen im Einzelnen

### 1. Kartenstube

Das Fenster erzählt vom Wetter, die Lampe führt den Blick zur Karte.

**Bildbefund.** Tag 754, 14 Uhr. Draußen regnet es, hier stehen Sonne und Lichtkeil unverändert im Fenster.

- **Fenster und Raum trennen.** Holzwand, Tisch und Regal als ruhige Grundfläche behalten. Den Ausblick mit derselben Tageszeit, Mondphase, Bewölkung, Niederschlagsart und Sichtweite wie in der Wärterstube zeichnen. Der seitliche Blick aufs Meer darf eigenständig bleiben. Tropfen und Frost auf die vier Scheiben begrenzen.
- **Licht auf die Fläche setzen.** Ein kühles, durch die Sprossen geteiltes Fensterlicht wandert über die Dielen. Hinter den Tischbeinen bricht es ab. Bei Regen verliert es seine harte Kontur. Die Öllampe rechts legt einen warmen Fleck auf den Kartenrand. Die Zirkelspitzen werfen zwei kurze Schatten nach links.
- **Die Wand dem Format anpassen.** Im hohen Bild die Bilderleisten nach oben rücken und vom Tisch lösen. Im flachen Bild erst den freien Bereich unter Datum und Vorräten ermitteln, dann beide Reihen darin anordnen. Das Blatt selbst erhält keinen Leuchteffekt. Leere Plätze bleiben als Aufhängungen sichtbar.
- **Material mit wenigen Pixeln zeigen.** Eine helle Falzkante am Papier, eine dunkle Rolle innen, ein abgewetzter Messinggriff und schmale Schatten unter den Regalböden geben Tiefe. Ein matter, gebrochener Reflex am Globus reicht.

**Abnahme.** Bei demselben Schauer beide Stuben wechseln. Regenrichtung und Helligkeit müssen zusammenpassen. Mit null, einer, vier und fünf Skizzen bleiben alle belegten Rahmen vollständig sichtbar und der Kartentisch bedienbar.

*src/art/chartroom.js · src/art/glass.js · src/art/studyLight.js · src/scene.js*

### 2. Obere Klippen

Ein Blick vom Weg zur Glocke, dann hinauf zum Fernrohr.

**Bildbefund.** Tag 852, 02 Uhr. Hinter der Datumsleiste fehlen die oberen Punkte des Ankers. Das ist ein Bildkonflikt, obwohl beide Schaltflächen unten erreichbar sind.

- **Himmel freihalten.** Für jede Figur erst die Außenmaße aller Sterne samt Schein berechnen. Sternbild und kleine Sternenkarte getrennt in freie Himmelsbereiche legen. Zuerst verschieben, bei Bedarf proportional verkleinern. Die Form und die Reihenfolge der Punkte bleiben erhalten.
- **Wärter ans Okular setzen.** Beim Öffnen der Kuppel erscheint eine kleine Profilfigur am hinteren Fernrohrende. Das Auge liegt am Okular, die Mütze hebt sich gegen den Himmel ab. Eine Hand ruht am Stellrad. Die vordere Kuppellippe verdeckt die Beine. Ein schmaler warmer Saum trennt den Kopf vom dunklen Innenraum. Die Sitzfigur draußen entfällt für diese Tätigkeit.
- **Hang und Ferne staffeln.** Den Turm etwas aus der Kontur des Felsbogens lösen. Am Weg zwei ausgewaschene Stufen und kurze Schatten unter den Steinen ergänzen. Gras in unterschiedlich große Gruppen setzen. Am Kupferdach nur wenige grünliche Falze und eine Lichtkante am geöffneten Spalt.
- **Nebel als Bühne erhalten.** Das Segel mit dem roten Zeichen braucht eine ruhige Wasserfläche. Bei einer Ankunft die kurze Rückkehrmeldung am unteren Rand zusammenfassen. Kein neuer Effekt darf Segel, Glocke oder Kopf verdecken.

**Abnahme.** Alle Sternbilder mit und ohne Vergleichskarte bei 568 × 320 und 844 × 390 prüfen. Eine einzige Figur muss bei geschlossener, halb geöffneter und offener Kuppel plausibel sitzen. Bei ausgeschalteter Bewegung direkt die Endpose zeigen.

*src/art/cliffs.js · skyWatch, observatory, drawCliffs · src/style.css*

### 3. Kleine Bucht

Das Bootshaus steht nah am Wasser. Der Turm bleibt in der Ferne sichtbar.

**Bildbefund.** Der Vorratsrahmen verschluckt Dach und Leuchtfeuer des entfernten Turms. Der Schaft endet direkt am Rahmen.

- **Das Kap als Einheit verschieben.** Im Querformat die ganze Landzunge samt Haus, Turm, Galerie und Lichtursprung so versetzen, dass die Laterne unterhalb oder links der Vorräte steht. Dabei die Dachkante des Bootshauses freihalten. Mit ausgeschaltetem Feuer prüfen.
- **Wasser am Wellenbrecher beruhigen.** Den sichtbaren Rand der geschützten Fläche in schmale, versetzte Wellenstreifen auflösen. Außen helle, kurze Schaumkämme an einzelnen Steinen, innen wenige lange Reflexe. Abstand und Höhe an die Wasserlinie bei Ebbe und Flut binden.
- **Figuren im Halbdunkel lesbar halten.** Nur die zur Laterne gewandte Schulter, Mützenkante und Hand aufhellen. Im Tor einen ruhigen Halbschatten hinter dem Kopf lassen. Bei der Ausfahrt bleibt der Rumpf vor dem Unterkörper, die Hand vor dem Riemen.
- **Material nach Entfernung ordnen.** Salzränder um die Pfähle, zwei nasse Bohlenenden und eine abgenutzte Kante am Tor genügen. Die Tannen am Kap bekommen unregelmäßige Astgruppen und kühlere Konturen. Den Himmel und das Wasser links freihalten.

**Abnahme.** Boot im Tor, Ablegen, Rudern, Angeln und Aufenthalt auf dem Wellenbrecher bei beiden Wasserständen prüfen. Weder der Lampenschein noch der Wellenbrecher dürfen Hand, Kopf oder Schnur verdecken.

*src/art/bay.js · cape, boathouse, breakwater, drawBay · src/sceneFrame.js*

### 4. Küste und Terrassen

Der Leuchtturm bleibt das erste, der bewohnte Hang das zweite Motiv.

**Bildbefund.** Der Wegweiser liegt vollständig hinter den Vorräten. Die Markierung zeigt seine gemessene Trefferfläche.

- **Wegweiser sichtbar verankern.** Die Anzeige der Vorräte auf flachen Bildschirmen kompakter setzen. Falls der Platz weiterhin fehlt, Wegweiser und Trefferfläche gemeinsam näher an die Kehre setzen. Die Hängematte braucht einen eigenen freien Bereich zwischen den Stämmen.
- **Den Hang gliedern.** Die Laube durch eine schmale Schattenfuge vom Gewächshaus lösen. Bienenstock, Kräuter und Mauer als zusammenhängende Gartenstufe lesen lassen. Am Anleger Netz, Tau und Fässer über Material und Helligkeit unterscheiden.
- **Erprobte Tiefenwirkung bewahren.** Die Staffelung am Steg beibehalten. Pfosten und Seil dürfen vor Stiefeln liegen. Kopf, Hände und Angel bleiben in den Ruheposen sichtbar. Bei voller Bebauung Rauch hinter den Wegweiser führen.

**Abnahme.** Leere Insel, Bauphasen und Vollausbau mit und ohne Hängematte bei 100 % sowie nach Zoom und Verschieben vergleichen. Direkter Tipp auf Pfeil, Waldweg, Laube und Matte muss jeweils das erwartete Ziel treffen.

*src/art/terrace.js · src/art/anchors.js · src/art/construction.js · src/view.js*

### 5. Wärterstube

Der Ofen bleibt erreichbar. Die Katze behält ihre dunkle Kontur vor der See.

**Bildbefund.** Grammophon, Ofen und Werkbank. Beim Tippen in die Mitte reagieren Kalender, Kartenstube und Rückweg zum Steg.

- **Raumwechsel unter das Bild legen.** Auf kleinen und flachen Displays eine eigene schmale Reihe mit „Karten“, „Schlafen“ und „Steg“ zwischen Bild und Bedienleiste reservieren. „Schlafen“ öffnet das Schlafzimmer. Erst die dortige Aktion startet den Schlaf. „Karten“ erscheint nach Freischaltung.
- **Oben Platz für das Regal lassen.** Bei knapper Höhe Datum und Saison kürzer anordnen und die Position der interaktiven Regalfächer an der tatsächlich freien Fläche ausrichten. Nach dem Einfügen der Raumleiste alle Positionen neu messen, da sich die Bildhöhe ändert.
- **Bestehendes Licht verfeinern.** Der Ofen wärmt die Unterkante des Kessels und die nahen Dielen. Die Öllampe setzt einen kleinen Reflex an Tasse und Buchschnitt. Den breiten gelben Schleier über der Schrift zurücknehmen. Eine kühle Kante bleibt an der Fensterseite der Katze.

**Abnahme.** Ofen, Werkbank, Grammophon, Schoner und Staffelei mit Maus und Touch bedienen. Fensterhinweis und Freizeit am Fenster separat auslösen. Die drei grünen Punkte müssen bei Regen und Nacht sichtbar bleiben, wenn die Spielszene sie zeigt.

*src/art/interior.js · src/art/studyLight.js · src/view.js · src/style.css*

### 6. Schlafzimmer

Die hellste Stelle liegt dort, wo der Wärter liest.

**Bildbefund.** Die Statusleiste verdeckt den ganzen Korb und den unteren Teil des Schaukelstuhls.

- **Platz am Boden sichern.** Im flachen Querformat Status und Schlafaktionen in einem eigenen Bereich unterhalb der Szene anordnen. Korb und Stuhlkufen am verbleibenden sichtbaren Boden ausrichten. Die Rückkehrmeldung bei wenig Höhe auf eine kurze Zeile mit aufklappbaren Details begrenzen.
- **Die Lichtquellen gewichten.** Beim Lesen führt die Messinglampe, der Ofen bleibt als Gegenpol sichtbar. Kerzen und Lichterkette erhalten kleine Lichtkerne. Im Schlaf die beleuchteten Flächen enger fassen. Wird die Lampe weggeräumt, muss auch ihr Licht verschwinden.
- **Textilien statt weiterer Möbel.** Eine kühle Falte an der Bettdecke, wenige warme Fäden an der Sesselkante und kurze Schatten unter den Stuhlkufen. Am Korb die hintere Flechtkante hinter der Katze und die vordere vor ihren Pfoten zeichnen.

**Abnahme.** Leeres und voll eingerichtetes Zimmer, Nachtmodus, Schlaf, Lesen, Katze im Korb und auf dem Sessel vergleichen. Auch im Querformat müssen Korb, Wolle und Stuhl vollständig erreichbar sein.

*src/art/bedroom.js · src/art/studyLight.js · src/art/lighting.js · src/view.js*

## Lichtprobe und Reihenfolge

1. **Bedienung freilegen.** Für die fünf Hauptkonflikte als Abnahmeziel die freie Mitte und mindestens 90 % erreichbare Prüfpunkte vorsehen. Wo ein Hinweis innerhalb einer anderen Fläche liegt, beide Funktionen separat testen. Die Kamera nach dem Drehen des Geräts erneut prüfen.
2. **Neue Szenen einpassen.** Sternbild, Sternenkarte, Turmspitze und Bilderwand außerhalb der Anzeigen halten. Die Figur zum Fernrohr setzen.
3. **Kartenstube erproben.** Bei Tag 754 um 14 Uhr zeigte die Wärterstube Regen, die Kartenstube Sonnenschein. Die bisherige Tag-Nacht-Umschaltung der Kartenstube um kontinuierliches Licht und Wetter aus dem gemeinsamen Szenenzustand ergänzen. Unbewegliche Schatten und Möbel zwischenspeichern. Erst die vorhandenen Lichtebenen aus `studyLight.js` und `lighting.js` nutzen. Optional einen lokalen Pixi-Shader mit drei bis fünf Helligkeitsstufen, pixelgenauer Abtastung und begrenzten Glanzpunkten auf Glas und Metall vergleichen. Schrift, Hinweise und Konturen aussparen. Auf identischer Hardware für 4× mindestens 23 Bilder pro Sekunde im Mittel bei einer Grenze von 24 als Ziel beibehalten. Die Shaderleistung wurde noch nicht gemessen.
4. **Details übernehmen und prüfen.** Nur bewährte Änderungen in die beiden anderen Zimmer übernehmen. Boot, Glocke, Katze und Wärter in Bewegung beobachten. Kamera, reduzierte Bewegung, Licht aus, 1× und 4× erneut prüfen.

## Umfang

Lokale Chrome-Aufnahmen mit isolierten Spielständen. Der Grundvergleich umfasst alle sechs Ansichten bei 1280 × 800, 390 × 844, 320 × 568, 844 × 390 und 568 × 320. Ergänzend wurden Nacht, Regen und Schnee am Desktop, Nacht im kleinen Hochformat und einzelne Spielsituationen geprüft. Die Formate sind emuliert. Die Messwerte gelten für die gezeigten Ausbaustände bei normalem Zoom. Sämtliche Animationsphasen, Gerätemodelle und Möbelkombinationen sind damit nicht abgedeckt.

Die Browserprüfungen für Bauprojekte, Bucht, Klippen, Jahrgänge und Zimmer wurden erfolgreich durchlaufen. Sie prüfen Spielabläufe und ersetzen keine visuelle Kontrolle.
