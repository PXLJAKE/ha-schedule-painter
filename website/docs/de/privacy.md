# Datenschutz und Ressourcen

## Was zu Hause bleibt

- Schedule Painter hat kein Konto, keine Cloud und keine Statistik.
- Die Karte lädt nichts von anderen Servern. Sie ist eine einzige Datei, die dein Home Assistant ausliefert.
- Deine Pläne speichert der Zeitplan-Helfer von Home Assistant, dort wo sie vorher auch lagen. Die Karte speichert selbst nichts.

## Wer was darf

- **Ansehen** eines Plans: alle, die das Dashboard sehen können.
- **Ändern und Anlegen** von Zeitplänen: nur Admins. Das ist eine Regel von Home Assistant, nicht der Karte.

## Ressourcen

- **Kein ständiges Nachfragen.** Ein Abo liefert die Zeitpläne und spätere Änderungen.
- **Was sie nichts angeht, ignoriert sie.** Home Assistant meldet jeder Karte jede Zustandsänderung im Haus. Schedule Painter zeichnet nur neu, wenn sich einer der eigenen Zeitpläne ändert. Gemessen mit 5000 Entitäten und 3000 fremden Änderungen: kein einziges Neuzeichnen.
- **Ein langsamer Timer** schiebt die Jetzt-Linie einmal pro Minute weiter. Er pausiert, solange der Tab oder die App im Hintergrund ist.
- **Ein Schreibvorgang.** An Home Assistant geht erst etwas, wenn du **Speichern** drückst, und das Speichern ist ein einziger Aufruf.
- **Klein.** Eine Datei mit etwa 68 KB, komprimiert etwa 21 KB. Keine eigenen Entitäten, keine eigenen Einträge in der Datenbank.

## Diese Website

Diese Dokumentation fragt keine anderen Server an: keine Web-Schriften, keine Statistik, keine Cookies. Die Suche läuft in deinem Browser.
