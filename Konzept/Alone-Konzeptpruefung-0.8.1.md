# Alone · Konzeptprüfung der Schritte 1 bis 9

Geprüft am 17. Dezember 2026 · Spielversion **0.8.1**

Grundlage sind das [Spielkonzept](Alone-Konzept.md), die Entwürfe für [Küste](Alone-16bit.png) und [Wärterstube](Turm-16bit.png), der Quellcode, die vorhandenen Tests und ergänzende Simulationen ab einer neuen Wache.

**Ergebnis:** Die Grundfunktionen aller neun Schritte sind spielbar. Die größten Lücken betreffen den langfristigen Spielverlauf, die Erreichbarkeit zeitgebundener Beobachtungen und die Vielfalt der Entdeckungen. Auch bei Grafik, Klang und Bewegung bleiben Details offen.

## 1. Bewertung der neun Schritte

Die Bewertung berücksichtigt die Abnahmekriterien der einzelnen Schritte und die weiterführenden Ziele des Konzepts. Die genannten Zeiträume sind Richtwerte für Spieltests.

| Schritt | Arbeitspaket | Bewertung | Befund |
| --- | --- | --- | --- |
| 1 | Ausgangszustand und Vergleichsbilder | Erfüllt mit Einschränkung | Referenzbilder, Musterspielstand, vier Lichtkegelrichtungen sowie Zeit- und Speichermessungen liegen vor. Die Mobilmessung lief in der Emulation. |
| 2 | Szenenzeit, Kamera und Tiefenebenen | Erfüllt | Parallaxe, Schatten, Wellen, Licht und Regen sind reproduzierbar. Die Bildvergleiche bestehen. |
| 3 | Außenansicht, Zoom und Bedienleiste | Funktional erfüllt | Nahansicht, drei Zoomstufen, begrenztes Verschieben, Tür und kompakte Leiste funktionieren. Die grafische Ausarbeitung bleibt hinter den Vorlagen zurück. |
| 4 | Vollständiger Abend und Atmosphäre | Weitgehend erfüllt | Fischen, Wind, Wasser, Kiefern, Rauch und Beleuchtung greifen ineinander. Teile der Geräuschkulisse fehlen. |
| 5 | Wärterstube und Katze | Weitgehend erfüllt | Die Stube ist begehbar. Zwanzig Hin- und Rückwege erhalten Fortschritt, Wetter, Zoom und Klang. Tropfen und Verhalten der Katze sind vereinfacht. |
| 6 | Tagebuch, Archiv und erste Rätselkette | Erfüllt | Die erste Wache lässt sich einschließlich der zweiten Tasse mit Speichern und Laden, ohne Ton und bei reduzierter Bewegung durchspielen. Die Navigation weicht vom Konzept ab. |
| 7 | Offline-Berechnung und Wirtschaft | Technisch erfüllt | Migration, acht Stunden Nachholung, Ölvorräte, Lager, Beet und Gewächshaus funktionieren. Nach dem Ausbau fehlen langfristige Ausgaben. |
| 8 | Langzeitspiel und weitere Kapitel | Teilweise erfüllt | Kapitel II bis VI führen zur zweiten Küste. Regelmäßige Kurzbesuche können notwendige Zeitfenster dauerhaft verfehlen. Langfristige Vorhaben fehlen. |
| 9 | Stabilität und Geräteprüfung | Weitgehend erfüllt | Die Browserprüfungen bestehen. Echte Mobilhardware und ein mehrstündiger Echtzeitlauf stehen aus. |

## 2. Offene Punkte nach Spielbereich

### Schritt 3 · Grafik und Gestaltung

Die Bildkomposition entspricht in den Grundzügen den Entwürfen. Im direkten Vergleich zeigen die Vorlagen mehr Details bei Felsen, Vegetation, Mauerwerk, Wasser und Einrichtung. Wolken und Nebelschichten wirken dort räumlicher. Auch die Beleuchtung trennt die einzelnen Ebenen deutlicher.

### Schritt 4 · Atmosphäre und Geräusche

Wind, Brandung, Regen, Feuerknistern, Angelgeräusche, Holzarbeit, Musik und Glockenschlag sind vorhanden. In der [Klangsteuerung](../src/audio.js) fehlen eigenständige Möwenrufe, das Knarren des Stegs und der Holzkonstruktionen, Kesselgeräusche, Schnurren und längere bewusste Musikpausen. Das Zusammenspiel von Lichtkegel, Nebel und Wasser kann stärker ausgearbeitet werden.

### Schritt 5 · Wärterstube und Katze

Fenster, Feuer, Tee, Schreibtisch, Fernrohr und die animierte Katze funktionieren. Die [Regentropfen am Glas](../src/art/interior.js) laufen mit kurzen Spuren ab. Sie sammeln und vereinigen sich bisher nicht. Die [Katze](../src/art/cat.js) folgt einer festen Route. Wetter und Tageszeit beeinflussen hauptsächlich ihre Aufenthaltsdauer. Offen sind eine eigenständigere Platzwahl, gelegentliche rätselhafte Blicke außerhalb der ersten Geschichte, zusätzliche Schlafplätze und eine langfristig veränderbare Einrichtung.

### Schritt 6 · Aufzeichnungen

Die Inselchronik öffnet sich über die Versionsnummer. Das Konzept sieht zusätzlich einen gemeinsamen Zugang über „Logbuch“ vor. Die Trennung war laut [Inselchronik](../src/releases.js) eine bewusste frühere Entscheidung. Das [Archiv](../src/journal.js) zeigt Fundort und Bedingungen an. Filtern lässt es sich bisher nur nach Fundkategorie.

### Schritt 7 · Wirtschaft nach dem Ausbau

Die [Wirtschaftssimulation](../checks/economy.md) wurde mit der geprüften Version erneut ausgeführt. Die Ausbaupfade ergeben folgende Werte, auf ganze Stunden gerundet.

| Fortschritt | Stündliche Besuche | Besuche alle acht Stunden |
| --- | ---: | ---: |
| Gartenbeet fertig | 22 h | 58 h |
| Gewächshaus fertig | 70 h | 136 h |
| Letzte Lagerstufe erreicht | 70 h | 136 h |
| Leerlauf nach 2.500 h | 2.446 h | 2.447 h |

Leerlauf bezeichnet die Zeit ohne aktive Arbeitsaufgabe. Er kann sich mit Beobachtungen und anderen Tätigkeiten des Spielers überschneiden. Nach beiden Bauprojekten verbraucht vor allem die Ölvorbereitung regelmäßig Holz und Fisch. Sobald der Geldbeutel voll ist, fehlen weitere sinnvolle Ausgaben für Münzen.

## 3. Schritt 8 · Langzeitspiel und Besuchsrhythmus

### Inhaltlicher Stand

| Konzeptinhalt | Stand in 0.8.1 |
| --- | --- |
| Gezeiten und wechselnde Wasserstände, Mondphasen, vier Jahreszeiten | Vorhanden |
| Fangbuch mit acht Fischarten, Fundstücke und Flaschenpost | Vorhanden |
| Träume, Sternbilder, Ruinen und zweite Küste | Vorhanden |
| Umfangreiche saisonale Sammlungen | Teilweise vorhanden |
| Restaurierung alter Instrumente | Teilweise vorhanden, bislang am Fernrohr |
| Werkbank und gebundene Jahrgänge | Offen |
| Frei ausbaubare Wärterstube | Offen |
| Wiederkehrende kleine Aufträge und eigene Langzeitvorhaben | Offen |
| Ausreichend abwechslungsreiche Inhalte für 2.500 und mehr Stunden | Offen |

### Ergänzende Simulation ab einer neuen Wache

Die Simulation nutzte die regulären Ressourcen, Bauzeiten und Preise. Die Kaufentscheidungen folgten den beiden Ausbaupfaden der [Wirtschaftssimulation](../checks/economy.mjs). Sobald eine Beobachtung möglich war, wurde die passende Handlung gewählt. Bei häufigen Beobachtungen wurden die Bedingungen jede reale Minute geprüft. Bei Kurzbesuchen blieb die Wache jeweils eine Minute geöffnet. Die Ergebnisse sind modellierte Verläufe und keine Prognose für jeden Spieler.

| Spielweise | Ergebnis |
| --- | --- |
| Stündlicher Ausbau, häufige Beobachtungen | Zweite Küste nach 71,4 angerechneten Stunden |
| Ausbau alle acht Stunden, häufige Beobachtungen | Zweite Küste nach rund 137 angerechneten Stunden |
| Exakt stündliche Kurzbesuche | Nach 2.500 Stunden war der erste Traum noch offen. |
| Kurzbesuche im exakten Abstand von acht Stunden | Nach 2.500 Stunden war die Muschel noch offen. |

**Wichtigster Befund:** Ein Spieltag dauert 24 Minuten. Acht reale Stunden entsprechen 20 Spieltagen, einem vollständigen Jahreszeitenzyklus und fünf Mondzyklen. Bei exakt achtstündigen Besuchen trifft der Spieler immer wieder dieselbe Tageszeit, Gezeit, Mondphase und Jahreszeit an. Wer jeweils nur kurz bleibt, kann das Niedrigwasser für die Muschel dauerhaft verpassen. Bei exakt stündlichen Kurzbesuchen wechseln die Startzeiten zwischen 19:30 und 07:30 Uhr. Beide liegen außerhalb des Zeitfensters für den ersten Traum von 21 bis 05 Uhr.

Das Problem hängt vom Besuchsrhythmus und der Sitzungsdauer ab. Die erste besondere Flut bleibt bereits als Spur erhalten. Für spätere Kapitel wäre eine vergleichbare Möglichkeit sinnvoll, verpasste Beobachtungen nachzuholen. Die entscheidenden Regeln stehen im [Kalender](../src/game/calendar.js), in der [ersten Wache](../src/game/watch.js) und in den [Kapiteln](../src/game/chapters.js).

### Abweichende Tageslichtanzeige

Die [Uhranzeige](../src/ui.js) zeigt zwischen 06 und 19 Uhr grundsätzlich eine Sonne. Die [Szene](../src/sceneFrame.js) berücksichtigt die jahreszeitliche Tageslänge. An Tag 16 um 18 Uhr zeigt die Uhr eine Sonne, obwohl die Winterszene bereits dunkel ist. An Tag 6 um 19 Uhr zeigt sie den Mond, obwohl die Sommersonne noch scheint.

## 4. Schritt 9 · Prüfungen und Messwerte

| Prüfung | Ergebnis |
| --- | --- |
| 63 automatisierte Tests | Alle bestanden |
| Produktionsbuild im Arbeitsspeicher | Bestanden |
| Bildvergleiche und zwanzig Wechsel zwischen Küste und Stube | Bestanden |
| Erste Wache und Kapitel II bis VI | Bestanden |
| Wirtschaftssimulation über 10, 100, 500 und 2.500 Stunden | Bestanden |
| 96 Kombinationen aus Wetter, Ansicht, Licht und Bewegung | Bestanden |
| Tastatur, Touch-Emulation, Hochformat und Hintergrundtab | Bestanden |
| 100 simulierte Inseltage und 600 Ansichtswechsel je Größe | Bestanden |
| Doppelte Belohnungen in den geprüften Abläufen | Keine festgestellt |

### Erneute Messung bei Regen

| Ansicht | Desktop 1440 × 900 | Mobil emuliert 390 × 844 |
| --- | ---: | ---: |
| Außenansicht | 23,77 Bilder/s | 23,77 Bilder/s |
| Wärterstube | 23,77 Bilder/s | 23,77 Bilder/s |

Die Messung lief mit dem Zielwert von 24 Bildern pro Sekunde auf demselben Rechner. Der [Prüfablauf](../checks/README.md) beschreibt Stichproben und Messverfahren. Offene Nachweise sind ein Test auf echter Mobilhardware und eine mehrstündige Sitzung in Echtzeit. Eine automatische Verringerung der Tropfen- und Schaummenge bei geringer Leistung fehlt ebenfalls.

## 5. Empfohlene Reihenfolge der Nacharbeiten

| Priorität | Nacharbeit | Zugehörige Schritte |
| ---: | --- | --- |
| 1 | Verpasste Beobachtungen zugänglich halten und die Uhranzeige mit dem jahreszeitlichen Licht abgleichen | 6, 8 |
| 2 | Langfristig sinnvolle Ausgaben für Münzen und Verwendungen für Rohstoffe schaffen | 7, 8 |
| 3 | Werkbank, Einrichtung, gebundene Jahrgänge und eigene Vorhaben ergänzen | 7, 8 |
| 4 | Sammlungen und wiederkehrende Entdeckungen vertiefen | 6, 8 |
| 5 | Geräuschkulisse, Katzenverhalten und Fenstertropfen vervollständigen | 4, 5 |
| 6 | Grafik und Beleuchtung weiter an die Konzeptbilder annähern | 3, 4, 5 |
| 7 | Geräte- und Langzeittests abschließen und die Partikelmenge bei Bedarf anpassen | 9 |

**Fazit:** Alone besitzt eine stabile technische Grundlage und eine durchspielbare Geschichte. Für die langfristige Motivation sind verlässlich erreichbare Beobachtungen und sinnvolle Ziele nach dem letzten Ausbau entscheidend. Alle Nacharbeiten lassen sich den bestehenden neun Schritten zuordnen. Ein neuer Meilenstein ist dafür nicht erforderlich.
