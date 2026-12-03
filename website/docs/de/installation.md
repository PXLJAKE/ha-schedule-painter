# Installation

## Voraussetzungen

- Home Assistant **2025.3** oder neuer.
- HACS (in neueren Versionen heißt es **Marketplace**), oder ein paar Minuten, um eine Datei von Hand zu kopieren.
- Mindestens ein **Zeitplan**-Helfer, oder Admin-Rechte, um einen in der Karte anzulegen.

## Mit HACS installieren

Am schnellsten geht es mit diesem Knopf. Er öffnet Schedule Painter in deinem HACS:

[![In HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=PXLJAKE&repository=ha-schedule-painter&category=plugin)

Oder von Hand:

1. HACS öffnen und nach **Schedule Painter** suchen.
2. Falls es noch nicht gelistet ist: **⋮ → Benutzerdefinierte Repositories**, `https://github.com/PXLJAKE/ha-schedule-painter` mit dem Typ **Dashboard** hinzufügen.
3. **Schedule Painter** installieren.
4. Browser neu laden. In der Handy-App: **Einstellungen → Companion-App → Debugging → Frontend-Cache zurücksetzen**, dann nach unten ziehen zum Aktualisieren.

Ein Neustart von Home Assistant ist nicht nötig. Die Karte ist eine Datei für den Browser, kein Teil von Home Assistant selbst.

## Von Hand installieren

1. `schedule-painter.js` aus dem [neuesten Release](https://github.com/PXLJAKE/ha-schedule-painter/releases/latest) herunterladen.
2. Nach `/config/www/` kopieren.
3. Unter **Einstellungen → Dashboards → ⋮ → Ressourcen** `/local/schedule-painter.js` mit dem Typ **JavaScript-Modul** hinzufügen.
4. Browser neu laden.

## Karte hinzufügen

1. Dashboard öffnen, auf den Stift drücken, dann **Karte hinzufügen**.
2. Nach **Schedule Painter** suchen und auswählen.
3. Speichern. Ohne Einstellungen zeigt die Karte jeden Zeitplan-Helfer als Tab.

Die Einstellungen sind unter [Einstellungen](configuration.md) erklärt.

## Du hast noch keinen Zeitplan

Entweder in der Karte auf **+** drücken und dem neuen Zeitplan einen Namen geben, oder unter **Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen → Zeitplan**. Beides legt dasselbe an.

## Entfernen

1. Die Karte aus deinen Dashboards löschen.
2. Schedule Painter in HACS deinstallieren, oder bei Installation von Hand die Datei und den Ressourcen-Eintrag löschen.

Deine Zeitpläne werden nicht angefasst. Sie gehören zu Home Assistant, nicht zur Karte.
