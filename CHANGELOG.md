# Changelog

All notable changes to this project are documented here. Versions follow [Semantic Versioning](https://semver.org/).

## 0.1.0

Erste Testversion.

- Karte `custom:week-painter-card` für die eingebauten Zeitplan-Helfer (`schedule`), ohne Zusatz-Integration.
- Tabs oben für alle (oder ausgewählte) Zeitpläne, Punkt zeigt, ob der Plan gerade „an“ ist.
- Wochenansicht mit farbigen Balken, Jetzt-Linie und Zeile „Jetzt aktiv … bis …“.
- Tageseditor wie in der Tado-App: Tagesgruppen Mo–So / Mo–Fr · Sa · So / jeder Tag, Blöcke mit dem Finger malen, verschieben und an Griffen ändern (15-Minuten-Raster), Block antippen für Zeiten und Wert.
- Werte je Block (z. B. Temperatur), Farbe nach Wert, Schnellwahl wie Komfort/Eco/Nacht.
- Vorlagen (Arbeitstag, Homeoffice, Wochenende, ganzer Tag, leer), Kopieren auf andere Tage, Rückgängig, erst „Speichern“ schreibt nach Home Assistant.
- Neue Zeitpläne direkt in der Karte anlegen (Admins).
- Nicht-Admins und YAML-Zeitpläne: nur ansehen, mit Erklärung.
- Wiederverwendbarer Baustein `<week-painter-editor>` (ohne Home-Assistant-Abhängigkeit), z. B. für die Heizzentrale.
- Visueller Karten-Editor, Deutsch und Englisch.
