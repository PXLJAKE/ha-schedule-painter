# Changelog

All notable changes to this project are documented here. Versions follow [Semantic Versioning](https://semver.org/).

## 0.3.0

- Neu: Beim Bearbeiten wählst du pro Zeitplan, was ein Block weitergibt: **Nur an/aus**, **Temperatur** oder **Helligkeit**. So passt eine Karte zu Heizplänen, Lichtplänen und einfachen Schaltplänen zugleich, ohne Einstellungen oder YAML. Die Karte erkennt die Wahl danach am gespeicherten Plan. Die Auswahl erscheint, solange die Karten-Einstellungen den Wert nicht fest vorgeben.
- Erkannte Temperatur- und Helligkeitspläne bekommen jetzt Einheit, Grenzen und Schrittweite von selbst.

## 0.2.3

- Doku-Website (Deutsch und Englisch) kommt als `schedule-painter-docs-<version>.zip` mit jedem Release.
- README-Bilder zeigen die aktuelle Reihenfolge der Tagesgruppen. Keine Änderung an der Karte selbst.

## 0.2.2

- Beim Bearbeiten ist jetzt immer zuerst „Jeder Tag“ gewählt. Die Gruppen Mo–Fr · Sa · So und Mo–So wählt man bei Bedarf selbst.

## 0.2.1

- Tagesgruppen-Umschalter: Jeder Tag · Mo–Fr · Sa · So · Mo–So.
- Sparsamer: Die Karte durchsucht nicht mehr bei jeder Zustandsänderung in Home Assistant alle Entitäten, sondern merkt sich ihre Zeitpläne und zeichnet nur neu, wenn sich einer davon ändert. Gemessen mit 5000 Entitäten und 3000 fremden Änderungen: kein einziges Neuzeichnen.
- Die Jetzt-Linie pausiert, solange der Tab oder die App im Hintergrund ist.
- Nach einer Verbindungsunterbrechung wird die Liste der Zeitpläne sauber neu geladen, gelöschte Zeitpläne bleiben nicht hängen.
- Pläne werden nur noch einmal umgerechnet statt bei jedem Zeichnen.

## 0.2.0

- Neuer Name: **Schedule Painter** (Repo `ha-schedule-painter`, Karte `custom:schedule-painter-card`, Datei `schedule-painter.js`, Baustein `<schedule-painter-editor>`). Wer 0.1.0 nutzt, ändert im Dashboard `custom:week-painter-card` in `custom:schedule-painter-card`.
- Tagesgruppen-Umschalter in neuer Reihenfolge: Mo–So · Jeder Tag · Mo–Fr · Sa · So. Beschriftung bricht nicht mehr um.
- README mit Bildern für die Aufnahme in den Marketplace (HACS).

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
