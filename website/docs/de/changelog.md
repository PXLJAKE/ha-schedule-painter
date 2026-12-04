# Changelog

Die maßgebliche Liste ist [CHANGELOG.md](https://github.com/PXLJAKE/ha-schedule-painter/blob/main/CHANGELOG.md) im Repository. Die Versionen stehen auf der [Release-Seite](https://github.com/PXLJAKE/ha-schedule-painter/releases).

## 0.3.0

- Neu: Beim Bearbeiten wählst du pro Zeitplan, was ein Block weitergibt: **Nur an/aus**, **Temperatur** oder **Helligkeit**. So passt eine Karte zu Heizplänen, Lichtplänen und einfachen Schaltplänen zugleich.
- Erkannte Temperatur- und Helligkeitspläne bekommen Einheit, Grenzen und Schrittweite von selbst.

## 0.2.3

- Diese Doku-Website, auf Deutsch und Englisch. Sie kommt mit jedem Release als `schedule-painter-docs-<version>.zip`.
- README-Bilder zeigen die aktuelle Reihenfolge der Tagesgruppen. Keine Änderung an der Karte selbst.

## 0.2.2

- Beim Bearbeiten ist jetzt immer zuerst „Jeder Tag“ gewählt. Die Gruppen Mo–Fr · Sa · So und Mo–So wählst du bei Bedarf selbst.

## 0.2.1

- Tagesgruppen-Umschalter in der Reihenfolge Jeder Tag · Mo–Fr · Sa · So · Mo–So.
- Sparsamer: Die Karte durchsucht nicht mehr bei jeder Zustandsänderung alle Entitäten. Sie merkt sich ihre Zeitpläne und zeichnet nur neu, wenn sich einer davon ändert.
- Die Jetzt-Linie pausiert, solange der Tab oder die App im Hintergrund ist.
- Nach einer Verbindungsunterbrechung wird die Liste der Zeitpläne sauber neu geladen.

## 0.2.0

- Neuer Name: **Schedule Painter**. Wer 0.1.0 genutzt hat, ändert im Dashboard `custom:week-painter-card` in `custom:schedule-painter-card`.
- README mit Bildern.

## 0.1.0

- Erste Testversion: Tabs, Wochenübersicht, Tageseditor mit Gruppen, Werte pro Block, Vorlagen, Kopieren, Rückgängig, Zeitpläne anlegen, Deutsch und Englisch.
