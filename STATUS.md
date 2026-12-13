# STATUS – E-Gitarren-Lern-App (Stand 13.12.2026)

## Aktuelle Etappe
0: Mikrofon-Test als Stimmgerät. Code fertig, **noch nicht am Handy getestet**.
Fertig, wenn alle 6 Saiten am Handy richtig erkannt werden.

## Was läuft (laut Code, Test steht aus)
- Tonerkennung in Standardstimmung (E A D G H E), automatisch oder mit festgehaltener Saite
- Nadel, Hinweis höher/tiefer, Haken bei ±5 Cent für ca. 0,5 s
- Echounterdrückung, Rauschfilter und Auto-Lautstärke werden beim Mikrofon abgeschaltet

## Was fehlt
- Test am Handy, GitHub Pages einrichten
- Etappe 1 (Tab-Anzeige, Riff mit Bewertung) und folgende
- PWA (Manifest, Offline), Drop D

## Dateien
- index.html: Aufbau der Seite
- style.css: Aussehen
- audio.js: Mikrofon und Tonhöhen-Erkennung (YIN)
- tuner.js: Saiten, Anzeige, Bewertung
- STATUS.md: dieser Stand
