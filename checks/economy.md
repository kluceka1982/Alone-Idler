# Wirtschaft im Zeitraffer · 0.9.0

`npm run check:economy` spielt fünf frische Wachen mit den Spielregeln aus `src/game`. Die Simulation springt von Besuch zu Besuch. Die Messpunkte lösen keine zusätzlichen Käufe oder Aufgabenwechsel aus. Alle Zeiten sind angerechnete Stunden, einschließlich der laufenden Bauzeit. Pro Abwesenheit zählen höchstens acht Stunden.

## Ausgangslage vor der Umstellung

In 0.6.1 ergab ein einzelner achtstündiger Ausflug mit der damaligen Grenze von 30 Minuten ab Spielstart 488 Holz oder 245 Fisch sowie 160 Münzen. Auch 16 Abschnitte zu je 30 Minuten ohne Eingriffe lieferten dieselben Erträge. Nach 800 Sekunden war die Lampe aus. Das Holzlager war nach 815 Sekunden voll, der Fischkorb nach 984 Sekunden.

## Annahmen

Bei jedem Besuch wartet der Wärter eine erloschene Lampe 36 Sekunden lang. Er sammelt Holz, wenn weniger als zwei Holz pro Fisch vorhanden sind, sonst fischt er. Ist das gewählte Lager voll, beginnt keine neue Arbeit. Die beiden Ausbaupfade füllen zuerst das Öl auf. Wenn möglich, starten sie nach den Käufen ein Bauprojekt. Der Bau läuft neben der Arbeit weiter.

- **Ohne Ausbau** besucht die Insel alle acht Stunden und kauft auch kein Öl.
- **Ausrüstung zuerst** besucht die Insel stündlich, kauft alle bezahlbaren Linsen-, Axt- und Stegstufen und dann höchstens eine Lagerstufe.
- **Lager zuerst** besucht die Insel alle acht Stunden und kauft höchstens eine Lagerstufe vor der Ausrüstung.
- Die beiden Ausbaupfade laufen zusätzlich **mit Küstendienst**. Ab Lagerstufe 5 kauft der Wärter nach Öl und Ausbau jeweils acht Stunden Leuchttonnen und Flößerproviant, sofern das Geld und die Vorräte reichen und der jeweilige Dienst vor dem nächsten Besuch enden würde.

## Vergleich ohne Küstendienst

Die Erträge sind kumulierte Gutschriften vor Ausgaben, ohne Startbestand. Leerlauf bezeichnet Zeit ohne aktive Aufgabe. Dunkelheit kann sich damit überschneiden. Der letzte Wert zählt Münzen, die wegen eines vollen Geldbeutels verfallen. Der Konsolenbericht enthält auch die verbrauchten Kannen und einzelne Kaufzeitpunkte.

| Spielweise | Stunden | Holz | Fisch | Münzen | Leerlauf (h) | Dunkel (h) | Verfallen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ohne Ausbau | 10 | 488 | 245 | 366 | 9,49 | 9,49 | 0 |
| | 100 | 488 | 245 | 976 | 99,38 | 96,36 | 1.656 |
| | 500 | 488 | 245 | 976 | 498,88 | 482,14 | 11.956 |
| | 2.500 | 488 | 245 | 976 | 2.496,38 | 2.411,03 | 63.456 |
| Ausrüstung zuerst | 10 | 2.900 | 1.508 | 4.981 | 8,92 | 1,41 | 28.511 |
| | 100 | 176.750 | 85.998 | 259.481 | 64,58 | 1,71 | 161.587 |
| | 500 | 191.150 | 93.198 | 316.181 | 461,43 | 1,71 | 1.832.887 |
| | 2.500 | 263.150 | 129.198 | 316.181 | 2.445,71 | 1,71 | 10.472.887 |
| Lager zuerst | 10 | 498 | 250 | 1.166 | 9,48 | 9,22 | 0 |
| | 100 | 76.670 | 25.538 | 82.653 | 85,82 | 74,42 | 24.891 |
| | 500 | 187.310 | 91.438 | 316.181 | 461,71 | 95,95 | 1.426.387 |
| | 2.500 | 259.310 | 127.438 | 316.181 | 2.447,13 | 95,95 | 10.066.387 |

## Freischaltungen und Engpässe

| Spielweise | Lager 2 | Beet fertig | Lager 4 | Gewächshaus fertig | Lager 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ausrüstung zuerst | 10,01 | 22,01 | 24,00 | 70,00 | 70,00 |
| Lager zuerst | 32,01 | 58,01 | 80,01 | 136,01 | 136,01 |

Bei seltenen Besuchen begrenzt anfangs das Öl die Einnahmen. Mit 29 Kannen hält die brennende Lampe auch bei nur einem verbleibenden Lichtpunkt acht Stunden durch. Bei maximaler Ausrüstung passen 74.880 Holz oder 43.200 Fisch sowie 34.560 Münzen aus acht Stunden in die leeren Lager der Stufe 5.

## Mit Küstendienst

Beide Dienste zusammen kosten für acht Stunden 34.560 Münzen, 40.000 Holz und 20.000 Fisch. Bei durchgehendem Licht auf Linsenstufe 5 decken die Einnahmen genau diesen Münzbetrag. Mit ausreichend Lagerplatz liefern 20 Kutter und 20 Flöße im selben Zeitraum 3.000 Fisch und 6.000 Holz zurück. Damit bleiben 34.000 Holz und 17.000 Fisch nachzusammeln, zuzüglich Lampenöl. Das dauert bei voller Ausrüstung rund 6,8 Stunden. Wer nur einen Dienst bezahlt, kann gezielt Überschüsse eines Rohstoffs für den anderen einsetzen.

Die Tabelle zeigt die kumulierten Ausgaben allein für den Küstendienst vor Rücklieferungen. Die Leerlaufzeit zählt wie oben nur Pausen der gewählten Aufgabe. Die Schiffe können in diesen Pausen weiterfahren.

| Besuche | Stunden | Holz ausgegeben | Fisch ausgegeben | Münzen ausgegeben | Kutter / Flöße | Leerlauf (h) | Münzen verfallen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Stündlich | 100 | 160.000 | 60.000 | 120.960 | 67 / 60 | 53,92 | 161.587 |
| | 500 | 2.160.000 | 1.060.000 | 1.848.960 | 1.067 / 1.060 | 86,28 | 161.587 |
| | 2.500 | 12.160.000 | 6.060.000 | 10.488.960 | 6.067 / 6.060 | 293,43 | 161.587 |
| Alle acht Stunden | 100 | 0 | 0 | 0 | 0 / 0 | 85,82 | 24.891 |
| | 500 | 1.800.000 | 880.000 | 1.537.920 | 890 / 870 | 162,17 | 40.243 |
| | 2.500 | 11.800.000 | 5.880.000 | 10.177.920 | 5.890 / 5.870 | 430,50 | 40.243 |

Bei 10 Stunden ist der Küstendienst in beiden Durchläufen noch gesperrt. Die Bauzeiten und die Zeit mit erloschener Lampe bleiben in beiden Vergleichen gleich. Zwischen Stunde 500 und 2.500 verfallen bei regelmäßigem Nachkauf keine weiteren Münzen. Die Ergebnisse hängen vom Aufgabenwechsel und der Kaufreihenfolge ab.
