# Alone – Hoch über dem Meer

*Laternenkammer · Umgesetzt in 0.40 · Stand 0.40.19*

*Restaurierung · Entwurf für 0.41*

[Zum Grundkonzept für das Late-Game – Hinter dem Horizont](Alone-Hinter-dem-Horizont.md)

## Inhalt

- [0.40 – Die Laternenkammer](#laternenkammer)
- [Raumaufteilung und Meerblick](#meerblick)
- [Horizontbeobachtungen und Einrichtung](#beobachtungen)
- [0.41 – Was die Flut zurückbringt und Kapitel XI](#restaurierung)
- [Der alte Keller und der Restaurierungstisch](#keller)
- [Materialien und Instrumente](#instrumente)
- [Kosten, Zeiten und Sammlungen](#bilanz)
- [Kapitel XII, Bedienung und Umsetzung](#ausblick)

Teil I beschreibt die spielbare Laternenkammer. Teil II ist ein Ausblick auf die Restaurierung und die folgenden Kapitel. Die Zeitangaben beziehen sich auf angerechnete Spielzeit. Ein Inseltag dauert 24 Minuten, ein Inseljahr acht Stunden.

> Wenn ich die letzte Stufe der Wendeltreppe hinaufsteige, lege ich für gewöhnlich eine Hand an das warme Messing der Laterne. Von hier oben sieht meine Insel erstaunlich klein aus. Manchmal bleibe ich noch eine Weile, nachdem die Arbeit längst getan ist.

Die ersten beiden Erweiterungen vertiefen das Leben auf der eigenen Insel, bevor der Wärter weiter hinausfährt. Die Laternenkammer gibt dem Leuchtturm einen bewohnbaren Innenraum. Die Restaurierung gibt gesammelten Erinnerungen und vorhandenen Ressourcen eine neue Bedeutung. Beide bilden den Auftakt einer zweiten großen Geschichte.

<a id="laternenkammer"></a>

## Teil I · Version 0.40 – Hoch über dem Meer

### 1. Die Laternenkammer

Die Laternenkammer ist ein eigenes animiertes Diorama. Im Raum steht das Licht im Mittelpunkt. Wer an eines der vier Fenster tritt, sieht das Meer in dieser Richtung über die ganze Bildbreite. Oft vergehen Minuten, in denen sich draußen nur die Wolken und die See bewegen.

#### Zugang und Freischaltung

| Voraussetzung | Freischaltung |
|---|---|
| Erste abgeschlossene Lampenwartung | Kostenloser Zugang zur Laternenkammer |
| Fresnel-Linse Stufe 1 | Erste Veränderungen an der Optik |
| Fresnel-Linse Stufe 3 | Sitzplatz und Beobachtungsbuch |
| Fresnel-Linse Stufe 5 | Vollständige optische und mechanische Ausstattung |
| Beobachtungsbuch und Beginn von Kapitel VI „Die zweite Küste“ | Vier wählbare Fenster, Meerblicke, Horizontbeobachtungen und Vormerkungen |
| Werkbank und Zugang zur Kammer | Sechs Einrichtungsstücke für den Turm |
| Abschluss von Kapitel X | „Die dunkle Laterne“ und die Kerbe am Westfenster |

Bestehende Spielstände erhalten alle bereits erfüllten Freischaltungen rückwirkend.

Der Raum ist über die verglaste Turmspitze, die Turmgalerie und **Aussicht → Laternenkammer** auf den oberen Klippen erreichbar. Im Dioramamodus gehört er zum automatischen Wechsel und lässt sich mit den Pfeiltasten ansteuern. Die Wendeltreppe und **Zum Steg** führen zurück zur Küste. Laufende Arbeiten gehen beim Ansichtswechsel weiter.

<a id="meerblick"></a>

### 2. Visuelle Gestaltung

#### Fester Blick in die Kammer

Die Kamera blickt leicht von oben auf die Dielen. Die Fresnel-Linse steht genau in der Bildmitte. Nur die Optik und ihr Licht drehen sich. Beim Wechsel der Himmelsrichtung behalten Raum, Treppe und Einrichtung ihre Plätze.

```text
   WESTEN          NORDEN                       OSTEN           SÜDEN
   Felsbogen       Klippen                      Landspitze      Sandbänke
                              Fresnel-Linse
          Fernrohr                              Hocker
   Pult mit Buch                Uhrwerk     Ölkanne
                                 Sockel                     Katzenpolster
                             freie Dielen
      Wendeltreppe               Läufer
```

Das aufgeschlagene Buch liegt links vom Fernrohr am Westfenster. Rechts der Laterne sitzt der Wärter beim Tee auf dem Hocker am Ostfenster, der Linse zugewandt. Der große Läufer füllt den Vordergrund zwischen Treppe und Katzenplatz. Ein Streifen Dielen trennt seine hintere Kante vom Sockel. Auch bei voller Einrichtung bleiben Treppenöffnung und Fenster frei.

#### Vier Fenster, vier Panoramen

Ein Klick auf **Westen**, **Norden**, **Osten** oder **Süden** öffnet den jeweiligen Meerblick. Dach, Streben, Laterne und Möbel treten ganz aus dem Bild. Die Richtungen bleiben anwählbar. **Zur Laternenkammer** oder **Esc** führt zum festen Innenraumblick zurück. Das gilt auch im Hochformat.

Jede Scheibe zeigt einen Ausschnitt desselben Panoramas, das sich beim Anklicken öffnet. Horizont, Gelände, Wellengang und Wolken passen beim Wechsel zusammen. Nord- und Ostansicht treffen sich hinter der Linse. Wind, Wetter, Gezeiten und Tageszeit gelten für die ganze Insel.

| Fenster von links nach rechts | Küste und Wasser | Wolkenbild |
|---|---|---|
| Westen | Felsbogen, vorgelagerte Felsen und eine seitliche Strömung | Breite, geschichtete Wolkenbänke |
| Norden | Steile Klippen und einzelne Felsspitzen zwischen kurzen, kräftigen Brechern | Hohe, dicht gestaffelte Wolken |
| Osten | Eine bewaldete Landspitze läuft in offene See aus. Lange, langsame Wellen ziehen vorbei. | Schmale, lang gezogene Streifen |
| Süden | Flache Bucht, Sandbänke und ruhiges Wasser. Bei Niedrigwasser liegt mehr Sand frei. | Kleinere, locker verteilte Wolken |

#### Seltene Begegnungen

**Das Schiff im Osten.** Meist bleibt der Horizont leer. In jedem Abschnitt von zehn Minuten beginnt zwischen der dritten und sechsten Minute eine einzelne, etwa einminütige Passage. Höchstens ein fernes Schiff zieht an der Landspitze vorbei. Eine offene Ostnotiz bestimmt das Motiv dieses Schiffs. Sie erzeugt weder ein zweites Schiff noch verlängert sie seine Fahrt.

**Die Möwen.** Bei Tageslicht fliegen gelegentlich zwei bis sechs Möwen durch ein einziges Blickfeld. Sie ziehen zu zweit, in einer Reihe, im Keil oder in lockeren Gruppen vorbei. Richtung, Höhe, Größe und Flugdauer wechseln. Ein Vorbeiflug dauert 23 bis 32 Sekunden. Dazwischen bleibt der Himmel wieder frei.

Beide Ereignisse folgen der verstrichenen Spielzeit. Ein Fensterwechsel oder erneutes Laden startet weder die Fahrt noch den Flug von vorn.

#### Materialien und Farben

| Element | Gestaltung |
|---|---|
| Fußboden | Dunkle Holzdielen mit perspektivisch zusammenlaufenden Fugen, Maserung und Nagelköpfen |
| Fensterrahmen | Schwarz lackiertes Eisen mit kleinen Gebrauchsspuren |
| Fresnel-Linse | Geschliffenes, leicht grünliches Glas |
| Mechanik | Warmes Messing, dunkler Stahl und geölte Zahnräder |
| Dach | Dunkle Kupferplatten mit sichtbaren Streben |
| Geländer | Verwittertes Metall |
| Einrichtung | Gebrauchtes Holz, Leder und Leinen |
| Beleuchtung | Bernstein, warmes Weiß und gedämpfte Reflexionen |

Die Standflächen folgen der Perspektive der Dielen. Der Sockel des Pults und alle drei Stativfüße werfen dort Schatten, wo sie den Boden berühren. Die Raumtiefe bestimmt, was vor oder hinter der Laterne zu sehen ist.

Das Eichenpult ist zur Raummitte gedreht. Auf der geneigten Schreibfläche liegen ein Bleistift und das offene Buch mit beschriebenen Seiten und rotem Leseband. Beim Lesen oder Schreiben nimmt der Wärter das Buch an sich. Das Fernrohr zeigt zum Meer. Die Messingringe folgen der Achse des Rohrs, das schmale Okular weist zum Wärter. Streben, Beschläge und Stellschraube verbinden das Rohr mit dem hölzernen Dreibein.

### 3. Die Fresnel-Linse

Die Linse besteht aus mehreren sichtbaren Ebenen. Ein zentraler Brenner mit bewegter Flamme steht hinter geschliffenen Glasringen und vertikalen Prismen. Messingstreben und Halterungen tragen die Optik. Darunter sitzen Drehkranz und Zahnradgetriebe. Reflexionen wandern über die umliegenden Flächen.

| Stufe | Sichtbare Veränderung |
|---|---|
| 0 | Einfache Laterne mit Reflektor und schlichter Halterung |
| 1 | Erste geschliffene Glasringe |
| 2 | Zusätzliche Prismen und Messingstreben |
| 3 | Höherer Linsenkörper und zwei gegenläufige Zahnräder |
| 4 | Gezahnter Drehkranz unter der Optik |
| 5 | Fünf Linsenfelder, feinere Glasringe und zwei zusätzliche kleine Zahnräder |

Die wirtschaftlichen Vorteile der bestehenden Linsenstufen bleiben erhalten.

#### Synchronisation mit der Außenansicht

Bei normaler Bewegung benötigt der Lichtkegel 28 Sekunden für eine Umdrehung. Die Linse folgt demselben Rhythmus. Licht wandert über die Fensterstreben, der Schatten des Wärters ändert seine Richtung und einzelne Messingflächen leuchten kurz auf. Die Orientierung bleibt beim Ansichtswechsel erhalten. Erlischt die Lampe, verschwinden Flamme und Lichtschein.

Die Bewegung bleibt ruhig. Wenn die Linse zur Kamera weist, wird die Helligkeit so begrenzt, dass der Bildschirm nicht regelmäßig grell aufleuchtet.

### 4. Tageszeiten, Wetter und Jahreszeiten

Die Sonne und ihre Spiegelung auf dem Wasser gehören immer zum selben Blickfeld. Ein Regenbogen am Himmel erscheint nur bei sichtbarer Sonne und nur im gegenüberliegenden Fenster. Die Zuordnung gilt in der Kammer und im Panorama gleichermaßen.

| Inselzeit bei Tageslicht | Sonne und Spiegelung | Regenbogen, wenn er auftritt |
|---|---|---|
| Vor 9 Uhr | Osten | Westen |
| Ab 9 Uhr bis vor 15 Uhr | Süden | Norden |
| Ab 15 Uhr | Westen | Osten |

Davon unabhängig kann tiefes Sonnenlicht in der Linse ab Stufe 1 schmale Farbstreifen auf die Dielen werfen.

| Situation | Darstellung |
|---|---|
| Sonnenaufgang | Der Himmel über der östlichen Landspitze hellt sich auf |
| Vormittag | Helle Reflexionen auf Glas und Messing |
| Mittag | Gute Fernsicht, schwach sichtbare Flamme |
| Sonnenuntergang | Lange Schatten der Fensterstreben |
| Nacht | Warmes, wanderndes Licht und dunkle See |
| Regen | Tropfen laufen an den äußeren Scheiben hinunter |
| Sturm | Schräger Regen an den Scheiben und stärkere Brandung an den Felsen |
| Nebel | Die Küste verblasst, der Lichtkegel reicht weniger weit |
| Gewitter | Blitze hellen die Kammer kurz auf |
| Schnee | Schneeflocken steigen im Wind an den Fenstern vorbei |
| Winter | Feine Eisblumen an den unteren Scheibenrändern |

Bei einem Küstensturm bleibt die Kamera ruhig. Der Wärter kann mit einer Tasse Tee am Ostfenster sitzen, während der Wind den Regen über die Scheiben treibt. Unter den Küsten- und Wettergeräuschen sind das Uhrwerk und bei brennender Lampe die Flamme zu hören. Alle wichtigen Ereignisse bleiben auch ohne Ton erkennbar.

### 5. Beschäftigungen des Wärters

#### Lampenwartung

Die Aufgabe **Lampe warten** bleibt erhalten. Wer während der Wartung die Laternenkammer betrachtet, sieht den Wärter bei der Arbeit.

| Zeitraum | Handlung |
|---|---|
| 0–1 Sek. | Der Wärter öffnet die kleine Wartungsklappe. |
| 1–2 Sek. | Er prüft den Brenner. |
| 2–4 Sek. | Er kippt die Ölkanne am Griff und füllt Öl nach. |
| 4–5 Sek. | Er wischt mit einem Tuch über das Glas. |
| 5–6 Sek. | Er schließt die Klappe und betrachtet die Flamme. |

Die Wartungsrunde dauert weiterhin sechs Sekunden und stellt bis zu 20 Prozentpunkte Leuchtkraft wieder her. Verbrauch und automatische Verwendung vorhandener Ölkannen bleiben unverändert. Die Kamera springt beim Start der Wartung nicht ungefragt in den Raum.

Beim Warten, Polieren und Ausrichten des Fernrohrs bleiben Ober- und Unterarm gleich lang. Der Wärter beugt den Ellenbogen und hält die Kanne am Griff. Am Fernrohr bleibt das Auge vor dem Okular und die Hand folgt der Neigung des Rohrs.

#### Freizeit

| Beschäftigung | Voraussetzung | Darstellung |
|---|---|---|
| Über das Meer schauen | Laternenkammer | Der Blick wandert am Nordfenster über die See |
| Das Glas polieren | Erste Wartung | Ruhige kreisende Bewegungen mit einem Tuch |
| Dem Uhrwerk zusehen | Linse Stufe 3 | Wärter beugt sich zur Mechanik hinunter |
| Im Turm lesen | Einfacher oder gepolsterter Hocker | Der Wärter blättert im Buch |
| Tee bei der Laterne trinken | Einfacher oder gepolsterter Hocker | Der Wärter hebt die dampfende Tasse am Ostfenster |
| Im Sturm wachen | Sturm | Wärter beobachtet die Fenster |
| Sterne durch das Glas betrachten | Klare Nacht | Blick nach oben |
| Beobachtungen eintragen | Beobachtungsbuch | Schreiben und gelegentliches Aufblicken |
| Das Fernrohr ausrichten | Aufgestellte Fernrohrhalterung | Der Wärter steht am Okular und neigt das Fernrohr langsam |

Der einfache Hocker erscheint ab Linsenstufe 3. Wer den gepolsterten Hocker früher aufstellt, kann schon dann im Turm lesen oder Tee trinken. Das freiwillige Polieren gibt keinen Produktionsbonus. Das Schreiben als Freizeitbeschäftigung und die Übernahme einer Entdeckung ins Buch sind getrennte Vorgänge.

#### Die Katze

Die Katze kommt von selbst in die Kammer. Mit **Auf die Stufe klopfen** kann der Wärter sie auch einladen. Sie ruht an der Treppe oder rechts auf dem zusammengerollten Segeltuch, das ein Katzenpolster ersetzen kann. Wenn Vögel vorbeifliegen, schaut sie zur Scheibe. Drei gemeinsame Momente können im Sammelbuch unter **Katze** erscheinen.

**Ein wandernder Fleck**

Die Katze verfolgt eine Lichtreflexion über den Boden.

> Heute hat die Katze beinahe eine halbe Runde mit der Laterne gedreht. Jedes Mal, wenn sie den hellen Fleck unter ihrer Pfote hatte, saß er schon auf der nächsten Diele.

**Der besetzte Platz**

Der Wärter steigt mit seinem Buch hinauf. Die Katze schläft auf dem Hocker. Nach kurzem Zögern setzt er sich auf die oberste Treppenstufe.

**Während des Sturms**

Bei einem besonders kräftigen Windstoß hebt die Katze den Kopf. Der Wärter streicht ihr über den Rücken. Beide schauen wieder hinaus.

<a id="beobachtungen"></a>

### 6. Die Horizontbeobachtung

Ab Linsenstufe 3 liegt das Beobachtungsbuch bereit. Sobald der Wärter am Ende von Kapitel V den Kiel eingepeilt hat, kann er mit dem Buch Ausschau halten. Bis dahin zeigt der Zugang zum Buch die noch fehlende Voraussetzung an. Weder Pult noch Fernrohr sind für eine Entdeckung erforderlich.

#### Erste Beobachtungsreihe

| Beobachtung | Bedingung | Ort |
|---|---|---|
| Das weiße Segel | Frühling, guter Wind | Osten |
| Die lange Rauchfahne | Klarer Morgen | Osten |
| Drei Masten | Gute Sicht am Nachmittag | Osten |
| Die ziehenden Gänse | Herbst | Norden |
| Der dunkle Rücken | Ruhige See | Norden |
| Die ferne Klippe | Sehr klare Sicht | Norden |
| Der helle Sand | Niedrigwasser | Süden |
| Das gebrochene Ruder | Nach einem Sturm | Süden |
| Die kreisenden Möwen | Sommer, Hochwasser | Süden |
| Der zweite Bogen | Sonnenuntergang | Westen |
| Das Licht am Kap | Klare Vollmondnacht | Westen |
| Die dunkle Laterne | Nach Kapitel X | Westen |

Jede Beobachtung erhält eine kleine Illustration, einen persönlichen Eintrag und einen Platz im Sammelbuch.

**Der helle Sand**

> Bei Ebbe liegt draußen ein schmaler Streifen Sand zwischen zwei dunklen Wasserflächen. Vom Steg aus hätte ich ihn für den Kamm einer Welle gehalten. Heute konnte ich sogar die Vögel darauf zählen.

#### Ablauf

1. Der Spieler wählt ein Fenster oder im Beobachtungsbuch **Ausschau halten**. Das Panorama öffnet sich und die Beobachtung beginnt.
2. Der Zähler zeigt Richtung und verbleibende Sekunden. Ein Wechsel zu einer anderen Richtung startet die zwölf Sekunden für dieses Fenster neu. Die Rückkehr in die Kammer unterbricht die laufende Beobachtung nicht.
3. Nach zwölf Sekunden prüft das Spiel die Bedingungen. Die erste passende, noch fehlende Entdeckung wird als Notiz mit dem Zeitpunkt der Sichtung festgehalten. Ist keine Bedingung erfüllt, bleibt der Blick frei.
4. Das Fenster erhält eine Markierung. Am Buch erscheint die Zahl offener Notizen. Das Motiv einer Ostnotiz ist nur während der nächsten oder einer laufenden Schiffspassage sichtbar. Die Notiz selbst bleibt verfügbar.
5. **Ins Buch übernehmen** trägt die Sichtung mit ihrem ursprünglichen Datum ein. Das Motiv erscheint im Sammelbuch unter **Horizontbeobachtungen**.

Mit **Bei Abwesenheit vormerken** lässt sich jede Richtung einzeln auswählen. Alle vorgemerkten Fenster werden alle zwölf Sekunden geprüft, auch während angerechneter Abwesenheit bis zu acht Stunden. Pro Richtung wartet höchstens eine Notiz. Die nächste kann erst entstehen, wenn die vorige übernommen wurde. Eine manuelle Pause hält die Spielzeit an.

#### Verbindung zu den Küstenskizzen

Im Spiel gibt es bereits acht wiederkehrende Motive für die jährlichen Küstenzeichnungen. Das Wrack, die Pfahlreihe, der Torbogen und die Bake werden vom Steg aus gezeichnet. Das Licht am Kap, die drei Dächer, das Segel und die Windmühle sieht man im Fensterglas.

Wer bereits eine Zeichnung besitzt, kann sie mit dem Blick aus der Laternenkammer vergleichen. Manche Übereinstimmungen sind vollkommen plausibel. Andere werfen neue Fragen auf.

> Auf meiner Zeichnung steht die Bake rechts von der Pfahlreihe. Von hier oben sehe ich sie links davon. Ich bin noch einmal hinunter zum Steg gegangen und habe nachgesehen.

Vorhandene Zeichnungen werden rückwirkend berücksichtigt.

### 7. Einrichtung und Ausbau der Laternenkammer

Unter **Werkbank → Laternenkammer** stehen sechs Aufträge zur Wahl. Sie teilen sich den Arbeitsplatz mit den übrigen Werkbankaufträgen.

| Gegenstand | Holz | Fisch | Münzen | Dauer |
|---|---:|---:|---:|---:|
| Gepolsterter Hocker | 4.000 | – | 6.000 | 20 Min. |
| Beobachtungspult | 12.000 | – | 18.000 | 1 h |
| Fernrohrhalterung | 8.000 | – | 24.000 | 2 h |
| Geflochtener Läufer | 2.000 | 4.000 | 8.000 | 30 Min. |
| Katzenpolster | 2.000 | 1.000 | 4.000 | 15 Min. |
| Messinggeländer | 10.000 | – | 30.000 | 3 h |
| **Gesamt** | **38.000** | **5.000** | **90.000** | **7 h 5 Min.** |

**Aufstellen** und **Wegräumen** sind kostenlos. Der gepolsterte Hocker und das Katzenpolster ersetzen die schlichten Sitz- und Liegeplätze. Das Messinggeländer ergänzt den Handlauf der Wendeltreppe und die Beschläge am Fenster. Der breite, blaugrüne Läufer hat eine helle Borte, Fransen und drei Reihen Rauten.

**Ältere Spielstände.** Kleines Bücherregal, Werkzeugschrank und Wandregal für Instrumente sind seit 0.40.12 entfallen. Für fertige, weggeräumte und bereits bezahlte laufende Aufträge erhält der Spieler Holz und Münzen einmalig zurück. Unbezahlte Vormerkungen entfallen. Die Werkbank bleibt für neue Aufträge frei.

### 8. Die Kerbe im Fensterrahmen

Nach Abschluss von Kapitel X entdeckt der Wärter bei einer manuellen Beobachtung im Westen eine Kerbe im Messing am Westfenster. Bei einer zweiten manuellen Beobachtung an einem späteren Inseltag erkennt er eine weitere Linie. Vormerkungen zählen für diese beiden Schritte nicht. Im Beobachtungsbuch führt **Das Glas polieren** zurück in die Kammer. Nach zwölf Sekunden Polieren wird im Rahmen ein kleiner Anker sichtbar.

> Ich wollte heute nur den Grünspan aus der Ecke am Fenster entfernen. Unter dem Lappen kam eine feine Zeichnung zum Vorschein. Den kleinen Anker habe ich schon einmal in der Hand gehalten.

Wer den Messingschlüssel bereits gefunden hat, erkennt unmittelbar den Zusammenhang. Alle anderen erhalten den Hinweis, bei Vollmond mit dem Ruderboot Treibgut zu bergen. Hier endet der spielbare Handlungsstrang von 0.40.

<a id="restaurierung"></a>

## Teil II · Version 0.41 – Was die Flut zurückbringt

*Planungsstand. Kapitel XI, Keller, Restaurierung und die Funktionen der restaurierten Instrumente sind für eine spätere Erweiterung vorgesehen. Kosten und Zeiten dafür sind Vorschläge.*

### 9. Die Restaurierung als langfristige Spielmechanik

Bestimmte Fundstücke erhalten eine eigene Geschichte und eine praktische Verwendung.

**Entdecken → Untersuchen → Vorbereiten → Restaurieren → Ausprobieren → Verwenden**

Jeder Gegenstand wird einmal restauriert. Seine Funktion bleibt anschließend dauerhaft erhalten. Es gibt keinen zufälligen Fehlschlag, keinen Verschleiß und keinen Verlust seltener Gegenstände.

### 10. Kapitel XI – Der kleine Anker

Der Einstieg setzt den Abschluss von Kapitel X, Zugang zur Laternenkammer, Bootshaus, Ruderboot, Werkbank und die entdeckte Kerbe im Fensterrahmen voraus. Die meisten Voraussetzungen sind durch den bisherigen Kapitelverlauf bereits erfüllt. Eine zusätzliche starre Grenze von 500 Stunden ist für den Einstieg nicht vorgesehen.

#### Schritt 1 · Eine vertraute Form

Der Wärter vergleicht den Anker am Fensterrahmen mit seinen Zeichnungen. Wer das Sternbild „Der Anker“ noch nicht entdeckt hat, erhält einen Hinweis auf die Sternwarte in einer klaren Nacht zwischen Mitternacht und drei Uhr.

> Den Ring oben habe ich zuerst für einen Stern gehalten. Als ich das Blatt umdrehte, wusste ich plötzlich wieder, wo ich diese Form gesehen hatte.

#### Schritt 2 · Der Messingschlüssel

Der Schlüssel kann bei Vollmond mit dem Ruderboot beim Bergen von Treibgut gefunden werden. Wer ihn bereits besitzt, überspringt die Suche und untersucht ihn unmittelbar am Schreibtisch.

#### Schritt 3 · Der Abdruck

An der Werkbank fertigt der Wärter einen Abdruck des Schlüssels an. Nach einem Inseltag, also 24 Minuten, zeigt der Abdruck neben dem Anker drei kleine Einkerbungen.

#### Schritt 4 · Unter den Bohlen

Im Bootshaus fällt dem Wärter auf, dass drei Befestigungen des Fußbodens denselben Abstand besitzen wie die Kerben auf dem Abdruck. Er lockert die Bohlen. Darunter befindet sich eine alte Seekiste.

#### Schritt 5 · Die verschlossene Kiste

Der Schlüssel passt. Der Spieler öffnet die Kiste selbst. Die Kamera zeigt eine kleine Detailansicht des Inhalts.

- Ein angelaufener Messingkompass
- Eine stehen gebliebene Gezeitenuhr
- Ein beschädigter Sextant
- Eine zusammengerollte Zeichnung
- Ein kleines ledergebundenes Heft
- Ein Stück blaues Tuch
- Ein handgeschriebener Zettel

> Die Instrumente habe ich nach unten gebracht. Oben ist es ihnen zu feucht geworden.

#### Schritt 6 · Die Zeichnung des Hauses

Die zusammengerollte Zeichnung zeigt einen Grundriss des Wärterhauses. Unter der Stube ist ein weiterer Raum eingezeichnet. Diesen Raum hat der Wärter bisher nie betreten.

#### Schritt 7 · Die zugemauerte Treppe

Hinter einem alten Regal entdeckt der Wärter eine verschlossene Treppenöffnung. Damit wird das Bauprojekt **Alter Keller** freigeschaltet.

#### Schritt 8 · Der erste restaurierte Kompass

Nach der Wiederherstellung des Arbeitsplatzes und des Kompasses stellt der Wärter das Instrument in der Laternenkammer auf. Die Nadel richtet sich aus. Als er die Peilung mit der Kerbe am Fenster vergleicht, erkennt er, dass sie genau auf eine Stelle jenseits des bekannten Felsbogens weist.

> Ich habe den Kompass heute zum dritten Mal auf die Fensterbank gestellt. Die Nadel kam jedes Mal an derselben Stelle zur Ruhe. Draußen war nichts als Wasser.

Damit endet Kapitel XI.

<a id="keller"></a>

### 11. Ein neuer Raum – Der alte Keller

Der Keller bildet das handwerkliche Zentrum der Restaurierung. Unter einer niedrigen Gewölbedecke aus Naturstein stehen ein großer Arbeitstisch, Schubladenschränke mit Messinggriffen und Regale mit Ersatzteilen. Kleine halbhohe Fenster werfen Licht auf die alten Holzbalken. Im Licht schweben Staubpartikel.

Eine schwere Öllampe, ein kleiner gusseiserner Ofen und die geöffnete Seekiste stehen nahe der Treppe zur Stube. Am Boden gibt es dunkle Stellen, an denen früher Feuchtigkeit eingedrungen ist. In einer Ecke liegen zusammengerollte Segeltücher. Der Keller soll alt, geschützt und ein wenig geheimnisvoll wirken.

```text
╭──────────────────────────────────────────────────────────╮
│                   Steingewölbe                           │
│       ╭───────╮                    ╭───────╮             │
│       │Fenster│                    │Fenster│             │
│       ╰───────╯                    ╰───────╯             │
│                                                          │
│  Regal          Öllampe             Teile und Werkzeug   │
│  ┌──────┐      ┌───────────────┐     ┌─────────────┐     │
│  │Bücher│      │  Instrument   │     │ Schubladen  │     │
│  │Kisten│      │ Arbeitstisch  │     │ Ersatzteile │     │
│  └──────┘      └───────────────┘     └─────────────┘     │
│                                                          │
│  Ofen         Hocker    Katze           Treppe hinauf    │
│                                                          │
│         Alte Seekiste          Fässer                    │
╰──────────────────────────────────────────────────────────╯
```

#### Bauabschnitte

| Bauabschnitt | Holz | Fisch | Münzen | Dauer |
|---|---:|---:|---:|---:|
| Treppenzugang freilegen | 6.000 | 1.500 | 8.000 | 2 h |
| Gewölbe und Wände sichern | 18.000 | 4.000 | 24.000 | 8 h |
| Boden erneuern | 24.000 | 3.000 | 20.000 | 8 h |
| Kellerfenster einsetzen | 8.000 | 2.000 | 18.000 | 4 h |
| Arbeitstisch aufbauen | 20.000 | 4.000 | 30.000 | 8 h |
| Werkzeugschränke einrichten | 16.000 | 2.000 | 24.000 | 6 h |
| **Gesamt** | **92.000** | **16.500** | **124.000** | **36 h** |

Bereits nach dem Freilegen des Zugangs kann der Keller betreten werden. Jeder abgeschlossene Abschnitt verändert die Darstellung dauerhaft. Während der Bauarbeiten sieht man Bretterstapel, abgestützte Balken, Werkzeug und zugedeckte Gegenstände.

Nach dem Aufbau des Arbeitstisches kann die erste Restaurierung beginnen. Die Werkzeugschränke werden für komplexere Instrumente benötigt.

Im Keller kann der Wärter Instrumente untersuchen, Messing polieren, kleine Zahnräder sortieren, alte Bücher durchsehen, an einer Zeichnung arbeiten, am Ofen sitzen, bei Regen dem Wasser am Kellerfenster zusehen oder die Katze in der Seekiste beobachten.

### 12. Das Restaurierungssystem

#### Ein eigener Arbeitsplatz

Bei vollständigem Ausbau können zwei Bauvorhaben, ein Fertigungsauftrag an der Werkbank, eine Restaurierung im Keller und die gewöhnliche Tätigkeit des Wärters gleichzeitig laufen. Während der Restaurierung kann der Wärter weiterarbeiten oder seinen Freizeitaktivitäten nachgehen. In freien Minuten ist er gelegentlich am aktuellen Instrument zu sehen.

| Fortschritt | Sichtbarer Zustand |
|---|---|
| 0 % | Verschmutztes und beschädigtes Fundstück |
| 1–20 % | Geöffnetes Gehäuse, erste gereinigte Teile |
| 20–45 % | Zerlegte Mechanik auf einem Tuch |
| 45–70 % | Neue und restaurierte Bauteile |
| 70–95 % | Weitgehend zusammengesetztes Instrument |
| 95–100 % | Letzte Ausrichtung und Prüfung |
| Fertig | Betriebsbereites Instrument im geöffneten Etui |

#### Beispiel der Bedienoberfläche

```text
RESTAURIERUNG

Messingkompass
Aus der Seekiste unter dem Bootshaus

Die Nadel bewegt sich wieder. Am Rand des
Glases sitzt noch ein schmaler Sprung.

█████████████░░░░░░░  65 %

Verbleibend  2 h 48 min

✓ Gehäuse gereinigt
✓ Magnetnadel gelöst
● Glas ersetzen
○ Kompass ausrichten

[ Instrument betrachten ]   [ Zum Fundstück ]
```

Der Spieler kann den Fortschritt jederzeit am Arbeitstisch betrachten. Die einzelnen Arbeitsschritte laufen automatisch durch. Die abschließende Inbetriebnahme erfolgt bewusst durch den Spieler.

<a id="instrumente"></a>

### 13. Neue Materialien

Für die erste Erweiterung kommen drei verarbeitete Materialien hinzu. Sie erscheinen an der Werkbank, beim Küstendienst und in der Restaurierungsansicht. Die obere Ressourcenleiste bleibt unverändert.

| Material | Herstellung | Verwendung |
|---|---|---|
| Feines Holz | Aus vorhandenem Holz zuschneiden | Gehäuse, Halterungen, Etuis |
| Messingteile | Über den Küstendienst bestellen | Mechanik, Gewinde, Zahnräder |
| Optisches Glas | Über den Küstendienst bestellen | Instrumente und Sichtfenster |

| Herstellung oder Lieferung | Kosten | Ertrag | Dauer |
|---|---|---:|---:|
| Feines Holz zuschneiden | 2.000 Holz | 10 | 24 Min. |
| Messingteile bestellen | 2.000 Fisch, 6.000 Münzen | 5 | 1 h |
| Optisches Glas bestellen | 1.000 Fisch, 10.000 Münzen | 3 | 2 h |

Ein Versorgungskutter bringt die Bestellungen. Für die Fahrt muss das Leuchtfeuer brennen. Eine erneute Buchung eines vollständigen achtstündigen Küstendienstes ist dafür nicht erforderlich.

Der Spieler kann mehrere Lieferungen auswählen, fehlende Materialien direkt im Restaurierungsfenster bestellen und eine weitere Bestellung vormerken. Gelieferte Teile bleiben dauerhaft im Lager. Pro Material genügt zunächst ein Vorrat von maximal 100 Einheiten. Laufende Restaurierungen können während angerechneter Abwesenheit sicher fertig werden.

### 14. Die ersten fünf Instrumente

Drei Instrumente gehören zur zentralen Geschichte. Zwei sind freiwillige Langzeitprojekte. Alle Kosten stehen in der gemeinsamen Übersicht unter Abschnitt 15.

#### 14.1 Der Messingkompass

**Alte Seekiste · Kapitel XI · 8 Stunden**

Der Kompass zeigt die Richtung des gewählten Meerblicks. Mit ihm kann der Wärter Peilungen auf der Seekarte eintragen, entfernte Beobachtungen vergleichen und Expeditionen vorbereiten. Nach der Inbetriebnahme steht er auf dem Beobachtungspult oder auf der Fensterbank, falls das Pult fehlt. Bei einer Peilung bewegt sich die Nadel kurz und kommt dann zur Ruhe. Die Raumansicht bleibt fest.

#### 14.2 Die Gezeitenuhr

**Alte Seekiste · Gezeitenbeobachtung · 16 Stunden**

Ein mechanisches Zifferblatt zeigt den gegenwärtigen Wasserstand und das nächste Hoch- oder Niedrigwasser. Im Inselkalender lassen sich kommende Gezeitenfenster mit Mondphasen vergleichen. Das hilft bei Muschelsuche, Flaschenpost, Beobachtungen am Wellenbrecher, dem Bergen von Treibgut, Küstenskizzen und späteren Grottenbesuchen.

Das vorhandene Gezeitensystem bleibt zunächst unverändert. Besondere Springtiden könnten später folgen. Die Uhr hängt sichtbar an einer Strebe der Laternenkammer.

#### 14.3 Der Sextant

**Alte Seekiste · Vorbereitung von Kapitel XII · 32 Stunden**

Mit dem restaurierten Sextanten wird **Eine Peilung vornehmen** als Beschäftigung möglich. Der Spieler wählt einen bekannten Bezugspunkt und einen entfernten Gegenstand aus. Der Wärter trägt die Beobachtung in seine Karte ein.

| Vermessungsreihe | Beteiligte Orte |
|---|---|
| Der westliche Felsbogen | Steg, Laternenkammer, Klippen |
| Die ferne Bake | Ruderboot, Laternenkammer, Kartenstube |
| Das Licht am Kap | Sternwarte, Laternenkammer, Küstenskizzen |

Wenn ausreichend Beobachtungen vorliegen, entsteht eine neue Markierung auf der Seekarte. Damit beginnt die Entdeckung der umliegenden Inselwelt.

#### 14.4 Das Schiffsbarometer

**Lieferung eines Fischers nach einer besonderen Sturmbeobachtung · Freiwilliges Komfortprojekt · 24 Stunden**

Das Barometer ergänzt die vorhandene Windfahne um einen ungefähren Wetterausblick für die kommenden ein bis zwei Inseltage. Das Wetter selbst bleibt unbeeinflusst. Das Barometer kann in der Wärterstube oder in der Laternenkammer hängen.

| Anzeige | Bedeutung |
|---|---|
| Stark fallend | Kräftiger Wetterumschwung möglich |
| Fallend | Regen oder zunehmender Wind |
| Gleichbleibend | Voraussichtlich stabile Wetterlage |
| Steigend | Aufklarendes Wetter |
| Stark steigend | Gute Aussicht auf ruhige See |

#### 14.5 Die alte Schiffslaterne

**Neuer Treibgutfund · Freiwilliges Freizeitprojekt · 12 Stunden**

Die Laterne kann am Boot oder am Eingang des Bootshauses hängen. Sie beleuchtet abendliche Ausfahrten oder den Sitzplatz vor dem Bootshaus. Hinzu kommen nächtliche Beobachtungen in der Bucht, besondere Reflexionen auf ruhigem Wasser und gemeinsame Szenen mit der Katze. Für die Freizeitdarstellung fällt kein zusätzlicher Ölverbrauch an.

> Als ich heute Abend zurückkam, brannte die kleine Laterne noch am Bug. Für einen Augenblick hatte ich zwei Leuchttürme vor mir. Einen hoch oben auf dem Felsen und einen unmittelbar vor meinen Knien.

<a id="bilanz"></a>

### 15. Gesamtumfang und Wirtschaft

#### Restaurierungen

| Instrument | Feines Holz | Messingteile | Optisches Glas | Münzen | Dauer |
|---|---:|---:|---:|---:|---:|
| Messingkompass | 5 | 8 | 1 | 8.000 | 8 h |
| Gezeitenuhr | 10 | 15 | 2 | 16.000 | 16 h |
| Sextant | 15 | 25 | 5 | 32.000 | 32 h |
| Schiffsbarometer | 10 | 18 | 3 | 24.000 | 24 h |
| Schiffslaterne | 8 | 12 | 4 | 18.000 | 12 h |
| **Gesamt** | **48** | **78** | **15** | **98.000** | **92 h** |

Für die Herstellung und Lieferung aller Materialien sind auf volle Liefermengen aufgerundet fünf Holzzuschnitte, 16 Messinglieferungen und fünf Glaslieferungen nötig. Zusammen kosten sie 10.000 Holz, 37.000 Fisch und 146.000 Münzen.

#### Beide Erweiterungen zusammen

| Bereich | Holz | Fisch | Münzen |
|---|---:|---:|---:|
| Einrichtung der Laternenkammer (0.40) | 38.000 | 5.000 | 90.000 |
| Wiederherstellung des Kellers | 92.000 | 16.500 | 124.000 |
| Materialien | 10.000 | 37.000 | 146.000 |
| Restaurierungen | – | – | 98.000 |
| **Gesamt** | **140.000** | **58.500** | **458.000** |

Bei vollständig ausgebauter Linse bringen zehn Sekunden Leuchtfeuer zwölf Münzen ein. Das entspricht 4.320 Münzen pro Stunde. Ausgehend von einem leeren Geldbeutel sind für 458.000 Münzen rund 106 Stunden Brenndauer nötig, sofern alle Einnahmen Platz finden und keine anderen Ausgaben anfallen. Tätigkeiten und Bauvorhaben können sich überschneiden.

| Inhalt | Angestrebter Zeitraum |
|---|---:|
| Erste Besichtigung der Laternenkammer | Sofort nach Freischaltung |
| Alle sechs Stücke der Laternenkammer | 7 h 5 Min. reine Werkbankzeit, rund 21 h Brenndauer für die Münzen ab null bei Linsenstufe 5 |
| Erste zwölf Beobachtungen | 10–50 h |
| Kapitel XI | 40–70 h |
| Vollständige Kellerrestaurierung | 36 h reine Bauzeit |
| Alle fünf Instrumente | 92 h reine Restaurierungszeit |
| Gesamte Erweiterung | Etwa 130–220 h |

Die Zeiten für Beobachtungen, Kapitel XI und den Gesamtumfang sind Schätzungen. Die Werkbankzeit für die Laternenkammer ergibt sich aus den sechs umgesetzten Aufträgen. Die Planwerte für die Restaurierung sollten vor der Umsetzung mit unterschiedlichen Besuchsrhythmen und bestehenden Spielständen simuliert werden.

### 16. Neue Sammlungen und persönliche Erinnerungen

| Kategorie über beide Erweiterungen | Umfang |
|---|---:|
| Horizontbeobachtungen (bereits in 0.40) | 12 |
| Historische Instrumente | 5 |
| Fundstücke aus der Seekiste | 4 |
| Gemeinsame Geschichten mit der Katze (davon drei in der Laternenkammer) | 6 |
| Besondere Lichtbeobachtungen | 6 |
| Kleine Geschichten aus dem Keller | 5 |
| **Gesamt** | **38 Einträge, davon 15 in 0.40** |

#### Besondere Lichtbeobachtungen

**Der kleine Regenbogen**

Bei tief stehender Sonne bricht sich das Licht an der Fresnel-Linse. Die Farbstreifen auf dem Fußboden sind bereits in 0.40 sichtbar. Geplant ist ein eigener Sammeleintrag für diesen Moment. Der Regenbogen über dem Meer folgt weiterhin dem Sonnenstand.

**Die zweite Flamme**

In einer kalten Nacht spiegelt sich die Flamme in einer beschlagenen Scheibe.

**Schnee im Licht**

Der Wärter beobachtet, wie die Schneeflocken für einen kurzen Moment im Lichtkegel stillzustehen scheinen.

**Der Schatten eines Vogels**

Eine Möwe fliegt unmittelbar am Fenster vorbei und wirft einen großen Schatten durch den Raum.

**Der lange Abend**

Am längsten Abend des Inseljahres fällt Sonnenlicht bis auf die oberste Stufe der Wendeltreppe.

**Eine Umdrehung zu viel**

Eine einzelne Lichtreflexion bewegt sich noch ein kleines Stück weiter, nachdem die übrigen bereits verschwunden sind. Dieser letzte Eintrag gehört zu den seltenen unheimlichen Momenten des Spiels.

<a id="ausblick"></a>

### 17. Ausblick auf Kapitel XII – Ein Strich am Horizont

Kapitel XII wird inhaltlich vorbereitet und erst mit einer folgenden Erweiterung vollständig umgesetzt. Der restaurierte Sextant und der Messingkompass bilden die Grundlage.

Über mehrere Inseljahre hinweg nimmt der Wärter Peilungen eines entfernten Lichts vor. Er vergleicht sie mit den alten Küstenskizzen und den Zeichnungen der zweiten Küste. Allmählich entsteht auf der Seekarte ein neuer Umriss. An einer Stelle erhebt sich ein Gebäude.

Ein Leuchtturm.

Seine Laternenkammer ist dunkel.

> Ich habe heute die Entfernung noch einmal nachgerechnet. Mit meinem kleinen Ruderboot würde ich für den Hinweg länger brauchen, als mir lieb ist. Als ich später im Bootshaus saß, habe ich zum ersten Mal darüber nachgedacht, wie viel Platz ein Mast zwischen den beiden Dachbalken hätte.

Damit ist der Übergang zum späteren Bau eines Segelbootes vorbereitet.

### 18. Integration in das bestehende Spiel

#### Spielstände und Zeit

- Bestehende Spielstände bleiben vollständig erhalten. Ein Neustart ist nicht erforderlich.
- Gefundene Schlüssel, Sternbilder und Küstenskizzen werden berücksichtigt.
- Abgeschlossene Kapitel bleiben abgeschlossen.
- Neue Räume und Instrumente erscheinen entsprechend dem vorhandenen Fortschritt.
- Alle bestehenden Zeitmodi und die achtstündige Offline-Grenze werden respektiert.
- Eine manuelle Pause unterbricht auch Restaurierungen und Lieferungen.

#### Bedienung

Die vorhandene Hauptleiste bleibt unverändert.

| Bestehender Bereich | Ergänzung |
|---|---|
| Aussicht | Laternenkammer und Keller |
| Aufgaben → Freizeit | Neue Beschäftigungen |
| Ausbau → Bauprojekte | Kellerabschnitte |
| Ausbau → Küste | Materialbestellungen |
| Werkbank | Laternenkammer und Materialverarbeitung |
| Werkbank → Restaurierung | Gefundene Instrumente und Arbeitsfortschritt |
| Tagebuch | Kapitel XI |
| Sammelbuch | Beobachtungen und Instrumente |
| Inselkalender | Gezeitenvorschau nach Restaurierung |
| Kartenstube | Peilungen und neue Kartenmarkierungen |

#### Englische Spielbegriffe der Laternenkammer und der geplanten Erweiterung

| Deutsch | Englisch |
|---|---|
| Hoch über dem Meer | High above the sea |
| Laternenkammer | Lantern room |
| Meerblick | Sea view |
| Zur Laternenkammer | To the lantern room |
| Horizontbeobachtungen | Horizon sightings |
| Beobachtungsbuch | Observation book |
| Ausschau halten | Keep watch |
| Bei Abwesenheit vormerken | Watch while away |
| Ins Buch übernehmen | Add to the book |
| Mit Küstenskizzen vergleichen | Compare with coastal sketches |
| Was die Flut zurückbringt | What the tide brings back |
| Der kleine Anker | The little anchor |
| Alter Keller | Old cellar |
| Restaurierung | Restoration |
| Restaurierungstisch | Restoration bench |
| Messingkompass | Brass compass |
| Gezeitenuhr | Tide clock |
| Sextant | Sextant |
| Schiffsbarometer | Marine barometer |
| Schiffslaterne | Ship’s lantern |
| Feines Holz | Fine timber |
| Messingteile | Brass fittings |
| Optisches Glas | Optical glass |

### 19. Umsetzungsstand und nächste Schritte

| Reihenfolge | Arbeitspaket | Stand oder Priorität |
|---|---|---|
| 1 | Feste Raumansicht und vier Meerpanoramen | Umgesetzt in 0.40 |
| 2 | Mittige Fresnel-Linse und synchronisierte Lichtmechanik | Umgesetzt in 0.40 |
| 3 | Wetter, Jahreszeiten, Beleuchtung und richtungsabhängige Aussichten | Umgesetzt in 0.40 |
| 4 | Wärteranimationen und Lampenwartung | Umgesetzt in 0.40 |
| 5 | Freizeit, Katze und sechs Werkbankstücke | Umgesetzt in 0.40 |
| 6 | Zwölf Horizontbeobachtungen, Vormerkungen und Sammelbuch | Umgesetzt in 0.40 |
| 7 | Die Kerbe im Fensterrahmen | Umgesetzt in 0.40 |
| 8 | Kapitel XI und Entdeckung der Seekiste | Sehr hoch |
| 9 | Keller mit sichtbaren Bauphasen | Sehr hoch |
| 10 | Restaurierungssystem und Materiallieferungen | Sehr hoch |
| 11 | Messingkompass, Gezeitenuhr und Sextant | Sehr hoch |
| 12 | Barometer und Schiffslaterne | Hoch |
| 13 | Langzeitbalance, Übersetzungen und Spielstandprüfungen | Sehr hoch |

Für die späteren Instrumente bleiben die vier Fenster, der Zugang zur Wendeltreppe und die freie Fläche vor dem Linsensockel erhalten. Die Peilung knüpft an den gewählten Meerblick an.

### 20. Entscheidungen für die weitere Planung

Die Laternenkammer ist früh zugänglich und wächst mit dem Spielstand. Die spätere Restaurierung soll nach Kapitel X an den Anker am Westfenster anknüpfen. Wie die Laternenkammer soll auch der Keller ein animiertes Diorama mit eigenen Beschäftigungen für die Katze werden. Für fünf historische Instrumente genügen zunächst drei zusätzliche Materialien. Die Lampenwartung bleibt unkompliziert. Jedes Instrument wird einmal restauriert.

Bereits gesammelte Gegenstände erhalten rückwirkend Bedeutung. Das Geheimnis der zweiten Tasse bleibt offen. Der entfernte, erloschene Leuchtturm bereitet das nächste große Ziel vor.

Oben steht der Wärter zwischen Glas und Licht und schaut in die Ferne. Unten sitzt er zwischen alten Werkzeugen und versucht herauszufinden, was vor seiner eigenen Wache geschehen ist.
