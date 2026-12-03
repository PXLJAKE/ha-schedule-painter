# Editor wiederverwenden

Diese Seite ist für Entwickler anderer Karten und Integrationen.

Der Tageseditor ist ein eigener Baustein, `<schedule-painter-editor>`. Er weiß nichts von Home Assistant: Er bekommt eine Woche, lässt sie ändern und meldet die geänderte Woche. Woher die Woche kommt und wo sie gespeichert wird, entscheidet dein Code.

## Datenformat

Zeiten sind Minuten seit Mitternacht, von 0 bis 1440. Das freiwillige `data` eines Blocks enthält seinen Wert.

```js
const week = {
  monday: [
    { from: 330, to: 480, data: { temperature: 19 } },
    { from: 1020, to: 1320, data: { temperature: 21 } },
  ],
  tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [],
};
```

`fromRaw` und `toRaw` in `src/model.ts` wandeln vom und ins Format von Home Assistant (`"HH:MM:SS"`).

## Einbauen

```js
const el = document.createElement("schedule-painter-editor");
el.week = week;
el.value = { key: "temperature", unit: "°C", min: 5, max: 30, step: 0.5, default: 20 };
el.presets = [{ name: "Komfort", value: 21 }, { name: "Eco", value: 19 }];
el.lang = "de";
el.snapMinutes = 15;
el.addEventListener("week-changed", (e) => { draft = e.detail.week; });
```

| Eigenschaft | Bedeutung |
|---|---|
| `week` | Der Plan, der bearbeitet wird. Beim Öffnen setzen, nicht nach jeder Änderung, sonst geht Rückgängig verloren. |
| `value` | Einstellungen für den Wert pro Block. Weglassen heißt nur an/aus. |
| `presets` | Schnellwahl. |
| `lang` | `"en"` oder `"de"`. |
| `snapMinutes` | Raster beim Ziehen, Standard 15. |
| `startDay` | Der Tag, der zuerst gezeigt wird, 0 ist Montag. |
| `now` | `{ day, minute }` für die Jetzt-Linie, freiwillig. |

| Ereignis oder Methode | Bedeutung |
|---|---|
| `week-changed` | Kommt nach jeder Änderung, mit der neuen Woche in `detail.week`. |
| `undo()` | Geht einen Schritt zurück. Gibt `false` zurück, wenn es nichts zurückzunehmen gibt. |
| `canUndo` | `true`, wenn es einen Schritt zum Zurücknehmen gibt. |

Der Editor hat keinen Speichern-Knopf. Den liefert deine Karte.

## Zwei Wege zum Baustein

1. **In den eigenen Code einbauen** (empfohlen): `src/model.ts`, `src/schedule-painter-editor.ts`, `src/styles.ts` und `src/i18n.ts` ins eigene Projekt übernehmen. Der Baustein meldet sich nur an, wenn der Name noch frei ist, und stört ein installiertes Schedule Painter deshalb nicht.
2. **Die installierte Karte nutzen**: auf `customElements.whenDefined("schedule-painter-editor")` warten. Dein Projekt braucht dann ein installiertes Schedule Painter.

## Aussehen

Die Farben kommen aus den Design-Variablen von Home Assistant wie `--primary-color`. Die Höhe der Zeitleiste stellst du mit der CSS-Variable `--wp-height` ein, Standard ist 480 px.
