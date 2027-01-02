# Browserprüfungen und Bildvergleich

## Bedienflächen und Szenen

Nach dem Build öffnet `node checks/previewFull.mjs` einen lokalen Testserver. Der ausgegebene Link führt zum Fangbuch einer vollständig ausgebauten Probewache mit allen zehn Kapiteln, Möbeln und Sammlungen. Der Server verwendet einen eigenen Port. Beim erneuten Öffnen bleibt die Probewache erhalten.

Nach dem Build prüft `node checks/toolbar.mjs` das direkte Wechseln zwischen den Fenstern, die Animationen und die Ortsauswahl in einer neuen und einer fortgeschrittenen Wache. Die untere Leiste muss erreichbar bleiben, ohne dass die Zeichenfläche beim Öffnen geleert wird. Beim Tabwechsel prüft der Test die Fenstermaße, die Position der Reiter und die Rückkehr zur vorherigen Scrollposition.

`npm run check:start` prüft den Startbildschirm auf Desktop und Smartphone. Die Prüfung umfasst das Insellogbuch vor der ersten Wache, die Küste in 1× und 4×, den ersten Start, Optionen, Rückkehr und Pause sowie den Schutz vorhandener und unlesbarer Spielstände. Die übrigen Spielprüfungen wählen beim Laden automatisch die vorhandene Wache oder ein neues Spiel.

`npm run check:layout` besucht alle sechs Ansichten mit voller Einrichtung bei acht Fenstergrößen. Für Wegweiser, Katzenkorb, Ofen, Werkbank und Grammophon müssen die Mitte und mindestens 360 von 400 über die Fläche verteilten Punkte erreichbar sein. Der Test prüft auch den Formatwechsel im Schlafzimmer und die Ziele nach Zoom und Verschieben. In zwei kleinen Touchformaten und am Desktop öffnet er die Menüs an der Küste und in der Stube, darunter Fensterhinweis und Fensterfreizeit getrennt. Mit gesetztem `PREVIEW_DIR` speichert er die Ansichten für den Bildvergleich.

## Bauprojekte und Inselalltag

Der [Prüfbericht zu „Was mit den Jahren bleibt“](Erweiterung-0.36.md) ordnet die Prüfungen den Abschnitten des Konzepts zu und vergleicht die Kapitelzeiten für drei Spielweisen.

`npm run check:construction` prüft auf Desktop und Smartphone mit gesteuerter Uhr einen Bau, das Vormerken und Aufheben eines Folgeauftrags, die Fertigstellung nach dem Neuladen und alle zwanzig Projekte. Er wechselt zwischen Grundausbau, Insel und Küste und prüft, ob abgeschlossene Bauten eingeklappt sind und sich wieder anzeigen lassen. Zum Rundgang gehören auch der Weg in die Bucht und zurück, Tee auf der überdachten Bank, eine Bienenbeobachtung, der Netzfang und ein Räuchergang für die Flößer. Mit `-- --screenshots` entstehen zusätzlich Bilder im temporären Verzeichnis oder unter `PREVIEW_DIR`.

`npm run check:bay` spielt Kapitel VII auf beiden Bildschirmgrößen vom ersten Aufenthalt im Bootshaus bis zur Zeichnung im Archiv. Nach dem Neuladen prüft der Test die Rückkehr in die Bucht und das Angeln im Boot. Mit gesetztem `PREVIEW_DIR` speichert er die Ansichten dort.

`npm run check:years` prüft die Kartenstube, die Bilderwand mit Jahresblättern und Kapitelzeichnungen, den Jahrgangsvergleich und die letzten beiden Kapitel auf Desktop und Smartphone. Mit gesetztem `PREVIEW_DIR` speichert der Test die Ansichten dort.

`npm run check:economy` spielt alle zehn Kapitel und alle Inselprojekte mit regulären Vorräten durch. Bei Besuchen alle zehn Minuten in den ersten 40 Stunden und danach stündlich prüft der Test für jedes Kapitel den Zielzeitraum aus Abschnitt 4.4 des Konzepts. Sechs weitere Durchläufe vergleichen unterschiedliche Besuchsabstände und die Vorbereitung vor einer Pause. Alle sieben prüfen Sicherungen, den Küstendienst und den Langzeitbetrieb bis 2.500 Stunden. Der [Balancingbericht](Balancing-0.37.md) stellt die Ergebnisse gegenüber.

`test/extension.test.js` prüft die Bauzeiten, die Rundgänge zu Baustellen, den parallelen Fertigungsplatz, die gemeinsame Vormerkung und die Übernahme älterer Spielstände.

`npm run check:cliffs` prüft auf Desktop und Smartphone den Aufstieg am Waldweg, das Fernrohr, die Nebelglocke und Kapitel VIII mit verpasster Nebelbank. Nach dem Neuladen prüft der Test die Kapitelübersicht, das Sternbild im Archiv und die Schiffsbeobachtung im Sammelbuch. Mit gesetztem `PREVIEW_DIR` speichert er die Ansichten dort.

## Gemeinsame Geschichten

`npm run check:stories` prüft die Bank, den ersten Schnee, die Glut, den Heimweg vom Steg und das gemeinsame Warten am Fenster. Die Probe stellt auch passende Wetterlagen für Möwe, warmen Stein, Bienen, Robbe und Nachtfalter her. Sie läuft in Chrome auf dem Desktop und im emulierten Hoch- und Querformat mit gesteuerter Uhr. Mit `-- --preview` speichert sie Bilder im temporären Verzeichnis oder unter `PREVIEW_DIR`.

`npm run check:stories:hour` lässt das Diorama eine Stunde in Echtzeit laufen. Zu Beginn raucht der Wärter auf der Bank und die Katze kommt aus der Stube dazu. Danach entscheiden die beiden selbst. Alle fünf Sekunden prüft der Lauf, ob das Bild weiterläuft und der Spielstand gespeichert wird. Am Ende vergleicht er Vorräte, Münzen, Leuchtkraft, Energie und Schlaf mit einer unabhängigen Berechnung derselben Zeitspanne. Der Rechner muss während der Stunde wach bleiben.

## Über die Insel

`npm run check:outings` prüft die neun Beschäftigungen auf der Galerie, den Klippen, am Waldweg, im Garten, unter dem Vordach und am Stubenofen. Chrome bedient das Freizeitmenü und die Orte im Bild auf Desktop sowie im emulierten Hoch- und Querformat. Der Test prüft auch den Wechsel vom Angeln, die Kamerawahl und die Ruhepose in 1×. Mit `-- --preview` entstehen Bildausschnitte im temporären Verzeichnis oder unter `PREVIEW_DIR`. Die Tonfolge der Mundharmonika prüft `npm run check:scene`.

## Die lange Wache

`npm run check:diorama` prüft auf Desktop und Smartphone den bewussten Start, die Kamerawahl, das Lampenzeichen und die Rückkehr per Klick, Tipp und Escape. Auf dem Desktop prüft Chrome auch das Vollbild. Eine gesteuerte Uhr simuliert pro Format eine Stunde in Fünf-Sekunden-Schritten. Mit `-- --preview` entstehen zusätzlich Bilder im temporären Verzeichnis oder unter `PREVIEW_DIR`.

Zwei weitere Durchläufe starten im Schlafzimmer mit „Dem Wärter folgen“. Beim Zugvogelschwarm zeigt eine Kamera das Schlafzimmer und die andere die Küste. Nach einer simulierten Stunde müssen die gespeicherten Spielstände samt Tagebuch bis auf den Schalter für den automatischen Inselalltag übereinstimmen. Die Sturmprobe verfolgt den Wärter von Bank und Steg bis ans Stubenfenster und prüft, dass er eine kurze Aufhellung abwartet.

## Bewohnte Zimmer

`npm run check:graphics -- --home` vergleicht auf Desktop und Smartphone die leeren und vollständig eingerichteten Zimmer bei gleichem Licht. Der Test räumt jedes Stück einzeln weg und prüft, ob nach dem Aufstellen wieder dasselbe Bild erscheint. Er prüft beide Fenster und das Licht der Messinglampe. Die historischen Wetterbilder bleiben dem vollständigen Grafikvergleich vorbehalten.

## Auf leisen Pfoten

`npm run check:cat` prüft Einladungen während des Fischens, Wechsel zwischen den drei Ansichten, den Wollfaden, den Brief, die Falterjagd und den Hinweis am Fenster auf Desktop und Smartphone. Für diese Probe nimmt die Katze jede freie Einladung sofort an. Verzögerungen und Ablehnungen prüft `test/catLife.test.js`. Mit `-- --preview` landen die Aufnahmen im temporären Verzeichnis oder im Ordner aus `PREVIEW_DIR`.

## Der Mann im Sessel

`npm run check:rooms` prüft die Freizeit in beiden Zimmern auf dem Desktop und in zwei Smartphone-Formaten. Mit `-- --preview` entstehen zusätzlich Standbilder im temporären Verzeichnis oder im Ordner aus `PREVIEW_DIR`. Für die Aufnahmen ist der Abwesenheitshinweis ausgeblendet.

## Schritt 9 · Bedienung und Dauerlauf

`npm run check:acceptance` startet Chrome mit einem lokalen Vite-Server und isolierten Spielständen. `npm run check:acceptance -- --quick` lässt die Zeitmessung und den Dauerlauf aus.

- Je 216 Kombinationen auf Desktop und im emulierten Hochformat decken 18 Wetter- und Lichtsituationen, Küste und Stube, 0, 1 und 100 % Licht sowie beide Bewegungseinstellungen ab. Geprüft werden Wetterwerte, sichtbare Ebenen, Lichtkegel, Lichtschein, Bildänderungen bei laufender Animation und unveränderte Pixel im Standbild bei fester Spielzeit.
- Bei Regen und Schneefall vergleicht der Test die Wetterwerte nach Zoomen, Betreten der Stube, Neuladen und Hinausgehen. Dazu gehören auch Frost und die Höhe der Schneedecke. Im emulierten Hochformat wechselt er in der Stube zusätzlich ins Querformat und zurück und vergleicht dabei Spielstand und Auflösung.
- An Tag 6251 mit großen Vorräten werden die Höhe der Menüleiste und die Platzierung der Anzeigen bei 16 Fenstergrößen von 320 × 568 bis 1920 × 1080 geprüft. Bei 568 × 320 muss die Seekarte in der Stube unterhalb der Vorratsanzeige frei bleiben. Dazu kommen Ziehen per Touch, Ansichtswechsel, Tastaturfokus, Escape und die Bedienung mit ausgeschalteten Animationen.
- Zwei echte Tabs wechseln viermal den Vordergrund. Die Prüfung wartet auf den Sichtbarkeitswechsel des Browsers und versetzt die Uhr um neun Stunden, null Sekunden, eine Sekunde und 16 Sekunden. Der Vergleich mit der Spielrechnung umfasst die Achtstundengrenze, das Tagesdatum, Restzeiten, Fänge, Münzen, die Flut und das Neuladen.
- Der Zeitraffer durchläuft je Größe 100 Inseltage in Schritten von zwei Spielstunden mit 600 Ansichtswechseln. Er prüft die Anzahl der Ticker-Einträge und Grafikobjekte, vergleicht 20 Zwischenstände mit dem Browserspeicher und den Endstand nach dem Neuladen mit fünf gebündelten Achtstundenberechnungen.

### Winter auf der Insel

`npm run check:scene -- --screenshots` prüft die wachsende Schneedecke auf dem Dach, Eisblumen am Fenster und ruhende Flocken bei reduzierter Bewegung. Die Winterbilder für beide Größen liegen als `alone-*.png` im temporären Verzeichnis.

Im ersten Inseljahr liegt an Tag 16 um 02:40 Uhr Raureif auf dem Gras. An Tag 20 um 06:00 Uhr schneit es kräftig. Um 10:30 Uhr hat der Schneefall aufgehört und das Dach ist noch weiß.

### Partikeldichte und Messung bei Regen mit Version 0.11.3

Bei weniger als 21 Bildern pro Sekunde in zwei aufeinanderfolgenden Messfenstern von je zwei Sekunden halbiert das Spiel die Dichte von Regen, Fenstertropfen, kleinen Wellenkämmen und Gischt, bei anhaltender Last bis auf ein Viertel. Sechs Fenster mit mindestens 23 Bildern pro Sekunde erhöhen sie wieder um eine Stufe. Standbilder, verdeckte Tabs und Unterbrechungen ab einer halben Sekunde unterbrechen die Messreihe. Die Stufe gehört nur zur laufenden Ansicht und wird nicht gespeichert.

Der vollständige Browserlauf begrenzt den Ticker zusätzlich vorübergehend auf 15 Bilder pro Sekunde. Bei festgehaltener Szene prüft er beide Stufen, die unveränderte Lichtrichtung, Regenstärke und Spielrechnung und nach Rückkehr zu 24 Bildern pro Sekunde das ursprüngliche Bild Pixel für Pixel. Auf dem Desktop läuft dieser Test am Steg und im Hochformat in der Stube.

Der echte Pixi-Ticker läuft mit der Begrenzung auf 24 Bilder pro Sekunde. Nach zehn Aufwärmbildern werden 360 Intervalle je Ansicht erfasst. Der Test verlangt im Mittel mindestens 23 Bilder pro Sekunde, beim 95. Perzentil weniger als zwei Bildintervalle zwischen Bildern und weniger als ein Bildintervall für das Zeichnen.

| Chrome unter Windows | Ansicht | Bilder/s | Bildabstand p95 | Ticker mit Zeichnen p95 |
| --- | --- | ---: | ---: | ---: |
| Desktop 1440 × 900 | Küste | 23,76 | 48,40 ms | 2,40 ms |
| Desktop 1440 × 900 | Stube | 23,77 | 47,90 ms | 2,50 ms |
| Hochformat 390 × 844, DPR 3 | Küste | 23,77 | 48,20 ms | 2,90 ms |
| Hochformat 390 × 844, DPR 3 | Stube | 23,75 | 48,50 ms | 2,80 ms |

In einer zusätzlichen Stichprobe mit Chrome 159.0.8154.58 im emulierten Hochformat war die CPU über die Chrome-Entwicklertools um den Faktor sechs verlangsamt. Der Ticker war für 13 Sekunden auf 15 Bilder pro Sekunde begrenzt, während es durchgehend regnete. Die Tabelle zeigt den Median der Zeit für Ticker und Zeichnen je Bild. Die Stufen folgten bei laufender Animation aufeinander, daher sind die Werte Richtwerte.

| Ansicht | Volle Dichte | Hälfte | Viertel |
| --- | ---: | ---: | ---: |
| Küste | 14,7 ms | 12,0 ms | 10,4 ms |
| Stube | 16,2 ms | 9,9 ms | 8,7 ms |

### Echtzeitlauf

Der [Abnahmebericht für 4×](graphics/abnahme.md) ergänzt die älteren Messungen. Für seltene Erscheinungen protokolliert der Test nach der Sichtprüfung den Zeitpunkt und die Art der Beobachtung. Die Kontrollrechnung spielt diese Ereignisse in zeitlicher Reihenfolge nach und prüft die Zeitfenster und die Einmaligkeit unabhängig vom gespeicherten Logbuch.

`npm run check:realtime` startet zwei isolierte Chrome-Profile auf demselben Windows-Rechner. Nach zwei Sekunden Aufwärmzeit laufen die Wachen zwei Stunden parallel mit eingeschalteter Bewegung, Angelauftrag und Ölvorrat. Spieluhr, Wetter und automatische Speicherung laufen in Echtzeit. Für einen kurzen Probelauf lässt sich die Dauer in Minuten über `ALONE_MINUTES` einstellen.

Vor jedem Wechsel zwischen Steg und Stube vergleicht der Test einmal pro Minute den laufenden und den automatisch gesicherten Stand mit einer jeweils vom Startzeitpunkt aus berechneten Wache. Er prüft Uhrabweichung, Sichtbarkeit, Ticker, Grafikobjekte und nach dem Neuladen nochmals beide Spielstände. Der Mittelwert muss mindestens 23 Bilder pro Sekunde erreichen. Die Speicherstichproben betreffen nur den JavaScript-Heap.

Am 17. Dezember 2026 liefen beide Profile mit Version 0.11.11 in Chrome 159.0.8154.58 von 20:23 bis 22:23 Uhr MEZ. Pro Profil stimmten alle 120 Stichproben und die Spielstände nach 119 Ansichtswechseln und dem Neuladen in der Stube mit der Kontrollrechnung überein. Die Anzahl der Ticker-Einträge blieb konstant. In beiden Profilen blieb die volle Partikeldichte erhalten.

| Profil | Laufzeit | Bilder/s im Mittel | Niedrigstes Minutenmittel | Grafikobjekte | JS-Heap |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop 1440 × 900 | 120 min | 23,76 | 23,74 | 26–29 | 12,45–26,21 MB |
| Hochformat 390 × 844, DPR 3, emuliert | 120 min | 23,76 | 23,74 | 26–29 | 12,27–19,45 MB |

Beim ersten Durchlauf mit 0.11.3 waren die zwei Stunden und sämtliche Stichproben abgeschlossen, als der Test nach dem Neuladen in der Stube vergeblich auf die Position der Außentür wartete. Die Prüfung wartet jetzt auf das erste gezeichnete Bild. Auch der Kurztest mit `npm run check:acceptance -- --quick` lädt einen simulierten Zwei-Stunden-Spielstand in beiden Ansichten neu.

Bei der Nachprüfung mit 0.18.1 bestand der vollständige Browserlauf in beiden Größen einschließlich der 100 simulierten Inseltage, 600 Ansichtswechsel und der Rückkehr zur vollen Partikeldichte. Ein zusätzlicher Echtzeitlauf über 90 Sekunden mit Neuladen in der Stube erreichte im Mittel 23,73 Bilder/s auf dem Desktop und 23,74 Bilder/s im emulierten Hochformat.

### Offener Gerätenachweis

Die Messungen im Hochformat verwenden Touch-Emulation. Für einen Test auf einem echten Telefon war kein Gerät verfügbar. Bei einer Nachmessung Modell, Betriebssystem und Browserversion festhalten, Regen an der Küste und in der Stube messen und nach Drehen, Zoomen und einem Hintergrundwechsel den Spielstand prüfen.

## Erste Wache

Mit `npm run check:watch` spielt Chrome die erste Geschichte auf dem Desktop und im emulierten Hochformat ohne Ton und mit reduzierter Bewegung durch. Der Test lädt nach den einzelnen Beobachtungen neu und überspringt die Flut durch simulierte Abwesenheit. Er prüft außerdem die Leseposition beim Buchwechsel und Neuladen, die Markierung ungelesener Einträge, die Archivfilter, den einmaligen Glockenschlag bei aktiviertem Ton und den getrennten Speicherplatz der Probewache.

Für einen manuellen Einstieg bei Hochwasser im Inselhandbuch „Probewache bei Flut neu starten“ wählen. „Zurück zum Spiel“ wechselt zum regulären Spielstand. Im regulären Spiel beginnt die Geschichte nach der ersten Holzsammlung, dem ersten Fang und der ersten Lampenwartung frühestens an Tag 3 um 19 Uhr. Die Flut wird um 22 Uhr vermerkt, frühestens einen halben Inseltag nach der Skizze. Die Gegenprobe am Fenster wird am folgenden Abend möglich. Die Probewache lässt die zusätzlichen Wartezeiten aus. Die natürlichen Gezeiten, Nächte und Mondphasen gelten in beiden Spielständen.

## Kapitel II bis VI

Mit `npm run check:pacing` führt Chrome die reguläre Wache nach der zweiten Tasse durch alle weiteren Kapitel. Die Probe prüft im offenen Tagebuch die Hinweise, nachgeholte Gezeiten und Nächte, die Sperre gegen sofortige Folgeaktionen und die Rückkehr nach einem Neuladen. Für das Sammelbuch und die jahreszeitlichen Funde nutzt `npm run check:chapters` die kompakte Probewache.

`npm run check:watch` und `npm run check:chapters` prüfen die Kapitelübersicht vom ersten Hinweis bis zum Abschluss der Geschichte. Sie prüfen außerdem die Archivsuche, den Filter „Ungelesen“ und das Wiederfinden der letzten Lesestelle nach einem Neustart.

Im Archiv kombinieren die Tests die Textsuche mit beiden Schnellfiltern und prüfen die Trefferzahl, Küstenskizzen, das Zurücksetzen und die Wiederherstellung nach dem Neuladen. Ein neu gelesener Eintrag muss bis zum Zuklappen sichtbar bleiben.

`npm run check:chapters` spielt in zwei isolierten Chrome-Profilen ab der zweiten Tasse mit fertigem Gewächshaus. Der Test springt über Spieltage, vergleicht die Szene vor und nach Entdeckungen und öffnet die Sternbilder und die fertige Seekarte. Im Hochformat holt er verpasste Beobachtungen nach und prüft die Datierung im Archiv. Die Uhr wird am Sommerabend und im Winter geprüft. Mit `-- --screenshots` landen zusätzliche Prüfbilder im temporären Verzeichnis.

`npm test` prüft die Zeitgrenzen und simuliert ab einer neuen Wache einminütige Besuche im Abstand von genau einer und acht Stunden. Beide Durchläufe müssen mit regulärem Ausbau und erneuter Übernahme der Sicherung nach jedem Besuch die zweite Küste erreichen.

### Sammelbuch und Küstenskizzen

`npm run check:chapters` füllt anschließend die Frühlingsseite des Sammelbuchs. Die Prüfung umfasst das Nachholen von Spuren, eine falsche und eine passende Zuordnung von Brief und Sternbild, die Wahl zwischen zwei Küstenmotiven, den Jahreswechsel, kombinierte Archivfilter und erneutes Laden.

`test/collections.test.js` prüft alle vier Seiten mit achtstündigen Zeitsprüngen, ältere Spielstände, ungültige Spuren und die Sperre gegen doppelte Einträge. Eine Simulation über 313 Inseljahre vergleicht die Zeichnungen und bindet nachträglich einen Jahrgang.

## Außenansicht

Nach `npm ci` mit installiertem Google Chrome startet `npm run check:scene` einen lokalen Vite-Server und zwei isolierte Browserkontexte. Der Test lädt den v1-Musterspielstand aus `save.json` über die reguläre Ladefunktion und prüft den geladenen Zustand. Die Systemzeit bleibt fest. Nur im Test steuert das Skript Pixis Ticker von Hand und stellt Spielzeit, Lampe und Linse ein. Die PNGs zeigen den Pixi-Canvas in Originalauflösung ohne Bedienleiste.

| Bild | Spieluhr | Animation | Licht | Linse |
| --- | --- | --- | --- | --- |
| Sonne | 12:00 | 0 s rechts | 100 % | 0 |
| Regen | 21:00 | 7 s vorn | 100 % | 2 |
| Nebel | 06:00 | 14 s links | 100 % | 5 |
| Nacht | 00:00 | 21 s hinten | 100 % | 2 |
| Aus | 00:00 | 28 s | 0 % | 2 |
| Auswerfen | 20:45 | 29 s | 80 % | 1 |
| Einholen | 20:55 | 30 s | 80 % | 1 |
| Ausholen | 21:35 | 30,125 s | 80 % | 1 |
| Holz spalten | 21:35 | 30,25 s | 80 % | 1 |
| Späne | 21:35 | 30,375 s | 80 % | 1 |
| Wartung | 21:46 | 30,5 s | 20 % | 1 |
| Pause | 22:00 | 30,75 s | 80 % | 1 |
| Parallaxe | 10:30 | 31 s, Maus links oben | 100 % | 5 |

Die ursprünglichen Aufnahmen aus Version 0.1.4 bleiben im Ordner [reference](reference) erhalten. Die Nahansicht aus 0.2.0 liegt in [coast](coast). Die Aufnahmen in [evening](evening) und [study](study) stammen aus der Zeit vor dem Entfernen des Segelboots in 0.5.4. Für die 34 Ansichten von Küste und Stube enthält [scene-hashes.json](scene-hashes.json) die SHA-256-Prüfsummen. Die acht Innenansichten wurden für 0.15.0 mit Chrome 159.0.8154.58 aktualisiert. Durch die niedrigere Menüleiste hat die Szene bei 1440 × 900 nun 848 Pixel Höhe, bei 390 × 844 sind es 758 Pixel. `npm run check:scene -- --record-hashes` aktualisiert die Prüfsummen nach einem vollständigen Durchlauf und behält die historischen PNGs. Eine bewusste Neuaufnahme mit `npm run check:scene -- --record` ersetzt die jeweilige Prüfsumme durch die neue PNG-Datei der Außenansicht. Zusätzlich prüft der Test, dass sich alle vier Bau- und Gartenansichten unterscheiden und die ursprüngliche Ansicht wiederhergestellt werden kann. Andere Chrome-Versionen oder Grafiksysteme können abweichend zeichnen oder kodieren.

Zusätzlich vergleicht der Browser die beiden Hälften aller acht ziehenden Wolken- und Nebeltexturen pixelweise. `test/perspective.test.js` prüft über eine ganze Umdrehung, ob der Lichtschein im niedrigen Nebel der hellsten Stelle der Spiegelung folgt.

## Wärterstube

Für „Zuflucht im Turm“ prüft `npm run check:scene` den Luftzug in den aufgehängten Leinenvorhängen, die ruhende Ansicht bei Sturm und das Licht bei ein- und ausgeschalteten Blitzen. Mit `-- --screenshots` werden im temporären Verzeichnis auch Bilder vom Donner, der wieder eingerollten Katze und dem Aufklaren abgelegt. `test/study.test.js` prüft die Reaktion auf den verzögerten Donner auch bei deaktivierten Blitzen und während eines Sprungs. Der Audiotest prüft Gebälk und Fensterladen getrennt und wechselt während einer Böe mehrmals die Ansicht.

Seit Version 0.11.1 enthalten die Prüfsummen der Stube die neue Platzwahl der Katze und die zusammenlaufenden Tropfen. `test/study.test.js` vergleicht die Schlafplätze bei verschiedenen Wetterlagen, Tageszeiten und mit ausgelegtem Webteppich. `test/glass.test.js` prüft das Zusammenlaufen, die Länge der Spuren und die Grenzen jeder Scheibe.

Im Desktop-Durchlauf berechnet Chrome zusätzlich 99 Sekunden Spielton mit einem `OfflineAudioContext`. Der Test prüft die Musikpause nach dem Frühlingslied, die Geräusche an der Küste und in der Stube sowie den Glockenschlag bei stummgeschalteter Umgebung. Danach prüft er die Wechsel zwischen den Tages- und Nachtliedern aller vier Jahreszeiten bis zum nächsten Frühling.

Nach den Außenbildern prüft derselbe Lauf je zwanzig Hin- und Rückwege mit eingeschaltetem Ton. Der Test vergleicht den Angelauftrag mit durchgehendem Fortschritt, prüft den Regen und die Rückkehr zum verschobenen Ausschnitt bei 150 % und zählt Texturen, Ticker-Listener und neu angelegte Audioknoten. Die Prüfung umfasst auch ein Standbild bei ausgeschalteten Animationen. Die Innenbilder in [study](study) lassen sich getrennt mit `npm run check:scene -- --record-room` erneuern. Die bisherigen Außenbilder bleiben dabei unverändert.

## Wache und Bedienung der Nahansicht

`npm run check:language -- --preview` prüft nach dem Build auch die Wache. Bei angehaltener Testuhr bleiben Aufgabe und Fortschritt beim Öffnen unverändert. Aus 34 Holz und 16 Fisch werden drei Ölkannen, 4 Holz und 1 Fisch bleiben übrig. Eine zweite Insel beginnt ohne Licht und mit zu wenig Vorräten. Auf einer ausgebauten Insel wechselt der Test von Deutsch zu Englisch und zurück. Nach jedem Wechsel und erneutem Laden vergleicht er automatische und eigene Namen und prüft die Suche mit dem Filter für Küstenskizzen.

Die schmale Ansicht misst 320 × 568, die Archivsuche mit verkleinerter Sichtfläche 390 × 410. Das simuliert den Platzbedarf einer Bildschirmtastatur. Die Eingabemethode eines echten Telefons muss separat beurteilt werden. Beim Wechsel von 390 × 844 auf 844 × 390 bleibt der Entwurf für ein Vorhaben erhalten.

Mit `npm run check:controls` prüft Chrome sechs Größen von 320 × 568 bis 2560 × 1080. Der Test öffnet die Menüs, startet eine Aufgabe, betritt und verlässt den Turm, prüft die Zoomstufen und verschiebt den Ausschnitt. Die kleinen Fenster verwenden Touch-Emulation. Die Zoomstufen vergrößern das laufende Bild. Die PNGs zeigen den unvergrößerten Canvas.

Zwei weitere Durchläufe bei 320 × 568 und 1440 × 900 beginnen mit Lagerstufe 5. Sie kaufen beide Küstendienste, prüfen die Ankunftszeiten und vergleichen nach acht Stunden die Vorräte und die Zahl der Fahrten im Logbuch. Mit `-- --screenshots` werden Menü und Fahrwasser im temporären Verzeichnis gespeichert.

Die Werkbank wird bei 320 × 568, 844 × 390 und 1440 × 900 geprüft. Die Wache richtet die Stube ein, bindet einen alten Jahrgang, pausiert ein eigenes Vorhaben und erreicht das Lichtziel während acht Stunden Abwesenheit. Nach dem Neuladen prüft der Test den zweiten Band, das Logbuch und den Wechsel zwischen den Jahrgängen. Mit `-- --screenshots` entstehen zusätzlich Bilder der Werkbank, des Vorhabens, des Bands und der Stube.

## Messung bei Regen vor und nach Schritt 02

Nach den Aufnahmen läuft der echte Ticker mit dem bisherigen Limit von 24 Bildern pro Sekunde. Nach zwölf Aufwärmintervallen folgen 72 Messintervalle. Die Tabelle zeigt Mittelwerte und belegten JavaScript-Heap am Ende in dezimalen MB. Die Rohwerte vor dem Umbau einschließlich 95. Perzentil stehen in [metrics.json](reference/metrics.json).

| Chrome 159 unter Windows | Bildabstand vorher / nachher | Pixi-Ticker inkl. Zeichnen vorher / nachher | Heap vorher / nachher |
| --- | --- | --- | --- |
| Desktop 1440 × 900 | 42,04 / 42,05 ms | 1,49 / 1,43 ms | 12,04 / 13,51 MB |
| Mobil emuliert 390 × 844, DPR 3 | 42,05 / 42,15 ms | 1,57 / 1,48 ms | 14,54 / 12,69 MB |

Beide Läufe verwenden denselben Desktop-Rechner. Die mobile Emulation prüft die Darstellung mit Touch und kleinerem Bildschirm. Eine Messung auf echter Mobilhardware steht aus. Die kurzen Stichproben unterliegen der Speicherbereinigung und erfassen weder den gesamten Prozessspeicher noch GPU-Speicher.
