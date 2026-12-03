# Fehlersuche

## „Custom element doesn't exist: schedule-painter-card“

Der Browser hat die Datei noch nicht geladen.

1. Seite neu laden. In der Handy-App: **Einstellungen → Companion-App → Debugging → Frontend-Cache zurücksetzen**.
2. Unter **Einstellungen → Dashboards → ⋮ → Ressourcen** nachsehen. Dort muss ein Eintrag stehen, der auf `schedule-painter.js` endet. HACS legt ihn selbst an, nach einer Installation von Hand trägst du `/local/schedule-painter.js` als **JavaScript-Modul** ein.

## Die Karte sagt „Keine Zeitpläne gefunden“

Es gibt noch keinen Zeitplan-Helfer. Leg einen mit **+** in der Karte an oder unter **Einstellungen → Geräte & Dienste → Helfer**.

## Ein Zeitplan fehlt in den Tabs

- Wenn du in den Karten-Einstellungen Zeitpläne ausgewählt hast, erscheinen nur diese. Leere die Liste, um alle zu sehen.
- Eine deaktivierte Entität wird nicht gezeigt.

## „Zeitplan … nicht gefunden“

In den Karten-Einstellungen steht eine Entität, die es nicht mehr gibt, zum Beispiel nach dem Umbenennen. Öffne die Karten-Einstellungen und wähle den Zeitplan neu aus.

## Speichern hat nicht geklappt

Die Karte zeigt die Meldung von Home Assistant. Häufige Gründe:

- Du bist nicht mehr als Admin angemeldet.
- Die Verbindung zu Home Assistant war weg. Warte, bis sie wieder da ist, und drücke nochmal **Speichern**. Deine Änderungen stehen noch in der Karte.

## Der Wert des Blocks erscheint nicht als Attribut

- Das Attribut gibt es nur, solange ein Block läuft. Außerhalb der Blöcke ist es weg.
- Schau unter **Entwicklerwerkzeuge → Zustände** nach, wie das Attribut heißt. Es ist der Name, der in den [Karten-Einstellungen](configuration.md#wert-pro-block) als Wert eingestellt ist.

## Nach einem Update sieht die Karte aus wie vorher

Der Browser hat noch die alte Datei. Setze den Cache zurück, wie oben beschrieben.

## Kommst du nicht weiter?

Öffne ein [Issue](https://github.com/PXLJAKE/ha-schedule-painter/issues) mit deiner Home-Assistant-Version, der Version von Schedule Painter und dem, was du gemacht hast. Meldungen aus der Browser-Konsole (F12) helfen sehr.
