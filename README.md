# Alone

**Alone ist ein Diorama-Idler-Companion für den Browser.** Du hütest das Leuchtfeuer einer kleinen Insel. Während du dich anderen Dingen widmest, angelt der Wärter am Steg, die Flut steigt und in der Stube rollt sich die Katze vor dem Ofen zusammen.

**[Jetzt im Browser spielen](https://kluceka1982.github.io/Alone-Idler/)**

<p>
  <img src="checks/graphics/figures-4x-desktop-coast-summer.png" width="49%" alt="Der Wärter angelt am Steg unterhalb des Leuchtturms.">
  <img src="checks/graphics/figures-4x-desktop-study-furnished.png" width="49%" alt="In der Wärterstube sitzt die Katze am Ofen, während Regen ans Fenster schlägt.">
</p>

## Deine erste Wache

Wähle **Holz sammeln** oder **Fischen**. Der Wärter wiederholt die Aufgabe, bis du ihn stoppst, die Arbeit wechselst oder das Lager voll ist. Solange das Leuchtfeuer brennt, verdienst du Münzen. Mit **Lampe warten** bringst du es wieder auf volle Leuchtkraft.

Unter **Ausbau → Bauprojekte** findest du sechs kleine Vorhaben für die Insel. Sobald du selbst Holz gesammelt hast, kannst du den Holzunterstand bauen. Der Fischersteg, die Fresnel-Linse, das Lager und die Gartenprojekte brauchen ebenfalls Zeit. Währenddessen läuft die Arbeit weiter. Ab Lagerstufe 2 kannst du zwei Baustellen gleichzeitig betreiben. Einen weiteren Auftrag kannst du vormerken. Die Kosten fallen bei Baubeginn an.

Über **Aufgaben → Freizeit** oder direkt am jeweiligen Ort wählst du eine Pause. Auf der Bank liest der Wärter, am Steg lässt er die Beine baumeln. Von der Turmgalerie aus verfolgt er ein Schiff durchs Fernglas. Auf den Klippen spielt er Mundharmonika oder schaut in die Sterne. Am Waldweg kannst du spazieren gehen und schnitzen, im Garten die Blüten betrachten.

Bei Regen führt ein Klick auf die Stufen vor der Haustür unter das Vordach. Die Tür selbst führt in die Stube zum Ofen, zum Schreibtisch und ans Fenster. Oben liest der Wärter im roten Sessel oder auf der Bettkante, wenn die Katze schon im Sessel schläft. Nach standardmäßig drei Minuten ohne Eingabe sucht sich der freie, wache Wärter selbst einen Platz. Unter **Freizeit** kannst du die Automatik abschalten und die Ansicht wechseln.

Über **Spielmenü → Diorama** blendest du die Anzeigen im Fenster oder im Vollbild aus. Die Kamera kann hier bleiben, selten wechseln oder dem Wärter folgen. Mit ← und → wechselst du selbst die Ansicht. Zum Zurückkehren genügt ein Klick, ein Tipp oder Esc. Im selben Menü stellst du Wartezeit, Tempo und Wetterdarstellung auch für das normale Spiel ein.

Die Katze sucht sich selbst einen Platz an der Küste oder im Haus. Unter **Freizeit → Katze einladen** kannst du sie auch während der Arbeit locken. Probier im Schlafzimmer das rote Wollknäuel aus. Manchmal kommt sie gleich, manchmal lässt sie sich Zeit oder schläft weiter.

Manche Geschichten ergeben sich, wenn beide am selben Ort sind. Kommt am Steg ein Schauer auf, läuft die Katze schon mal zur Tür voraus und wartet dort auf den Wärter. Am Feuer zieht er den Stiefel zurück, wenn sie sich davor eingerollt hat. Im Winter kannst du sie an den Stufen in den Schnee locken. Hat der Wärter gerade frei, kommt er von der Bank herüber.

An der **Werkbank** baust du zum Beispiel ein Grammophon, einen Schaukelstuhl oder eine Hängematte. Stücke für das Schlafzimmer stellst du dort unter **Einrichten** auf. Die passenden Pausen und Katzenspiele erscheinen unter **Freizeit**. Die Nutzung kostet nichts. Im Winter kommen die Vögel von allein ans Vogelhäuschen.

Ein Inseltag dauert **24 Minuten**. Bei Ebbe findest du Muscheln im Watt, bei Hochwasser treibt Flaschenpost an den Steg. Dein Tagebuch führt dich zur nächsten Spur. Mit der Zeit baust du den Steg aus, legst einen Garten an und richtest die Stube ein.

Unter **Tagebuch → Sammelbuch → Wunder der Insel** kannst du entdeckte Naturwunder einzeln vormerken. Sobald Tageszeit, Jahreszeit und Wetter passen, kannst du sie an der Küste oder vom Fenster der Stube aus wiedersehen. Die Vormerkung erlischt nach einer sichtbaren Begegnung. Du kannst sie auch selbst zurücknehmen.

Unter **Spielmenü → Spielstand → Die Zeit auf der Insel** wählst du, wann die Inselzeit vergeht. Bei **Die Insel lebt weiter** zählen wie bisher bis zu acht Stunden pro Abwesenheit. Mit **Gemeinsame Zeit** hält die Insel beim Tabwechsel, Minimieren oder Schließen an. Auf einem sichtbaren zweiten Bildschirm läuft sie ohne Eingaben weiter. Mit **Bei Rückkehr auf mich warten** setzt du deine Wache selbst fort.

Mit der Pausentaste neben dem Spielmenü oder mit **P** hältst du die Insel jederzeit an. P funktioniert auch im Diorama. Eine manuelle Pause bleibt über das Schließen hinaus bestehen, bis du **Wache fortsetzen** wählst.

Das Spiel speichert automatisch in deinem Browser. Vor einem Browser- oder Gerätewechsel kannst du deinen Spielstand samt Zeitmodus exportieren und anschließend wieder importieren.

## Techstack

| Technik | Aufgabe in Alone |
| --- | --- |
| JavaScript, HTML und CSS | [JavaScript-Module](src/game/) berechnen Spielzeit, Erträge und Offline-Fortschritt. HTML und CSS passen die Bedienoberfläche an Desktop und Smartphone an. |
| PixiJS 8 und Canvas | [Zeichenfunktionen](src/art/) erzeugen die Pixelgrafik. [PixiJS](src/scene.js) setzt Landschaft, Figuren, Licht und Wetter zu einer animierten Szene zusammen. |
| Web Audio API | Der Browser erzeugt [Musik](src/music.js) und [Umgebungsgeräusche](src/ambience.js) passend zu Tageszeit, Jahreszeit und Wetter. |
| Web Storage | Der [Spielstand](src/game/state.js) liegt im lokalen Browserspeicher (`localStorage`). Das Spiel braucht keinen eigenen Server für Spielstände. |
| Node.js und Playwright | `node --test` prüft die Spiellogik. Playwright steuert Chrome für [Browser- und Bildprüfungen](checks/README.md). |
| Vite und GitHub Actions | Vite baut die statische Website in `dist/`. Bei jedem Push auf `main` testet und baut [GitHub Actions](.github/workflows/pages.yml) das Spiel und veröffentlicht es auf GitHub Pages. |

## Lokal starten

Du brauchst Node.js ab 22.12 und npm. Installiere im Projektordner die Abhängigkeiten und starte den Entwicklungsserver.

```sh
npm ci
npm run dev
```

Öffne die von Vite angezeigte Adresse im Browser. Mit `npm test` startest du die Tests. Für eine lokale Vorschau der fertigen Website führe zuerst `npm run build` und dann `npm run preview` aus.

## Versionshistorie

| Versionen | Meilensteine |
| --- | --- |
| 0.30–0.31 | Sichtbare Baustellen, sechs Inselprojekte mit Bauzeiten und Aufträgen, Wiedersehen mit vorgemerkten Naturwundern |
| 0.26–0.29 | Gemeinsame Geschichten, sechs neue Freizeitorte, Diorama mit Kamerawahl, einstellbarer Inselalltag, gemeinsame Zeit und manuelle Pause |
| 0.21–0.25 | Freie Stunden, Möbel, Gewohnheiten und Spuren von Wärter und Katze, Nebelbänke und Winterfronten |
| 0.12–0.20 | Küstenstürme, Schnee, Jahreszeiten, Inselwunder, Lagerfeuer, Schlafzimmer mit Nachtmodus und Inselkalender |
| 0.1–0.11 | Erste Wache, Angeln, Wärterstube, Tagebuch, Spielstandsicherung, Garten, Küstendienst, Werkbank und Sammelbuch |

Ein Klick auf die Versionsnummer im Spiel öffnet das [Insellogbuch](src/releases.js). Dort erzählt der Wärter von jeder neuen Version.
