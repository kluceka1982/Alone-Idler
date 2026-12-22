# Alone 0.37.0 · Spieltempo und längere Abwesenheiten

Die größten Unterschiede lagen in den ersten 100 Spielstunden. In 0.36.3 blieb die Lampe im vorbereiteten Durchlauf mit acht Stunden zwischen den Besuchen insgesamt 73,15 Stunden dunkel. Die erste Wache erforderte sieben Rückkehrbesuche. In 0.37.0 sind es mit den neuen Möglichkeiten noch 33,98 Stunden ohne Licht und vier Rückkehrbesuche.

## Vergleich mit 0.36.3

Beide Versionen beginnen mit einer kurzen Spielrunde von 161 Sekunden. Der Wärter wartet die Lampe, sammelt Holz und fischt. Danach haben das Lager und seine Vormerkung Vorrang. Pro Besuch ist bis zu eine Minute zusätzlich für eine zweite passende Beobachtung vorgesehen. Die neue Version nutzt den optionalen Aufgabenwechsel. Alle Zeiten sind angerechnete Spielstunden. Die letzte Spalte zählt die Zeit ohne Licht innerhalb der ersten 100 Stunden.

| Besuchsabstand | Kapitel I vorher → jetzt | Kapitel III vorher → jetzt | Ohne Licht vorher → jetzt |
|---|---:|---:|---:|
| 1 Stunde | 7,00 → 5,02 | 20,00 → 20,00 | 0,95 → 0,00 |
| 2 Stunden | 14,01 → 8,02 | 26,00 → 20,02 | 10,27 → 0,61 |
| 4 Stunden | 28,01 → 16,03 | 48,01 → 32,02 | 25,15 → 7,58 |
| 8 Stunden | 56,01 → 32,03 | 96,01 → 64,03 | 73,15 → 33,98 |

## Alle Kapitel in 0.37.0

| Spielweise | I | II | III | IV | V | VI | VII | VIII | IX | X |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Aktiver Beginn | 3,50 | 9 | 28,83 | 35,50 | 86 | 110 | 172 | 236 | 341 | 468 |
| Vorbereitet, 1 h | 5,02 | 8 | 20 | 36 | 70 | 110 | 172 | 236 | 341 | 468 |
| Vorbereitet, 2 h | 8,02 | 12 | 20,02 | 38 | 72 | 112 | 178 | 238 | 342 | 470 |
| Vorbereitet, 4 h | 16,03 | 24,01 | 32,02 | 40 | 88 | 116 | 188 | 248 | 344 | 476 |
| Vorbereitet, 8 h | 32,03 | 48,01 | 64,03 | 80,01 | 112 | 144 | 256 | 312 | 368 | 488 |
| Ein Schritt je Besuch, 1 h | 8 | 12 | 38 | 41 | 94 | 112 | 172 | 236 | 341 | 468 |
| Ein Schritt je Besuch, 8 h | 64,01 | 80,01 | 104,01 | 120,01 | 184 | 216 | 288 | 344 | 400 | 488 |

Beim aktiven Beginn gibt es bis Stunde 40 alle zehn Minuten einen Besuch, anschließend stündlich. Alle zehn Kapitel liegen dabei in den [Zielbereichen des Konzepts](../Konzept/Alone-Was-mit-den-Jahren-bleibt.md). Die letzten beiden Läufe verzichten auf die Vorbereitung, den Wechsel und Vormerkungen. Wer nur eine Spur pro Besuch verfolgt, braucht für Kapitel I bei achtstündlichen Besuchen weiterhin rund 64 Stunden. In diesem Durchlauf sinkt die Dunkelzeit von 79,42 auf 65,98 Stunden.

## Entscheidungen und Grenzen

- Der erste Lagerausbau kostet 120 Holz, 60 Fisch und 150 Münzen. Der zweite Bauplatz bleibt an Lagerstufe 2 gebunden. Auch bei freiem Platz darf ein Auftrag auf fehlende Vorräte warten. Der Wärter bezahlt ihn bei Baubeginn.
- Die Ölplätze steigen von 4 auf 7 und 10, mit dem Beet auf 12, mit Lager 3 und 4 auf 18 und 25, mit dem Gewächshaus auf 29. Die Vorratshütte ergänzt drei Plätze. Der Wechsel zwischen Holz und Fisch ist anfangs ausgeschaltet. Ist beides voll, endet die Arbeit.
- Eine spät untersuchte Seekarte, die Beobachtung am Fenster, die Rückkehr vom Steg und der Traum am Ofen können eine zweite Untersuchung nach einer Minute erlauben. Die ursprünglichen frühesten Termine bleiben erhalten. Gezeiten, Trockenzeiten und der Beginn neuer Kapitel gelten weiter.
- Längeres Licht kann zu einem vollen Geldbeutel führen. Im vorbereiteten Achtstundenlauf blieben bis Stunde 100 rund 106.000 Münzen ohne Platz. Lagerausbau und vorgemerkte Käufe bleiben wichtig. Die Simulation finanziert die großen Bauprojekte vor dem Dauerbetrieb beider Küstendienste. Sie kosten zusammen 34.560 Münzen pro acht Stunden und verbrauchen damit die gesamten Einnahmen der stärksten Linse. Zwischen Stunde 500 und 2.500 bleiben beide Dienste finanzierbar und es verfallen keine weiteren Münzen.
- Pro Abwesenheit werden weiterhin höchstens acht Stunden angerechnet. Ein Besuch pro Kalendertag liefert daher deutlich weniger Spielzeit als drei Besuche im Abstand von acht Stunden.

## Nachprüfung

`npm run check:economy` simuliert die sieben Verläufe und weitere Vergleichsläufe ohne alle Projekte. `npm test` prüft unter anderem die genaue Abrechnung, alte Spielstände und Pausen. `npm run check:watch` prüft einen Tag Abwesenheit mit einer vorgemerkten Lagerstufe auf Desktop und Smartphone. Die Ergebnisse sind modellierte Spielweisen, keine Messungen an echten Spielern.
