Tapik is a daily check-in for people who live alone in the Philippines. One tap a day says "okay ako". If the person goes quiet past their deadline, Tapik reminds them first, then alerts the nearest trusted person, then family. It never shares location. The design has one job: be calm enough to use every day and serious enough that an alert gets acted on.

## Principles

- **Calm by default, clear when it counts.** Everyday screens are teal on paper and quiet. Only a missed check-in brings in `alert`. Never use `alert` for decoration, errors in forms, or marketing.
- **One action per screen.** Home has one: the check-in button. Every other control on that screen is secondary.
- **Status is always said, not just coloured.** Every state carries a word and an icon as well as a colour, so it reads for colour-blind users and in grayscale email clients.
- **Warm, not cute.** Taglish in the voice, but no mascots, emoji or exclamation marks in system copy.

## Voice and copy

- Speak as the product, to "you". The person's contacts are named by name: "Aling Rosa", not "Contact 1".
- English is the default; the Taglish locale mixes naturally, the way people text: "Okay ako", "Pakisilip po siya", "Hindi pa nag-check in since 10:00 AM".
- Use "po" in anything sent to a contact. Contacts may be older and are being asked a favour.
- Buttons are a verb and an object: "Check in", "Add contact", "Test my ladder", "Pause alerts". The check-in button alone says "Okay ako".
- Alerts state the fact, then the ask, then the reassurance: "Si Bryan po ay hindi pa nag-check in since 10:00 AM. Pwede po bang pakisilip siya? Not an emergency service; call 911 in an emergency."
- Never write "successfully", "please", "simply", or "!" in system copy. Confirmations are past tense: "Checked in", "Contact added".
- Times are always local and written in full: "10:00 AM", never "10am" or 24-hour.

## Colour

- `paper` is the ground everywhere. `surface` groups things on it; `surface-raised` is a card you read or act on, with a 1px `line` border and no shadow.
- `ink` for text, `ink-muted` for supporting lines. Both read on `paper`, `surface` and `surface-raised` in both themes.
- `teal` is the brand and the action: the check-in button, primary buttons, links, focus and selection. Text on a teal fill is `on-teal`.
- `tap` (sun yellow) is the shoulder tap from the logo. Use it only as a small mark: the streak dot, the press ripple on the check-in button, the logo. Never as text or a large fill.
- `alert` with `alert-tint` means a missed check-in is escalating. `safe` with `safe-tint` means the person checked in after an alert. Waiting states use `teal-tint` with `teal` text.
- Focus ring: 2px solid `teal` with a 2px `paper` gap, on every focusable control, in both themes.

## Type

- One family, Onest (Google Fonts, weights 400 and 500), for everything; JetBrains Mono only for the `countdown` style, so live digits don't shift.
- `display` once per screen (the greeting). `title` for settings and onboarding sections. `heading` for card titles, `body` for running text, `body-sm` for supporting lines, `label` for field labels and compact controls.
- Headings are sentence case at weight 400 for display and title, 500 for heading. Nothing is set in capitals except the `label` style when it names a stat tile.

## Layout and spacing

- Phone first, one column, 16px (`space-4`) side gutter, content capped at 440px and centred on larger screens.
- Stack cards with `space-3`, separate groups with `space-6`, and give the check-in button `space-8` above and below.
- Radii: `radius-sm` for fields and small buttons, `radius-md` for cards, banners and ladder steps, `radius-full` for the check-in button and pills.
- `shadow-raised` only on the check-in button and sheets.

## Motion

- The check-in button presses to 96% and springs back over 180ms, with a single `tap` ripple. Ladder steps that fire slide in 8px and fade over 240ms.
- Under reduced motion, nothing moves; state changes are instant.
- No looping animation, except the slow pulse ring on the check-in button while today's check-in is still due.

## Iconography

- Lucide outline icons at 20px, 1.75px stroke, coloured with the text they sit beside. Check (`check-circle`) for safe, alarm (`bell-ring`) for alert, clock for waiting, plane for paused.
- No emoji in the interface or in emails.

## Logo

- **The idea:** the mark is a person standing, with the `tap` resting just off their right shoulder and sending one quiet ripple, on a softly lit teal tile. The wordmark keeps a plain i dot; the yellow tap lives only in the mark.
- **Three tiers, one family:**
  - `tapik-icon-glossy.webp` (lit, dimensional) only where platforms show app icons: the phone home screen, app stores, the PWA install prompt, and as a hero image on marketing pages.
  - Vector `tapik-icon.svg` (lit tile, crisp at any size), `tapik-wordmark.svg` and the lockups everywhere else: inside the app, emails, the README, documents. The site header draws the same mark in `components/landing/Logo.tsx`.
  - `tapik-favicon.svg` (no ripple, heavier shapes) at 32px and below; `tapik-icon-maskable.svg` for Android adaptive icons.
- **Depth stays in the mark.** The tile's light-to-deep teal and the warm tap are the mark's own; the interface stays teal on paper (the landing page's final call to action is the one deliberate gradient band).
- **Lockups:** `tapik-lockup-horizontal.svg` by default (headers, emails); `tapik-lockup-stacked.svg` where width is tight (splash, sign-in); `tapik-lockup-horizontal-dark.svg` on dark grounds (transparent, light letters). The wordmark is outlined Onest Medium with a plain i dot in the letter colour; never retype it in a font. Regenerate the kit with `docs/brand/tools/build-logo.mjs`.
- **Clear space:** a quarter of the icon's height on every side. Minimum size: lockup 96px wide, icon 24px (use the favicon below that).
- **Don't** recolour the mark, outline it, add effects to the flat version, move the tap off the shoulder, or place the dark-ink wordmark on `teal`. One-colour use (stamps, single-ink print): `tapik-mark-mono.svg` in `teal`.
