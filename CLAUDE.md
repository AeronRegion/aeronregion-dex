# ARdex (dex.aeronregion.net)

Pokémon database for the Aeron Region Cobbleverse server. Combines the best of
PokemonDB (ease of use), Bulbapedia (accurate movesets) and Smogon/Showdown (data).
Neutral and non-salesy. Linked from aeronregion.net; lives in its own repo.

## Stack
- Repo: AeronRegion/aeronregion-dex, Astro site, Cloudflare Workers Builds (auto-deploy on push to main; the commit's check run shows when it's live)
- Data: @pkmn/dex, processed by scripts/prepare.mjs into JSON (`npm run data`)
- Default movepool: Cobbleverse. Spawns, drops and movepools come from the Cobbleverse pack files (scripts/cobbleverse.mjs); see README
- Mega abilities/stats/types follow Cobbleverse where they differ from @pkmn (scripts/data/cobbleverse-megas.json, rebuilt with scripts/megas.py from the Cobblemon, mega_showdown and zamega jars; re-run when the pack updates)
- Build: `npm run build` (astro build)

## Working rules (READ FIRST)
- git pull before any change.
- EDIT existing files. Never rewrite a whole file from scratch; that is how past changes got reverted.
- Before changing anything visual, check "Locked decisions" below. If a request conflicts with one, ask first.
- After every change: add a line to docs/changelog.md, and if it was a design decision, add it below.
- Phone checks use Grant's iPhone: 402x874 CSS px (his screenshots are 804x1748 at 2x; Grant, 01 DEC 2026).
- Before pushing any visual change: `npm run build && npm run check:mobile`. It opens the main pages at iPhone size (402px) and fails if anything runs off the screen or needs sideways scrolling; look at the screenshots it saves in .cache/mobile/ too. Don't push until it passes. New pages go in its PAGES list.
- After any Teambuilder change, also run `npm run check:team`: at iPhone size it adds a Pokémon, types in the Pokémon box and a move box, and fails if the pick list is hidden or empty (on phones the list sits inside the set card, so CSS that hides parts of an empty slot must not hide .mlist). Screenshots in .cache/team-mobile/.
- Also run `npm run check:links` after building: it lists every link to a page that doesn't exist (including usage-page moves/items/abilities). Names we have no page for are shown as plain text, never as a dead link.
- Verify on the live site after deploy (hard refresh: Ctrl+Shift+R).
- Check Grant's real width too: 1920 screen at 75% = 1277px CSS window, so media queries see 1277 while the page is drawn 1.3x (~980px of room). Breakpoints for multi-column layouts must allow for the 1.3x. Headless screenshots hide scrollbars: check sideways scroll in a real browser (50vw/100vw count the scrollbar).
- Name matching for searches uses acKey (lib/ac.ts: no accents, spaces or punctuation); use it for any new search box.
- Table rows keep one height and numbers stay right-aligned: extra info (multi-hit ×2–5) sits at the left edge of the cell, out of the flow (absolute), never stacked under or pushed next to the value.
- Review every new or changed page for alignment before pushing: numbers right-aligned with tabular figures, columns lined up row to row (fixed widths, not content-sized), labels and values on the same baseline, no bars or chips that shift per row. Look at the screenshot at desktop width and at 402px.
- Every clickable box (buttons, dropdowns, toggles, selectable rows) must show interaction: hover (border/background change), press (inset), and keyboard focus (blue outline). Check each new control by hovering and clicking it before pushing; a button that looks the same on hover is a bug.
- Click every button and link you add (in the local build) and confirm it does what its label says before pushing. A button that only toggles a row or opens a tab without showing anything new is a bug.
- Desktop scale (≥1100px): every page is drawn 1.3x (CSS `zoom` on body) so sizes never change between tabs and ARdex at any browser zoom looks like PokemonDB at the same zoom (Grant browses at 75%). The header bar is the same on every page and matches aeronregion.net / events.aeronregion.net on screen (shared top bar standard, Grant 05 DEC 2026: 56px tall, 1280px wide = 984.6px before the 1.3x, logo 23.2px, tabs 16.32px, outlined buttons 14.72px, all divided by --z in Base.astro); content is 940px, the Teambuilder and damage calculator 1180px, VGC usage 1500px. Phones are unchanged. Media queries still see the real window width. After visual changes, click through several tabs and check the header and text size don't change.
- Review every page in dark mode too before pushing. Hover/selected highlights in dark mode are a faint lift (rgb(255 255 255 / .06)), never a light color: light backgrounds make the light text unreadable.
- Fixed-size grids and charts (type tiles, type chart, nature chart) are centered in the page column, never stuck to the left.
- Matching sections side by side (e.g. Defense and Moveset coverage) start at the same height: notes go under tables, not between heading and table.

## Locked decisions
### Global
- Look: light-blue, Showdown-like utility style (thin 1px borders, little bold). Body text Segoe UI/system; headings h1/h2 Rubik 700; the "ARdex" logo text stays heavy Rubik (same font rule on all three sites, decided 09 DEC 2026). Footer link row shared with the other two sites. Phone top bar: "Main site" and "Events" (trophy under 400px), like AR Events. Site must not look AI-built.
- Dark mode: neutral grays, toggled in the header; the `theme` cookie on .aeronregion.net is shared with the main site.
- Links are blue. Underlined only inside sentences; elsewhere underline on hover. Pokémon names are never underlined.
- Type labels: the rounded Scarlet & Violet type icons from PokeAPI (sprites/types/generation-ix/scarlet-violet/<id>.png, type symbol + name), 80x16 everywhere, via `data-type` on .chip/.tchip/.ac-t (CSS in global.css). Every new type label must carry data-type. Pokémon cards show types as colored text ("#0131 / Water · Ice").
- Pokémon tables and cards use the small box icons (PokemonDB style).
- Name is "ARdex" (header, tab titles, footer). "arDB" rebrand is undecided; don't change it.
- Top bar on every page (blue in light mode, dark in dark mode): Pokémon ▾, Tools ▾, search, light/dark toggle, then the shared site buttons Aeron Region ↗ | ARdex (filled, current) | Events ↗ in fixed widths at 1201px+ (below that widths are automatic and the ARdex button is hidden; trophy icon on phones; Grant 05 DEC 2026: buttons sit in the same spots on all three sites), then the account in a fixed right slot ("Sign in ▾" / your name ▾; Grant OK'd 01 DEC 2026; phones show only the person icon). Search: short box, 190px, "Search…"; finds Pokémon, moves, abilities, items and the 18 types, types listed first; its suggestion list opens leftwards when there's no room; dual-typed Pokémon show two small round type symbols instead of one label). NO Home tab; the logo links home.
- Menus (overhaul, 09 DEC 2026; Grant unlocked the old menu lists): dropdown items sit under small headings, `{ head }` entries in `menus` (Base.astro). Pokémon = Look up / Game mechanics / More lists; Tools = Build a team (Teambuilder, Damage calculator, Coverage checker) / Data (VGC usage, Formats & regulations, Moveset search, Type chart). No "Quick links" part: the Moves page tag filter covers Multi-hit / Priority / Spread. In light mode the dropdowns use the header's dark blue (#2b4566), never --brick-deep (it is light there).
- Percentages always show two decimals (56.60%, 9.00%).
- Dates are written "07 NOV 2026" (two-digit day, capital month, spaces), or "APR 2024" without a day (fmtDate in src/lib/usage.ts).
- Every Pokémon, move, item, ability and type name shown on the site links to its own page (tools included, e.g. VGC usage cards). Only exception: the Teambuilder's editor and pick list, where the data is already shown and a link would pull you off your team.
- Page titles get a small muted italic label: "Dragon (type)", "Rock Slide (move)", etc.

### Homepage
- Heading: "Welcome to ARdex" (no "the Aeron Region Pokédex").
- Purpose line under the heading: "Pokémon data and team tools for Cobbleverse and VGC." (overhaul, 09 DEC 2026). Hero is short (Pokémon of the day art 220px) so the four tiles show without scrolling at a 1277px window and on phones; keep the tiles above the fold when changing the hero.
- No logo image on ARdex (it stays on aeronregion.net only); the header shows the "ARdex" text with the tagline "Data & tools in one place" (hidden on phones).
- Background: Trick Room battle image, darkened.
- Tiles under the hero: Pokédex, Teambuilder, VGC usage, Type chart. About text describes the database + tools (Teambuilder, coverage, usage).
- Pokémon of the day: shows abilities (hidden marked), EV yield, Cobbleverse spawn, stats.
  The card is NOT one big link; the Pokémon name and each ability link separately.
  Float animation is subtle, not big movement.

### Pokédex list
- Page filters (search boxes on list pages) are compact (17rem) and centered with their dropdowns, PokemonDB style.
- "Show forms" is unchecked by default (one row per species).

### Mega Evolutions page
- /megas/ (Pokémon menu): every Mega from species.json (forme contains Mega), Cobbleverse overrides applied. Columns: # | icon | Name | Type | Ability | Mega Stone (item icon + link; Rayquaza shows Dragon Ascent) | stats | Total. Game filter: X & Y, ORAS, Legends: Z-A, Mega Dimension (lists in megas.astro; update when new Megas arrive). Split follows Bulbapedia: X & Y 30 (Latias/Latios included), ORAS 18, Z-A 26, Mega Dimension 19 Megas / 23 forms. Phones hide #, Mega Stone and the six stats (Total stays).

### Mechanics pages
- /terastallization/ and /dynamax/ (Pokémon menu, after Mega Evolutions; the three link to each other, Stellar links to Tera). Rules in a two-column table (.mech), then data: Tera picks from the latest VGC Bo3 1760+; Max Moves and G-Max Moves from @pkmn/dex (isMax), effects from moves.json short text without the "Base move affects power." prefix. Don't name a table class .mx (global type-chart CSS).

### Status conditions
- /status/ (Pokémon menu, after Dynamax & G-Max; Grant asked 01 DEC 2026): main statuses (badge colored like Showdown's BRN/FRZ/PAR/PSN/TOX/SLP; PAR uses dark text) + other conditions + a Pokémon Champions changes table (freeze 25% thaw / thaws on turn 3, paralysis 12.5%, sleep wakes by turn 3; source Serebii). One page per condition from src/data/statuses.json (text markup [[Move]] {{Ability}} <<Item>> ((slug|Text)) rendered by md() in src/lib/status.ts, unknown names stay plain text). Moves list is read from @pkmn/dex (status / volatileStatus / secondaries) plus hand-added extras; non-volatile pages also get the abilities that affect every status (Comatose, Purifying Salt, Leaf Guard, Flower Veil, Shields Down, Natural Cure, Shed Skin, Hydration, Healer). Move pages show a "Causes" row. Mechanics follow Scarlet & Violet / Showdown. Search entries come from prepare.mjs (statuses named like a move are listed after moves).

### Pokémon pages
- Type effectiveness: small fixed squares (32px), 2 rows of 9 (PokemonDB style).
- Base stats: PokemonDB-style table (min/max columns) with Showdown's flat bars and bar colors.
- Evolution: the stage you're on is a plain box, not a link.
- Damage taken includes abilities (e.g. Levitate shows Ground 0, "Includes Levitate").
  Multiple relevant abilities get toggle buttons. No "Before abilities" note.
- "Usage" section on the Overview (before Where to find; VGC formats and Smogon tiers): Format | Source | When | Usage | Rank, current formats first, 6 rows + "Show all formats"; each format links to that Pokémon on the usage page. Pokémon with no data show "Not used in any recorded VGC format or Smogon tier."
- Where to find > Cobbleverse (Grant, 04 DEC 2026, "make it easier to read" like LumyMon's list): table Rarity | Where | When | Levels, how/conditions in a soft line under Where; rows from cobbleverse.rows (scripts/spawn-readable.mjs; raw cobbleverse.spawns stay untouched). Biome tags are always spelled out as vanilla biomes; lists over 10 collapse behind a "N biomes ▾" toggle. Pack data stays the source; LumyMon is only the readability model (it disagrees with the pack in places, e.g. Growlithe rarity).
- Move category icons (CAT_SVG in src/lib/ac.ts, used everywhere): Physical is PokemonDB's own image, public/icons/move-physical.png (copied pixel for pixel from img.pokemondb.net/images/icons/move-physical.png: dark red outline, SEE-THROUGH middle, never white; faint light edge in dark mode only). Don't redraw it as an SVG. Special blue tilted rings, Status grey tilted pill with a dark left half. After touching icons, check them in dark mode in the Teambuilder pick list, a Pokémon's Moves tab and the calc.
- Moves tab: one list sorted Physical > Special > Status, with a "How" column
  (Lv / TM / Egg / Tutor). "By how it learns" view: one table per method, each sortable on its own by clicking a heading (level up starts sorted by level). Priority is a column (green +, red -).

### Moves / abilities / items / types
- Move pages: PokemonDB-style data table, effect text from Showdown, target diagram
  (Foe/Foe/User/Ally), "Learnt by" as one grid. No "In doubles" box for now.
- Abilities have their own pages with descriptions, linked from every Pokémon. Effect text = Showdown's desc unless src/data/ability-effects.json has a checked rewrite (Grant, 06 DEC 2026: Fur Coat "Defense is doubled" was wrong; say what the player sees, e.g. damage taken/dealt, not engine stat math, unless the game text itself says the stat changes). Then "Game descriptions": official text per game, newest first, same-text games share a row (src/data/ability-flavor.json from `node scripts/ability-text.mjs <pokeapi csv dir>`, PokeAPI's data/v2/csv). A list of 8+ names inside the effect text is shown as a linked multi-column list with a count, placed after the rest of the effect text (src/lib/desc.ts split(); Grant, 03 DEC 2026, Mold Breaker).
- Types page: "Click a type…"; 18 square picker tiles (3-letter label + name, 2 rows of 9), then the 18x18 chart with 32px square cells and small 3-letter headers, same style as a Pokémon's type defenses (no toggles or combo checker). The chart sits on a light panel in both modes; neutral cells stay light in dark mode.
- Moveset search: pick up to 4 moves, Cobbleverse movepool by default, results sortable by stat.

### VGC usage
- Under Tools ("VGC usage", /usage/). Pikalytics-style layout: Pokémon list with usage on the left (sticky, searchable), the selected Pokémon on the right: base stats, moves (type + category), teammates (icon + name; no type labels, they'd squeeze the names), items, abilities, Tera types, spreads. Wide container. Cards are large like Pikalytics: fixed 460px boxes in a 3-column grid, 42px rows, ~.95rem text, each box scrolls on its own (phones: auto height).
- Spreads always show nature and EVs/Stat Points together in one row (Nature | HP Atk Def SpA SpD Spe | %), never split.
- Tera types card is shown for every format; formats without Tera say "No Terastallization in this format", SV formats without data say "No Tera data for this period".
- Format picker grouped by source (Showdown ladder, Limitless tournaments, official majors), current formats first, then past formats (every VGC format since gen 8, each from its last full month on the ladder).
- Format picker: source tabs (Showdown ladder / Tournaments / Official majors), one dropdown grouped by game and year (Champions, Scarlet & Violet 2026, 2025, 2024…), Bo1/Bo3 as a toggle beside it (never separate list entries).
- Set builder is opt-in: browsing shows plain data; "Build a set from this data" opens it (stays open while you switch Pokémon; "Close set builder" hides it). While open, rows in Moves (up to 4), Items, Abilities, Tera types and Spreads/Natures are click-to-select (checkbox + highlight); "Your set" shows the Showdown text live, starting from the most common pick of each; "Reset to most common". Move type label sits right after the move name (doesn't need to line up); no Physical/Special/Status icon in usage cards. While the builder is open, clicking a name selects the row instead of following its link.
- Pickers show battle counts in each option (light italic, right column): a regulation shows its total over every recorded month and its month range; the Month dropdown shows each month's own count; events show their own count.
- Showdown formats: every month with a real ladder at 1500+ and 1760+ (Month dropdown + rating toggle); the default view is the last full month at 1760+ (matches Pikalytics).
- Tournaments and majors show how much data is behind them (events, team sheets, battles). No event dropdown. Official majors have an "Events in this data" table sorted by battles (each event links to its own page); Limitless tournaments are never listed or given pages by name (grassroots names look like spam). Each Pokémon shows its team count.
- "Add set to Teambuilder ▾" opens a list of your saved teams (plus "+ New team") and adds the set to the one you pick; "Copy as Showdown text".
- The Pokémon list never moves when you click in it (it only scrolls to a Pokémon picked from elsewhere that is out of view).
- Remembers your spot (localStorage): /usage/ and the Tools link reopen the last format, month, rating and Pokémon; switching format, month or rating keeps the same Pokémon; the set builder stays open or closed as you left it.
- Smogon tiers tab (sm- files, same Showdown stats source): gen 9 and gen 8 Ubers, OU, UU, RU, NU, PU, LC, Monotype, Doubles OU; last 12 months (gen 9) / 6 months (gen 8) at 1500+ and the top cutoff (1825+ for OU/DOU). Sets copy at Level 100 (LC 5).
- Data refreshes weekly via GitHub Actions (.github/workflows/usage.yml). No Smogon analyses or Pikalytics scraping.

### Formats & regulations
- Tools > "Formats & regulations" (/formats/, one page per format at /formats/<id>/; Grant asked 06 DEC 2026). Data: src/data/regs.json from `node scripts/regs.mjs`, which runs Showdown's own TeamValidator (@pkmn/sim + @pkmn/mods) on each format as Showdown last defined it (old regs copied from config/formats.ts history into the list F in the script; Champions M-A from the pinned 0.10.11 packages). The same script writes ../aeronregion-events/src/data/regs.json, so event presets and ARdex always match. Re-run it when Smogon changes a tier or a new regulation starts, and spot-check against Bulbapedia / Victory Road / ladder usage (src/data/usage) before pushing.
- Pool = Pokémon the format's game/Pokédex allows; banned = pool minus legal (shown individually); Megas are checked by their own tier (base holding its stone). Item formes (Zacian-Crowned) are kept; Gmax, Totem and cosmetic forms are left out. Dates in the `when` field are typed by hand (Victory Road / Serebii / Bulbapedia).

## Docs index
- docs/changelog.md: dated list of changes
- docs/decisions.md: longer reasoning behind decisions

### Damage calculator
- Tools > "Damage calculator" (/calc/). Math is @smogon/calc (same engine as calc.pokemonshowdown.com); Gen 1-9, Singles/Doubles.
- At windows up to 1500px (Grant's 1277px) the field column is 196px and the stat bar 44px so the EV slider keeps ~60px; check the calc at 1277 after any change to the stat table.
- Condensed layout: results on top (all 4 moves of both Pokémon as buttons with % ranges; the picked one spelled out with KO chance, rolls behind "Possible damage amounts"), then Pokémon | Field | Pokémon (1180px page). Rare options sit under "More" (gender, fainted allies, boosted stat; Leech Seed, Salt Cure, Battery etc., auras).
- "Load set ▾": most common set per format from our usage data (/calc/sets-<gen>.json, built from src/data/usage), your Teambuilder teams, or a pasted set.
- Stats table like the Teambuilder: Base + Showdown stat bar (big: 130px max, moves with EVs/IVs/nature/level), EVs box + slider, IVs, Stat, Boost; compact 24px boxes. No 510 EV total cap (only 252 per stat): "EVs left" goes negative in red so you can test spreads. Field column contents are centered.
- Move results show type effectiveness next to the range (Extremely / Super effective, Not very effective, Mostly ineffective, No effect), from the move's final type vs the defender's types (Tera if on).
- Level + Tera on one short row (small Level box, Tera box fits "Fighting"); Nature/Status/Ability/Item in one column, 14rem boxes: sized so the longest ability name ("Embody Aspect (Cornerstone)", 27 characters) fits. When abilities or items are added, re-check the longest name and widen the boxes if it gets cut off. EV slider gets the room left after a 92px stat-bar column.
- Field column starts with Level 100 / 50 / 5 buttons that set both Pokémon. Results list like Showdown: "<Pokémon>'s moves", one row per move (button + % range), two columns. Panel order like Showdown: Level + Tera, stats table, then Nature, Status, Ability, Item, HP, moves. Clicking the result line copies it; hovering only turns it link-blue with a pointer cursor (no box), like Showdown. A speed line under it shows both final Speeds (getFinalSpeed: boosts, Scarf, Iron Ball, paralysis, Tailwind, Swift Swim etc.) and who moves first; the Spe stat cell shows that final Speed too (dotted underline, raw stat in tooltip). Atk/Def/SpA/SpD cells show the stat after their Boost stage the same way (Grant, 01 DEC 2026). Boost is a small arrowless box; stat-table headers sit right-aligned over their numbers.
- "Damage calc" button on each Teambuilder set and "Send to damage calc" in the usage set builder put that set on the left side (localStorage ardex-calc-in; Stat Points converted to EVs).
- Ability dropdown: "<Pokémon>'s abilities" group first (hidden one marked "(hidden)"), then "Other abilities (Skill Swap, Entrainment…)". Boxes are 26px with normal line height so letters like g aren't clipped.
- Remembers everything in localStorage (ardex-calc), with each gen's Pokémon kept separately.

### Admin section
- /admin/ (Grant, 03 DEC 2026: "just me, hmac or sparklotix"): tools only for Grant's AR account: events /api/dex/me returns owner: true for ids in its DEX_ADMIN_USERS var (wrangler.jsonc), never for other admins ( src/lib/admin.ts, cached per tab in sessionStorage ardex-role). Linked from the account menu ("Admin") for Grant only, never from Tools. Pages are noindex. ARdex is static, so the gate hides the pages; it doesn't make their code secret (don't put secrets there). New admin tools go in the list in src/pages/admin/index.astro and wrap their content in #gate / #gated.

### Turn simulator
- Admin > "Turn simulator" (/admin/turns/, admin only, 1180px page, Grant asked 03 DEC 2026; moved out of Tools the same day). Engine is @pkmn/sim (Showdown's simulator, the same code family Cobblemon battles run on), loaded only on this page. Format gen9doublescustomgame (no team validation: Megas, Tera and moves Scarlet/Violet removed all work). Setup: two paste boxes + "Load team ▾" (Teambuilder teams, same conversion as the calc), Lead/Back/Out per Pokémon (exactly 2 leads), Rolls seed. Battle: field line, per-slot move select (priority shown, Prankster included) + target select + Mega/Tera boxes + switches; Run turn / Undo turn / Copy log / Back to teams. The log is the engine's protocol turned into plain lines in engine order: moves numbered per turn, effects indented under them. The whole battle is replayed from the seed on Undo and New rolls, so results are reproducible. Remembers the two pastes and roles (ardex-turns).

### Teambuilder
- Layout mirrors Showdown's compact teambuilder: a set card on top (art | details + Pokémon/Item/Ability | moves; no stat summary box), then the EV editor and the pick list side by side. The pick list stays open (move list for the next empty slot by default).
- Below the EV editor only "Remaining" for the selected format (EVs or Stat Points) and the nature; no extra totals or notes.
- Artwork: PokéAPI HOME renders for both normal and shiny (they match); official artwork only as a fallback.
- Pokémon search has Showdown-style filters (type, ability, move chips).
- Pokémon pick list is Showdown's teambuilder list (Showdown is THE model for the builder): takes the full width and is tall (min(70vh, 640px)) while choosing a Pokémon; grouped by tier with a heading per tier in Showdown's order (AG, Uber, OU, UUBL, UU … ZU, NFE, LC; SV Smogon tier, else National Dex tier, from tb.json `tiers`), alphabetical inside a tier; each row: tier | 40x30 box icon | name | small 35x14 Showdown-style type labels | abilities stacked | hidden ability | stats with tiny labels above each number. All Pokémon are listed (no 150 cap). Headings like Showdown: Number | Name | Types | Abilities | stats. Number/Name/stat headings sort (again to flip, third click back to tier groups); while sorted, Pokémon the format doesn't allow stay in an "Illegal Pokémon" group at the bottom (Grant, 06 DEC 2026), the active one is shaded; Types and Abilities open a list of every type/ability with a green "Filter" button that adds that filter and returns to the list. Form names show the form part smaller (Hoopa<small>-Unbound</small>). These small type labels are the one exception to the 80x16 type-label rule.
- Stat bars use Showdown's formula, sized as at Lv. 100, and move with EVs/IVs/nature/level. Don't change how much they move.
- Nature is set by typing + or - after a stat's EVs (no +/- buttons).
- + adds an empty slot; changing a slot's Pokémon resets EVs, IVs and nature.
- Opens on a team list like Showdown's teambuilder home: a "Formats" sidebar on the left (All teams + each format used, with team counts), "All teams (N)", + New Team, search teams, one box per team ([format] name + box icons) with Edit / Copy / Delete (two clicks); clicking a box opens the builder, "◂ Teams" goes back. A shared link (?team=) or an added set (?add=) opens the builder directly.
- Format picker grouped like Showdown: All games, Cobbleverse, Champions, S/V Singles (OU, Ubers, UU, RU, NU, PU, ZU, LC, Monotype, AG), S/V Doubles (Doubles OU/Ubers/UU/LC), National Dex (OU, Ubers, UU, Monotype, AG), Movepools by game. The format decides the Pokémon list's tiers (tb.json tSV / tD / tND): its tiers first in order, tiers above it and Pokémon not in it under "Illegal Pokémon" at the bottom. Searching shows "Pokémon" then "Illegal Pokémon", with the typed part underlined. Illegal rows show only tier, icon, name and a red outlined italic "Illegal" tag (Showdown).
- Editor toolbar, two rows: (1) ◂ Teams | team name | Format …… Switch team ▾ | + New team; (2) one joined group Import | Export to PokéPaste ↗ | Copy link, then Check coverage …… Delete team (red, right edge, two clicks). Keep destructive buttons away from the others.
- Pick list: zebra rows, descriptions at .84rem in near-full ink color so they're readable.
- Pokémon pick list is dense like Showdown's (1px row padding, small stat labels) but stays at the page's 1.3x scale. Drawing it at 1x (zoom .7692) was tried 29 NOV 2026 and was too small to read on Grant's setup (1920x1080, browser at 75%, windowed). Don't shrink text below the page scale to look denser; tighten padding and gaps instead.
- Grant's view to check against: 1920x1080 screen, Brave at 75% zoom, often windowed. Screenshot at that size before calling anything "compact".
- Team slot tabs are short rectangles like Showdown's (92px wide, min 48px tall, 40x30 box icon above the name), not squares. Height is auto so names with g/p/y aren't clipped.
- Accounts are OPTIONAL (Grant, 01 DEC 2026): everything works signed out (teams in localStorage). Sign-in uses the events.aeronregion.net accounts (Google first, Discord second) and only syncs Teambuilder teams (src/lib/sync.ts -> /api/dex/teams). The sign-in/out box sits under the team list, and the header has an account menu (Sign in with Google / Discord, or My teams / Sign out); signing in returns to the page you were on. Never require sign-in for any feature.
- Sets added or imported are converted to the team's format: EVs -> Stat Points for Champions teams (66 total, 32 max, Lv 50, 31 IVs) and Stat Points -> EVs for other teams; an empty team takes the set's format. The message says when a set was converted.
- "Suggest fixes" (toolbar row 2, after Check coverage) opens the team report panel above the slot tabs: problems as red boxes with a ! (Grant prefers that to a text list), then Pokémon / coverage moves / Tera suggestions. Suggestions never overwrite a Pokémon or move he didn't choose to replace (Pokémon swaps use the "Replaces" picker; full move sets get Open instead of Add move), and Undo restores the team. Logic lives in src/lib/teamfix.ts; legality uses fmtTiers(), the same rules as the pick list. A "Starts with" letters box (TC = T or C, same letter rule as the pick list's Alphabet Draw filter) limits the Pokémon suggestions. "↻ Reroll" (Grant, 01 DEC 2026) pages through the ranked Pokémon suggestions 6 at a time (report() returns up to 60), wrapping to the top; resets to the best 6 when a fix is applied, the letters change or the panel is reopened. Type chips in its rows are wrapped in .fxc so phones can hide them (the global type-label rule overrides display on .tchip).
- Megas (Grant, 01 DEC 2026): a Mega always holds its Mega Stone. Giving a normal Pokémon its stone turns it into the Mega (keeps EVs/moves/nature; X/Y stones switch between X and Y); any other item turns it back. Picking a Mega from the list adds its stone (Rayquaza-Mega: Dragon Ascent, no stone). Megas can't Terastallize: Tera box disabled showing "Mega", no Tera line in Showdown text, no Tera suggestions in Suggest fixes. Data: tb.json `megas` from scripts/megamap.mjs (run `node scripts/megamap.mjs` to patch tb.json alone).
- Regulations and AR events as formats (Grant, 06 DEC 2026: "allow for regulation AND events to sort"): VGC regs (A–J, Champions M-A–M-D) and AR events (live from events' /api/dex/events) are Format picker entries; the pick list marks what they don't allow Illegal; Champions regs use Stat Points; the team list's Formats sidebar follows picker order.
- Choose what to check (Grant, 06 DEC 2026): the Team report starts with a "Check" row of toggles (box icon + name; left-out ones faded and struck through), stored as mon.skip (cleared when the slot's Pokémon changes). Check coverage passes the left-out ones (&off=) and the coverage page has an Included / Left out button on each card. Species-clause and "Replaces" still use the whole team.
- Max bulk (Both / Physical / Special) sits beside the EVs heading, not under the editor (the area under the editor stays Remaining + nature only).
- VGC builds (Grant, 01 DEC 2026): a real bordered "Find VGC build" button on the set card (before Damage calc / Delete; on phones that row sits above the set card via grid area "tools" in global.css; hidden on empty slots, shaded while open) opens the "VGC builds for <Pokémon>" panel above the slot tabs listing the Pokémon's most common set per format (default view of each format, from /sets/<id>.json built by src/pages/sets/[id].json.ts): Format + month | Usage % | rank | set on two lines (item · ability · Tera · nature + spread, then moves; full text in a tooltip) | Usage ↗ (new tab) + Use set. Formats matching the team's format come first; 8 rows then "Show all formats"; filter box. Use set replaces only the selected slot (keeps shiny/gender), converts EVs <-> Stat Points via fitTo, and offers Undo. Switching slots redraws the panel for the new Pokémon.
