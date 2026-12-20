# Alone · Konzeptprüfung der sechs Diorama-Etappen

Geprüfter Spielstand **0.26.0 · Die lange Wache** · Git-Stand `12793ec`

Grundlage sind [Die stillen Stunden der Insel](Alone-Mehr-Diorama.md), der Quellcode, die automatisierten Tests, Bildvergleiche und ergänzende Spielproben in Chrome. Die Befunde beziehen sich auf Version 0.26.0. Die spätere Änderung der Inselzeit in Version 0.27.0 war noch kein Teil der Prüfung.

**Alle sechs Etappen sind spielbar.** Zwei Abweichungen haben Vorrang. Die automatische Kameraführung kann beeinflussen, welche Naturwunder im Tagebuch landen. Bei Sturm kann der Wärter nach dem Abbruch einer Pause auf der gesperrten Bank sitzen. Darüber hinaus fehlen einige Freizeitorte, Begegnungen und kleine Bewegungen aus dem Konzept.

## 1. Stand der sechs Etappen

Die Bewertung unterscheidet die Kernziele aus Abschnitt 9 des Konzepts von den weiterführenden Szenen und Gestaltungsdetails aus den Abschnitten 2 bis 8.

| Etappe | Bewertung | Befund |
| --- | --- | --- |
| 1 · Die freie Stunde | Weitgehend erfüllt | Bank, Steg, Pfeife, Freizeitmenü, direkte Ortswahl und automatische Pausen funktionieren. Ein laufender Angelauftrag bleibt erhalten. Weitere Freizeitorte fehlen. |
| 2 · Der Mann im Sessel | Kern erfüllt | Tisch, Fenster und Sessel haben eigene Nahansichten. Kleidung, Licht, Hände und Buch sind auch im schmalen Hochformat erkennbar. Feinere Gesten und Übergänge bleiben offen. |
| 3 · Auf leisen Pfoten | Weitgehend erfüllt | Die Katze wechselt zwischen den drei Ansichten. Einladungen, Wolle, Falter und der Hinweis am Fenster funktionieren. Einige gemeinsame Geschichten sind vereinfacht oder fehlen. |
| 4 · Ein Tag im Nebel | Weitgehend erfüllt | Lange Nebelbänke und Winterfronten, Verwehungen, Fuß- und Pfotenspuren sowie ortsabhängiger Klang sind vorhanden. Der Rückzug bei schlechtem Wetter und einzelne jahreszeitliche Szenen fehlen. |
| 5 · Bewohnte Zimmer | Kern erfüllt | Schaukelstuhl, Hängematte, Grammophon, Staffelei, Katzenkorb und Vogelhäuschen eröffnen eigene Szenen. Tassenring, Buch und Fäden verschwinden wieder. Auch ohne Zukäufe stehen 14 Beschäftigungen zur Wahl. |
| 6 · Die lange Wache | Weitgehend erfüllt | Fenster- und Vollbildmodus, Kamerawahl, Überblendungen, Lampenhinweis und sichere Rückkehr funktionieren. Beim Vergleich zweier Spielstände weichen die entdeckten Naturwunder voneinander ab. Der Dauerlauf erfolgte mit simulierter Zeit. |

## 2. Bestätigte Abweichungen

### Naturwunder und Tagebuchfortschritt

Das abschließende Vergleichskriterium im Konzept verlangt gleichen Fortschritt bei gleichen Arbeitsaufträgen, Wetterbedingungen und Schlafzeiten. In der Browserprobe starteten zwei gleiche Spielstände im Schlafzimmer mit der Kameraeinstellung „Dem Wärter folgen“. Nur der automatische Inselalltag war einmal eingeschaltet und einmal ausgeschaltet.

| Nach einer simulierten Stunde | Automatik ein | Automatik aus |
| --- | ---: | ---: |
| Holz | 12 | 12 |
| Fisch | 5 | 5 |
| Münzen | 744 | 744 |
| Energie | 100 % | 100 % |
| Leuchtkraft | 20 % | 20 % |
| Lampenöl | 0 | 0 |
| Restzeit des Lagerfeuers | 0 | 0 |
| Schlafdauer | 16 Minuten | 16 Minuten |
| Regenbogen entdeckt | Nein | Ja |

In einer zweiten, kürzeren Probe erhielt ebenfalls nur der Spielstand mit ausgeschalteter Automatik den Eintrag zum Zugvogelschwarm.

Die [Szenendarstellung](../src/scene.js) prüft, ob ein Naturwunder in der aktuellen Ansicht sichtbar ist. Im Schlafzimmer entfällt diese Prüfung. Folgt die Kamera dem Wärter in unterschiedliche Räume, kann dadurch auch das [Tagebuch](../src/game/wonders.js) unterschiedliche Einträge erhalten. Der [bestehende Vergleich der Spielwerte](../test/diorama.test.js) führt diese Sichtprüfung nicht aus.

**Abnahme für eine Korrektur.** Zwei identische Spielstände mit und ohne Automatik im Browser vergleichen. Der Lauf soll ein bekanntes Naturwunder während unterschiedlicher Kameraansichten einschließen. Anschließend die gespeicherten Tagebucheinträge zusammen mit den Spielwerten vergleichen.

### Rückkehr auf die gesperrte Bank bei Sturm

Bei anhaltend schlechtem Wetter beendet die [Freizeitsteuerung](../src/game/leisure.js) eine ungeeignete Beschäftigung nach 20 Sekunden. Ohne andere Beschäftigung setzt die [Darstellung des Wärters](../src/art/keeper.js) ihn wieder auf die Bank. Das ließ sich bei voller Sturmstärke reproduzieren, während das Freizeitmenü für dieselbe Bank „Nach dem Sturm“ anzeigte.

**Abnahme für eine Korrektur.** Eine Pause auf der Bank oder am Steg vor einem Sturm beginnen. Der Wärter soll zunächst reagieren, dann unter dem Dach oder im Haus Schutz suchen und bei einer kurzen Aufhellung dort bleiben. Arbeit, Schlaf und Lagerfeuer behalten ihre bisherigen Regeln.

## 3. Offene Szenen und Details

### Freizeitorte und Beschäftigungen

| Ort | Noch offen |
| --- | --- |
| Turmgalerie | Ausschau halten und ein Schiff durchs Fernglas verfolgen |
| Klippen | Sterne betrachten und Mundharmonika spielen |
| Waldweg | Spazieren gehen und auf einem Baumstumpf schnitzen |
| Garten | Blüten betrachten |
| Haustür | Unter dem Dach einem Schauer lauschen und die Hand in den Regen halten |
| Ofen | Hände wärmen |

### Gemeinsame Geschichten

| Begegnung | Stand der Prüfung |
| --- | --- |
| Platz auf der Bank | Der Wärter rückt zur Seite und die Katze schläft ein. Das Ausgehen der Pfeife fehlt. |
| Der rote Faden | Vorhanden. Der lesende Wärter schiebt das Wollknäuel mit dem Fuß zurück. |
| Die letzte Zeile | Vorhanden. Die Katze legt sich auf den Brief und der Wärter unterbricht das Schreiben. |
| Zwei am Fenster | Vereinfacht. Die Hand neben der Katze ist zu sehen. Die Reaktion beider auf dieselbe Böe ist nur angedeutet. |
| Der kleine Angler | Vorhanden. Die Katze reagiert auf das Einholen der Angel. |
| Der erste Schnee | Die Katze prüft den Schnee und schüttelt die Pfote. Der Wärter fehlt bei dieser Begegnung an der Tür. |
| Der Heimweg | Der gemeinsame Rückzug vor dem Regen und das Warten auf den Wärter fehlen. |
| Eine Handvoll Glut | Beide sitzen am Feuer. Der Wärter hält beim Ausstrecken des Beins noch nicht wegen der Katze inne. |

Weitere offene Katzenbewegungen sind das Anschleichen an Möwen und das Wälzen auf warmen Steinen.

### Gesten, Wetter und Jahreszeiten

- Beim Lauschen sollen sich zuerst die Augen bewegen und anschließend der Kopf. Im Kontakt mit der Katze sollen sich Brauen und Schnurrbart leicht heben.
- Aufstehen, Hinsetzen und der Wechsel von einer ausgerauchten Pfeife zum stillen Sitzen brauchen eigene Übergänge.
- Regen, Nebel oder Ofenwärme sollen längere Aufenthalte begünstigen. Bisher bestimmt vor allem der Zufall die Dauer.
- Bienen im Garten, gelegentliche Robben auf den Felsen und der Nachtfalter an der Fensterscheibe fehlen.

## 4. Prüfungen und Grenzen

| Prüfung | Ergebnis bei Version 0.26.0 |
| --- | --- |
| `npm test` | Alle 198 Tests bestanden |
| `npm run check:leisure` und `npm run check:rooms` | Freizeit, Arbeitsunterbrechungen und Nahansichten bestanden |
| `npm run check:cat` | Katzenwege, Einladungen und Fensterhinweis bestanden |
| `npm run check:graphics -- --home` | Vergleich leerer und eingerichteter Zimmer bestanden |
| `npm run check:scene` | Szenen, Wetter, Winterdarstellung und Audio bestanden |
| `npm run check:diorama` | Kamera, Vollbild am Desktop, sichere Rückkehr und eine simulierte Stunde pro Bildschirmformat bestanden |
| Zusätzlicher Vergleich mit sichtbaren Naturwundern | Unterschiedliche Tagebucheinträge bei gleichen wirtschaftlichen Spielwerten |
| `npm run check:graphics -- --quick` | Beim ersten abweichenden Bild abgebrochen |

Beim historischen [Regenbild der Küste](../checks/graphics/desktop-coast-rain.png) unterschieden sich 47 von 137.172 Pixeln. Die verglichenen Wetter- und Zeitwerte waren identisch. Die Ursache blieb offen. Die nachfolgenden Bilder dieses Prüflaufs wurden nicht mehr verglichen.

Die Smartphone-Prüfungen liefen in der Browseremulation. Der einstündige Dauerlauf verwendete eine gesteuerte Uhr. Eine volle Stunde in Echtzeit steht als zusätzliche Prüfung aus. Die [Anleitung zu den Browserprüfungen](../checks/README.md) beschreibt die einzelnen Abläufe.

## 5. Vorschlag für die nächsten Etappen

Die folgenden Arbeitspakete sind Empfehlungen aus der Prüfung. Die ursprüngliche Planung umfasst sechs Etappen.

| Vorschlag | Priorität | Ziel |
| --- | --- | --- |
| 7 · Sicher im Hafen | Hoch | Tagebuchfortschritt bei Kamerafahrten angleichen, Wetterschutz und Übergänge ergänzen, beide Fehler durch Tests absichern und die Bildabweichung untersuchen. |
| 8 · Über die Insel | Hoch | Turmgalerie, Klippen, Waldweg, Garten, Haustür und Ofen als Freizeitorte ausarbeiten. Neue Szenen über das Menü und direkt am Ort zugänglich machen. |
| 9 · Kleine Augenblicke | Mittel | Gemeinsame Geschichten, Mimik, feinere Gesten und jahreszeitliche Begegnungen vervollständigen. Die Wirkung in einem einstündigen Echtzeitlauf prüfen. |
