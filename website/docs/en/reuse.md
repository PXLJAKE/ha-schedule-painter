# Reusing the editor

This page is for developers of other cards and integrations.

The day editor is a separate element, `<schedule-painter-editor>`. It knows nothing about Home Assistant: it gets a week, lets the user change it and reports the changed week. Your code decides where the week comes from and where it is saved.

## Data format

Times are minutes since midnight, from 0 to 1440. The optional `data` of a block holds its value.

```js
const week = {
  monday: [
    { from: 330, to: 480, data: { temperature: 19 } },
    { from: 1020, to: 1320, data: { temperature: 21 } },
  ],
  tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [],
};
```

`fromRaw` and `toRaw` in `src/model.ts` convert from and to the format of Home Assistant (`"HH:MM:SS"`).

## Use it

```js
const el = document.createElement("schedule-painter-editor");
el.week = week;
el.value = { key: "temperature", unit: "°C", min: 5, max: 30, step: 0.5, default: 20 };
el.presets = [{ name: "Comfort", value: 21 }, { name: "Eco", value: 19 }];
el.lang = "en";
el.snapMinutes = 15;
el.addEventListener("week-changed", (e) => { draft = e.detail.week; });
```

| Property | Meaning |
|---|---|
| `week` | The plan to edit. Set it when you open the editor, not after every change, otherwise undo is lost. |
| `value` | Settings of the value per block. Leave it out for on/off only. |
| `presets` | Quick picks. |
| `lang` | `"en"` or `"de"`. |
| `snapMinutes` | Grid when dragging, default 15. |
| `startDay` | The day shown first, 0 is Monday. |
| `now` | `{ day, minute }` for the "now" line, optional. |

| Event or method | Meaning |
|---|---|
| `week-changed` | Fired after every change, with the new week in `detail.week`. |
| `undo()` | Steps back. Returns `false` when there is nothing to undo. |
| `canUndo` | `true` when there is a step to undo. |

The editor has no Save button. Your card provides it.

## Two ways to get the element

1. **Build it into your own code** (recommended): take `src/model.ts`, `src/schedule-painter-editor.ts`, `src/styles.ts` and `src/i18n.ts` into your project. The element only registers itself when the name is still free, so it does not clash with an installed Schedule Painter.
2. **Use the installed card**: wait for `customElements.whenDefined("schedule-painter-editor")`. Your project then needs Schedule Painter to be installed.

## Look

Colours come from the Home Assistant theme variables such as `--primary-color`. The height of the timeline is set with the CSS variable `--wp-height`, 480 px by default.
