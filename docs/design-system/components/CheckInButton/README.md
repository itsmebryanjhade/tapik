The one big round button on home that records today's check-in.

- **Provide:** the state (`due`, `pressed`, `done`), the time of today's check-in once done, and the countdown to the deadline while due.
- **Due:** `teal` fill, `on-teal` label "Okay ako" in `button-xl`, a `teal-tint` halo that pulses slowly. Under it, "Due ·" and the `countdown` in mono.
- **Pressed:** scales to 96% and springs back in 180ms with one `tap` ripple; label reads "Checking in…" until the server confirms.
- **Done:** `surface-raised` with a `line` border and `teal` text "Checked in" plus the time. Under it, the `tap` dot and the streak.
- 176px on phones. Exactly one per screen; nothing else on home uses a teal fill.
- **Don't** disable it after check-in; tapping again just records another check-in. Don't change the label to anything but "Okay ako" while due.
