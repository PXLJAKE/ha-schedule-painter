# Einstellungen

Die Karte hat einen visuellen Editor, du musst also kein YAML schreiben. Jede Einstellung ist freiwillig.

## Einstellungen im visuellen Editor

| Einstellung | Was sie macht |
|---|---|
| **Titel** | Eine Überschrift über der Karte. Leer heißt keine Überschrift. |
| **Zeitpläne** | Die Zeitpläne, die als Tabs erscheinen. Leer lassen zeigt jeden Zeitplan-Helfer. Neue Zeitpläne kommen dann von selbst dazu. |
| **Was soll jeder Block weitergeben?** | Der Wert, den ein Block trägt, siehe unten. |
| **Schnellwahl** | Benannte Werte als Knöpfe, geschrieben als `Name=Wert` und mit Komma getrennt, zum Beispiel `Komfort=21, Eco=19, Nacht=17`. |
| **Raster beim Ziehen** | Die Schrittweite beim Ziehen: 5, 10, 15, 30 oder 60 Minuten. Standard ist 15. |
| **Zeile „Jetzt aktiv“ anzeigen** | Der Satz über der Woche, der sagt, was gerade gilt und bis wann. Standard ist an. |

## Wert pro Block

Ein Block eines Home-Assistant-Zeitplans kann Zusatzdaten tragen. Schedule Painter nutzt das für eine Zahl pro Block.

| Auswahl | Bedeutung |
|---|---|
| **Automatisch erkennen** | Die Karte schaut in den Plan. Tragen seine Blöcke schon eine Zahl, wird diese genutzt. Sonst ist der Plan nur an/aus. Beim Bearbeiten wählst du pro Zeitplan selbst zwischen an/aus, Temperatur und Helligkeit. Das ist der Standard und passt, wenn eine Karte verschiedene Arten von Zeitplänen zeigt. |
| **Temperatur (°C)** | Attribut `temperature` in °C, von 5 bis 30 in Schritten von 0,5. |
| **Helligkeit (%)** | Attribut `brightness` in %, von 0 bis 100. |
| **Eigener Wert** | Du legst den Namen des Attributs, die Einheit, den kleinsten und größten Wert, die Schrittweite und den Startwert fest. |
| **Nichts, nur an/aus** | Blöcke tragen keinen Wert. |

Warum ist das wichtig? Solange ein Block läuft, zeigt Home Assistant seinen Wert als Attribut der Zeitplan-Entität. Eine Automation kann ihn lesen, siehe [Werte und Automationen](usage/values.md).

## YAML

```yaml
type: custom:schedule-painter-card
title: Heizung
entities:
  - schedule.bad
  - schedule.buero
value:
  key: temperature
  unit: °C
  min: 5
  max: 30
  step: 0.5
  default: 20
  presets:
    - name: Komfort
      value: 21
    - name: Eco
      value: 19
snap_minutes: 15
show_status: true
```

| Option | Standard | Bedeutung |
|---|---|---|
| `title` | keiner | Überschrift über der Karte. |
| `entities` | alle Zeitpläne | Zeitpläne, die als Tabs erscheinen. |
| `value` | erkennen | `key`, `unit`, `min`, `max`, `step`, `default` und `presets`. `false` heißt nur an/aus. |
| `snap_minutes` | `15` | Raster beim Ziehen. |
| `show_status` | `true` | Zeile „Jetzt aktiv“ anzeigen. |

## Eigene Einstellungen pro Zeitplan

In YAML kann ein Eintrag von `entities` ausgeschrieben werden, mit eigenem Namen und eigenen Wert-Einstellungen. Das hilft, wenn eine Karte einen Heizplan und einen Lichtplan enthält.

```yaml
type: custom:schedule-painter-card
entities:
  - entity: schedule.bad
    name: Bad
    value:
      key: temperature
      unit: °C
      min: 5
      max: 30
      step: 0.5
  - entity: schedule.flurlicht
    value:
      key: brightness
      unit: "%"
      min: 0
      max: 100
      step: 5
  - entity: schedule.pumpe
    value: false
```
