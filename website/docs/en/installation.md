# Installation

## Requirements

- Home Assistant **2025.3** or newer.
- HACS (in newer versions it is called **Marketplace**), or a few minutes to copy one file by hand.
- At least one **Schedule** helper, or administrator rights to create one in the card.

## Install with HACS

The quickest way is this button. It opens Schedule Painter in your HACS:

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=PXLJAKE&repository=ha-schedule-painter&category=plugin)

Or by hand:

1. Open HACS and search for **Schedule Painter**.
2. If it is not listed yet: **⋮ → Custom repositories**, add `https://github.com/PXLJAKE/ha-schedule-painter` with the type **Dashboard**.
3. Install **Schedule Painter**.
4. Reload the browser. In the phone app: **Settings → Companion app → Debugging → Reset frontend cache**, then pull down to refresh.

A restart of Home Assistant is not needed. The card is a file for the browser, not a part of Home Assistant itself.

## Install by hand

1. Download `schedule-painter.js` from the [latest release](https://github.com/PXLJAKE/ha-schedule-painter/releases/latest).
2. Copy it to `/config/www/`.
3. Go to **Settings → Dashboards → ⋮ → Resources**, add `/local/schedule-painter.js` with the type **JavaScript module**.
4. Reload the browser.

## Add the card

1. Open a dashboard, press the pencil, then **Add card**.
2. Search for **Schedule Painter** and choose it.
3. Save. Without any settings the card shows every schedule helper as a tab.

The settings are explained in [Configuration](configuration.md).

## You have no schedule yet

Either press **+** in the card and give the new schedule a name, or go to **Settings → Devices & services → Helpers → Create helper → Schedule**. Both create the same thing.

## Remove

1. Delete the card from your dashboards.
2. Uninstall Schedule Painter in HACS, or delete the file and the resource entry if you installed by hand.

Your schedules are not touched. They belong to Home Assistant, not to the card.
