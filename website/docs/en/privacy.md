# Privacy and resources

## What stays at home

- Schedule Painter has no account, no cloud and no statistics.
- The card loads nothing from other servers. It is a single file that your Home Assistant serves.
- Your plans are stored by Home Assistant's own schedule helper, where they were before. The card stores nothing itself.

## Who can do what

- **Viewing** a plan: everybody who can see the dashboard.
- **Changing and creating** schedules: administrators only. This is a rule of Home Assistant, not of the card.

## Resources

- **No polling.** One subscription delivers the schedules and later changes.
- **It ignores what does not concern it.** Home Assistant tells every card about every state change in the house. Schedule Painter only redraws when one of its own schedules changes. Measured with 5000 entities and 3000 unrelated changes: not a single redraw.
- **One slow timer** moves the "now" line once a minute. It pauses while the tab or app is in the background.
- **One write.** Nothing is sent to Home Assistant until you press **Save**, and saving is a single call.
- **Small.** One file of about 68 KB, about 21 KB compressed. No entities of its own, no database entries of its own.

## This website

This documentation makes no requests to other servers: no web fonts, no statistics, no cookies. The search works in your browser.
