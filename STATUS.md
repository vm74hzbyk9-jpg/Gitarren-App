# STATUS – E-Gitarren-Lern-App (Stand 13.12.2026)

## Aktuelle Etappe
1: Tab-Anzeige und ein Riff mit Treffer-Bewertung.
- Teil 1 (Tab-Anzeige): gebaut, Test am Handy steht noch aus
- Teil 2 (Bewertung mit Sternen): noch nicht begonnen
Fertig, wenn ich ein Riff durchspielen kann und Sterne bekomme.

## Erledigt
- Etappe 0: Stimmgerät, alle 6 Saiten am Handy erkannt
- Online: https://vm74hzbyk9-jpg.github.io/Gitarren-App/

## Was läuft
- Tonerkennung in Standardstimmung (E A D G H E), automatisch oder mit festgehaltener Saite
- Nadel, Hinweis höher/tiefer, Haken bei ±5 Cent für ca. 0,5 s
- Echounterdrückung, Rauschfilter und Auto-Lautstärke sind beim Mikrofon abgeschaltet
- Umschalter Stimmen / Riff
- Laufender Tab, Tempo 40–120 BPM, visuelles Metronom, 4 Schläge Einzähler, Wiederholen

## Plan
- Umsetzungsplan v2 gilt (Etappen neu geordnet: 2 = alphaTab, Import, Klang)

## Was fehlt
- Etappe 1 Teil 2: Bewertung mit Sternen
- Etappe 2 bis 6 laut Umsetzungsplan v2
- PWA (Manifest, Offline), Drop D

## Dateien
- index.html: Aufbau der Seite
- style.css: Aussehen
- audio.js: Mikrofon und Tonhöhen-Erkennung (YIN, 60 bis 500 Hz)
- tuner.js: Saiten, Anzeige, Bewertung beim Stimmen
- tab.js: Riff laden, Tab-Anzeige, Metronom, Umschalter
- riffs.json: Riff-Daten
- sound.js: Riff anhören (nachgebildeter Gitarrenklang, bisher nur tiefe E-Saite)

## Hinweise für Teil 2
- tab.js stellt window.Tab bereit: riff, position (Schläge), laeuft, markiere(index, klasse)
- Mikrofon wird bisher in tuner.js gestartet; für die Bewertung gemeinsam nutzen
- Zielfrequenz tiefe E-Saite: 82,41 * 2^(Bund/12) Hz
