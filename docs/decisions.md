# Decisions

Longer reasoning behind design choices. Short rules live in CLAUDE.md.

## Accounts (01 DEC 2026)
Grant wanted his teams on every device, with accounts optional. ARdex reuses the events.aeronregion.net accounts (same Google/Discord sign-in, one OAuth setup) and stays a static site: src/lib/sync.ts posts the teams to events.aeronregion.net/api/dex/teams with credentials (same site, so the sign-in cookie goes along). Each team carries u (last change) and h (fingerprint at that change); a team whose fingerprint changed gets a new u, so edits made while signed out still win, while an old untouched copy can't bring back a team deleted on another device. ardex-sync remembers which teams the account had; one missing here was deleted here. The sign-in box sits under the team list, not in the header (header is locked).
