# Schedule Painter

**A week editor you can use with your finger, for Home Assistant's own schedules.**

Home Assistant has a built-in helper called **Schedule**: a weekly plan that is "on" during the times you choose. Its own editor is made for mouse and big screens. Schedule Painter is a dashboard card that shows these plans at a glance and lets you change them on a phone: paint a block, drag its edges, give it a value such as a temperature, save.

![Week overview with tabs for each schedule](../assets/overview-en.png){ width="320" style="vertical-align: top" }
![Day editor with a selected block](../assets/editor-en.png){ width="320" style="vertical-align: top" }

*The pictures show example schedules, not a real home.*

## What you get

- **Tabs** for all your schedules, or only the ones you pick. A dot shows which schedule is on right now.
- **The week at a glance**: one coloured bar per day, a line for "now" and a plain sentence such as "21.0 °C until 22:00".
- **Day groups** as known from thermostat apps: every day on its own, Mon–Fri plus Saturday and Sunday, or one plan for the whole week.
- **Paint and drag**: tap or drag over a free spot to add a block, drag a block to move it, drag its handles to change start and end.
- **A value per block**, for example 21 °C or 60 % brightness, with quick picks such as Comfort, Eco and Night. Automations can read this value.
- **Templates, copy to other days, undo.** Nothing is written until you press **Save**.
- **New schedules** can be created right in the card.
- Follows your Home Assistant theme, light and dark. English and German, chosen automatically.

## No extra integration

Schedule Painter is only a card. It talks to Home Assistant's own schedule helper, creates no entities of its own and stores nothing itself. If you remove the card, your schedules stay exactly as they are.

## Light on resources

The card does not poll. It loads the schedules once, listens for changes and only redraws when one of its own schedules changes. It is one small file of about 21 KB compressed and fits a Raspberry Pi and old wall tablets. Details are in [Privacy and resources](privacy.md).

## Next steps

1. [Install Schedule Painter](installation.md)
2. [Set up the card](configuration.md)
3. [Edit your first schedule](usage/editing.md)
