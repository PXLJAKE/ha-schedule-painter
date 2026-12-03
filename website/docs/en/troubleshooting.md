# Troubleshooting

## "Custom element doesn't exist: schedule-painter-card"

The browser has not loaded the file yet.

1. Reload the page. In the phone app: **Settings → Companion app → Debugging → Reset frontend cache**.
2. Check **Settings → Dashboards → ⋮ → Resources**. There must be an entry that ends in `schedule-painter.js`. HACS adds it by itself, after a manual install you add `/local/schedule-painter.js` as **JavaScript module**.

## The card says "No schedules found"

There is no Schedule helper yet. Create one with **+** in the card or under **Settings → Devices & services → Helpers**.

## A schedule is missing from the tabs

- If you chose schedules in the card settings, only those are shown. Empty the list to see all of them.
- A disabled entity is not shown.

## "Schedule … not found"

The card settings name an entity that no longer exists, for example after renaming. Open the card settings and choose the schedule again.

## Saving failed

The card shows the message Home Assistant gave. Common reasons:

- You are no longer logged in as an administrator.
- The connection to Home Assistant dropped. Wait until it is back and press **Save** again. Your changes are still in the card.

## The block value does not show up as an attribute

- The attribute only exists while a block runs. Outside the blocks it is gone.
- Check under **Developer tools → States** how the attribute is called. It is the name set as value in the [card settings](configuration.md#value-per-block).

## After an update the card looks like before

The browser still has the old file. Reset the cache as described at the top.

## Still stuck?

Open an [issue](https://github.com/PXLJAKE/ha-schedule-painter/issues) with your Home Assistant version, the Schedule Painter version and what you did. Messages from the browser console (F12) help a lot.
