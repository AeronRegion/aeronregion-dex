# Decisions

Longer reasoning behind design choices. Short rules live in CLAUDE.md.

## Accounts (01 DEC 2026)
Grant wanted his teams on every device, with accounts optional. ARdex reuses the events.aeronregion.net accounts (same Google/Discord sign-in, one OAuth setup) and stays a static site: src/lib/sync.ts posts the teams to events.aeronregion.net/api/dex/teams with credentials (same site, so the sign-in cookie goes along). Each team carries u (last change) and h (fingerprint at that change); a team whose fingerprint changed gets a new u, so edits made while signed out still win, while an old untouched copy can't bring back a team deleted on another device. ardex-sync remembers which teams the account had; one missing here was deleted here. The sign-in box sits under the team list, not in the header (header is locked).

## Overhaul, 09 DEC 2026
Grant asked for easier and less complicated across the three sites and unlocked the old locked rules for it (backup branch `backup-pre-overhaul-2026-12-09` holds the state before). What changed on ARdex and why:
- Menus grouped under headings instead of one long list, because 13 and 7 flat items made people scan; every URL is unchanged. The "Quick links" were dropped since the Moves tag dropdown does the same job.
- Homepage: a one-line purpose, a shorter hero and the tiles above the fold. A visitor who lands should see what ARdex is for and four ways in without scrolling.
- "Reg unknown" / "Reg CUSTOM" usage formats removed: Limitless events without a real format are not a regulation. Old links redirect to /usage/ (public/_redirects).
- Calc at 1277px: the 1180px page is drawn 1.3x, so it only gets ~940px; field column and stat bar shrink so the slider survives.
- Pokédex list: form rows wait in a template until "Show forms" is ticked (-4,300 DOM nodes).
- Contrast: BRN/FRZ/SLP badges use dark text, x2 effectiveness green darkened with white text, 4x green gets dark text.
- Sitemap leaves out the 700 per-month usage views: they are data views nobody searches for, and listing them would only make crawlers fetch 550 MB.
- Not done: moving the usage pages to one shell + JSON (D1, changes URLs, last and alone), a Discord alert when the weekly usage refresh fails (needs a webhook secret and a token with workflow scope), calc lazy-loading (128 KB gzipped, left alone).
- Font decision (Grant unlocked fonts, 09 DEC 2026; overhaul 6): body, UI, buttons and tables are the Segoe UI system stack on all three sites (Grant's 30 NOV choice, no download, tabular numbers for ARdex data; the stack falls back to the platform font on iPhone and Mac). Headings h1/h2, the logo text and button/tag labels set in --font-pixel are Rubik 700 (logo 800) on all three sites (the main site's h1/h2 were Segoe 800 and are now Rubik 700 like AR Events and ARdex). Revert: change --font-pixel in src/styles/tokens.css. Shared footer link row on all three sites: Aeron Region | ARdex | AR Events | Discord | Privacy | Terms (Privacy/Terms live on events.aeronregion.net). The three sites are named "AR Events" in text (buttons say "Events"). Phone top bar labels match AR Events: "Main site", "Events" (trophy under 400px).
- **Pokémon page without tabs** (Grant, 10 DEC 2026) because switching to a Moves tab hid the stats while reading moves. He liked the one-page order from the design concept but NOT its sticky left card: the top section (art, info, EV yield etc.) stays as it was. The moves list starts at 20 rows so Usage and spawns aren't pushed far down.
