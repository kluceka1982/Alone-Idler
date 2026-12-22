# Was mit den Jahren bleibt · Prüfung für Alone 0.36.0

Beim Abgleich mit dem [Erweiterungskonzept](../Konzept/Alone-Was-mit-den-Jahren-bleibt.md) sind nach den Ergänzungen keine offenen Spielinhalte geblieben. Die Zeitvorgaben für die Geschichte sind Zielbereiche. Wann ein Kapitel endet, hängt auch davon ab, wie oft der Wärter eine Spur untersucht.

## Umfang

| Abschnitt | Im Spiel | Prüfung |
|---|---|---|
| 1 · Bauinhalte | Sechs frühe, sieben mittlere und sieben späte Projekte mit Voraussetzungen und Nutzen. Dazu kommen Gartenbeet, Gewächshaus und die Ausfahrten mit dem Ruderboot. | `check:construction`, `check:bay`, `check:economy` |
| 2 · Bauzeiten und Kosten | Zweiter Bauplatz ab Lagerstufe 2, eigene Fertigung an der Werkbank und eine gemeinsame Vormerkung. Die Kosten fallen bei Auftragsbeginn an. Pro Abwesenheit zählen höchstens acht Stunden. | `test/extension.test.js`, `check:controls`, `check:economy` |
| 3 · Diorama | Baustellen und fertige Gebäude, Wetter und Jahreszeiten, Katze und Wärter. Die kleine Bucht, die oberen Klippen und die Kartenstube ergänzen die Küste. | Sichtung der Zeichenfunktionen und Browserprüfungen für alle drei Ansichten |
| 4 · Erste sechs Kapitel | Erste Spur frühestens am dritten Abend nach Holz, Fisch und Lampenpflege. Die Flaschenpost kann frühestens am 13. Tag folgen. Das Tagebuch zeigt Wartezeiten an. | `check:watch`, `check:pacing` |
| 5 · Kapitel VII bis X | Das Boot, die Antwort im Nebel, der Vergleich gebundener Jahrgänge und der letzte Morgen in der Wärterstube. Nach dem Abschluss läuft das Spiel weiter. | `check:bay`, `check:cliffs`, `check:years` |
| 6 · Langzeitspiel | Alle sechs kleinen Geschichten, nachholbare Spuren und die Anerkennung früherer Entdeckungen. Auch bei längerer Abwesenheit muss jede Spur einzeln untersucht werden. | `test/watch.test.js`, `test/pacing.test.js`, `test/extension.test.js`, `check:economy` |

## Ergänzungen und Entscheidungen in 0.36.0

- Die Werkbank belegt beim Bau eine Stunde lang einen Bauplatz. Danach können die 15 Einrichtungsstücke in fünf Minuten bis zwei Stunden parallel zu den Baustellen entstehen. Das Binden von Jahrgängen und der Kauf von Lampenöl bleiben unmittelbar möglich.
- Die letzte Stegstufe dauert bei neuen Aufträgen fünf Stunden. Bereits laufende Aufträge behalten ihren Endzeitpunkt.
- Bauphasen und Arbeiten an der Werkbank sind sichtbar. Gelegentliche Rundgänge des Wärters ändern die Bauzeiten nicht.
- An der Bilderwand lassen sich neben den Jahresblättern sieben Zeichnungen aus der Geschichte aufhängen, sobald sie entdeckt sind.
- In Kapitel VII liegen zwischen Ablegen, Blick zurück und Rückkehr jeweils mindestens sechs Minuten. Frühere Einträge mit kürzeren Abständen bleiben gültig.

## Simulierte Spielstunden bis zum Kapitelabschluss

`npm run check:economy` beginnt mit einem neuen Spielstand ohne zusätzliche Vorräte. Pro Besuch wird höchstens eine Spur verfolgt. Beim aktiven Beginn finden die Besuche in den ersten 40 Stunden alle zehn Minuten statt, danach stündlich. Die beiden anderen Durchläufe behalten ihren Abstand durchgehend bei.

| Kapitel | Zielbereich | Aktiver Beginn | Stündlich | Alle acht Stunden |
|---|---:|---:|---:|---:|
| I | 1–4 | 3,50 | 8,01 | 64,01 |
| II | 5–12 | 9 | 12,01 | 80,01 |
| III | 18–35 | 28,83 | 40 | 104,01 |
| IV | 35–55 | 35,50 | 43 | 120,01 |
| V | 65–100 | 86 | 96 | 184 |
| VI | 100–140 | 110 | 114 | 216 |
| VII | 150–200 | 172 | 172 | 288 |
| VIII | 210–280 | 236 | 236 | 344 |
| IX | 300–400 | 341 | 341 | 400 |
| X | 450–550 | 468 | 468 | 488 |

Mit aktivem Beginn liegen alle zehn Abschlüsse im Zielbereich. Bei größeren Abständen verschieben sich vor allem die ersten Kapitel. Alle drei Spielstände erreichen das Ende im vorgesehenen Zeitraum. Die Simulation prüft anschließend bis Stunde 2.500, ob die Versorgung und der Küstendienst weiterlaufen. Die Werte beschreiben diese drei Spielweisen und sind keine festen Freischaltzeiten.
