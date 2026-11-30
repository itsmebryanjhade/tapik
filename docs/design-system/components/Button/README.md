Standard buttons for every action except the daily check-in.

- **Provide:** a label that is a verb and an object ("Save contacts", "Test my ladder").
- **Primary:** `teal` fill, `on-teal` text. At most one per screen, and never on home (the check-in button is home's primary).
- **Secondary:** `surface-raised` with a `line` border and `teal` text; hover fills `teal-tint`.
- **Quiet:** underlined `teal` text, for low-stakes actions like "Pause alerts" or "Cancel".
- 48px tall (full width on phones), `radius-sm`, label in Onest 500 at 15px. Press moves down 1px; focus shows the 2px `teal` ring.
- Keep buttons enabled and explain problems on press rather than disabling them.
