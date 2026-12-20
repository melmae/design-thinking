# Activity taxonomy

Status: **ready to lock**, pending your review of the five test entries.

The rule: anything people filter on uses a fixed list of allowed values, and the build rejects any other value. Anything people only read can be free text.

## Core idea: an activity has a main way to run it, and optionally others

Tags don't always describe the activity as a whole. Worst Idea First can be a 10-minute light opener *or* a 45-minute core ideation session, depending on how you run it. So:

- **Activity = its main way.** The top-level tags, `outcome` and body steps describe the usual way to run it. `mainWay` gives that way a display name ("Full session").
- **Other ways** (`ways`): alternate ways to run it (Quick warm-up, Mischief mode…). Each one **inherits the main way's tags and overrides any of them**. Many activities have none.
- **Adaptations** (`adaptations`): small tweaks for a format or group size ("remote: use anonymous stickies"). They **don't change tags or filtering**; they're shown in context.
- **Separate activities.** When a variant loses what makes the activity work, it becomes its own entry and the two link to each other through `related`. The trigger can be format (a remote Spectrum Line on a slider loses the physical commitment), group size, purpose, or anything else.

### How this handles "sometimes it adapts, sometimes it's exclusive"

| Situation | How it's modeled |
|---|---|
| Same activity, different character (light opener vs deep main) | An alternate way with its own `slot`, `energy`, `thinking`, `duration` |
| Works in a format with minor tweaks | The format is in the tags; the tweak is an `adaptation` |
| Only works in some formats or sizes | That value is missing from every way's tags, so filters exclude it |
| Only one way works remotely | Override `format` on that way only |
| The variant changes what the activity fundamentally is | A separate activity, linked through `related` |

### Filtering and ranking

- An activity matches when **its main way or one of its other ways matches every active filter**. The match is checked within a single way, never across ways: "remote + under 15 min" only matches if one way is both remote *and* short.
- **Ranking:** activities whose main way matches come first. Activities that only match through another way come after.
- **UI requirement:** results that match through another way are clearly marked with that way's name ("via *Quick warm-up* · 10 min"). Any adaptation for the active format or group size is shown on the card.

## Filter fields

Every field below is set at the top level (the main way) and can be overridden on any other way. Each field has a **key** (used in the entry files) and a **label** (what visitors see). Value labels describe the thing itself, not a low/medium/high scale.

**Primary** filters are open by default in the bank and appear on result cards. **Secondary** filters are folded away and only show on the activity page.

| Key | Label | Tier | Select | Values: key → label                                                                                                                                                                                                                                                                                                                | Notes |
|---|---|---|---|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---|
| `purpose` | What it's for | primary | multi (1–3) | `ideation` → Ideation, `understanding-users` → Understanding users, `problem-framing` → Framing the problem, `alignment` → Alignment, `prioritization` → Prioritizing, `decision-making` → Making a decision, `getting-unstuck` → Getting unstuck, `reflection` → Reflection, `connection` → Connection, `energizing` → Energizing | Covers more than design thinking phases. |
| `duration` | Time | primary | range | `{ min, max }` minutes → buckets: Up to 15 min, 15–45 min, 45–90 min, 90+ min                                                                                                                                                                                                                                                      | |
| `groupSize` | Group size | primary | range | `{ min, max }` people → buckets: Solo or pair (1–2), Small (3–8), Medium (9–20), Large (20+)                                                                                                                                                                                                                                       | |
| `format` | Where | primary | multi | `in-person` → In person, `remote` → Remote, `hybrid` → Hybrid                                                                                                                                                                                                                                                                      | |
| `slot` | When in the session | secondary | multi | `opener` → Opener, `main` → Main activity, `closer` → Closer, `reset` → Mid-session reset                                                                                                                                                                                                                                          | |
| `energy` | Room energy | secondary | single | `calm` → Calm, `active` → Active, `high` → High-energy                                                                                                                                                                                                                                                                             | Physical and social. Calm = seated and quiet; high-energy = up, moving, loud. |
| `thinking` | Thinking required | secondary | single | `quick` → Quick reactions, `some` → Some thinking, `deep` → Deep thinking                                                                                                                                                                                                                                                          | Mental effort. Was `depth`. |
| `tone` | Vibe | secondary | single | `straightforward` → Straightforward, `playful` → Playful, `delightfully-weird` → Delightfully weird                                                                                                                                                                                                                                | Was `unhinged`. |
| `facilitation` | Facilitator experience | secondary | single | `first-timer` → First-timer friendly, `some` → Some experience helps, `experienced` → For experienced facilitators                                                                                                                                                                                                                 | Was `difficulty`. First-timer friendly = can be run straight from the page. |
| `prep` | Prep | secondary | single | `none` → No prep, `quick` → Under 15 min, `involved` → More involved                                                                                                                                                                                                                                                               | More involved = a template, a draft, a briefing. |
| `materials` | Materials | secondary | multi | `none`, `sticky-notes`, `markers`, `whiteboard`, `digital-whiteboard`, `printed-template`, `timer`, `index-cards`, `dot-stickers`, `tape`, `paper`                                                                                                                                                                                  | Grows as needed. Details like "three sticky colors" go in the steps. |

**Role** is not a field. Roles are preset filter shortcuts on the home page (e.g. "For PMs" = alignment + prioritization + decision-making).

## Content fields (shown on the page, not filtered)

| Field | Required | Shape |
|---|---|---|
| `title` | yes | string |
| `aka` | no | string[]. Other names, used by search. |
| `summary` | yes | One sentence about the activity, shown on the card. |
| `mainWay` | yes | Display name of the main way ("Full session"). |
| `outcome` | yes | One line: what the group walks away with. Other ways can override it. |
| `steps` | yes | The standard way's steps, as a numbered list in a `|` block. Variations use the same shape. |
| *body* | yes | Markdown below the frontmatter: `## Why it works`, plus anything else worth saying. |
| `ways` | no | `[{ id, name, summary, outcome?, steps?, ...tag overrides }]`. Variations only, not the standard way. Give a variation its own `steps` whenever it changes what people do. |
| `adaptations` | no | `[{ when, notes }]`. `when` is one of `in-person`, `remote`, `hybrid`, `pair`, `small-group` (3–8), `medium-group` (9–20), `large-group` (20+). |
| `tips` | no | string[]. Facilitator tips and common pitfalls. |
| `related` | no | Slugs of other activities, including split-off variants. |
| `source` | no | `{ name, url? }`. Credit for where the activity comes from. |

## Decisions from the first five test entries

1. **Energy and depth are separate fields.** Press Release (quiet, mentally hard) and Spectrum Line (easy, on your feet) couldn't share one axis.
2. **Ranking and marking.** Warm-up ways would otherwise put almost every activity under `energizing`. Main-way matches rank first, and matches through another way are labeled with that way's name.
3. **No duplicate main way.** The top-level tags *are* the main way, named by `mainWay`. `ways` lists only alternates.
4. **Split rule.** A variant that loses the core of the activity becomes a separate activity, whatever caused the change.
5. **All steps live in the frontmatter**, the standard way's and each variation's, as numbered lists in `|` blocks. That lets the activity page switch between them. A variation that drops or changes a step (Quick warm-up skips the flip) needs its own `steps`; inheriting the standard steps would be wrong.
6. **Plain-language terms.** Filter labels describe what you get, not a low/medium/high scale. `depth` became `thinking`, `difficulty` became `facilitation`, `unhinged` became `delightfully-weird`, and Villain mode became Mischief mode.
7. **Primary vs secondary filters.** What it's for, Time, Group size and Where are open by default and shown on result cards. The rest are folded away.
8. **Visitor-facing names for ways.** The site says "the standard way" for the main way and "variations" for the other ways. The activity page opens on the standard way, shown as a larger card, with variations grouped beside it.
9. **Icons are per purpose for now.** Each activity shows the icon of its first `purpose`, in that purpose's color: a 7×7 one-color pixel grid with gaps between pixels. Per-activity icons can come later, once the bank is big enough to be worth drawing for. The ten icons (`#` = filled):

```text
ideation            alignment           connection          getting-unstuck     understanding-users
..###..             .#####.             ####...             .......             ..###..
.#####.             #.....#             ####...             .......             ..###..
#######             #.###.#             ####...             ###....             ..###..
#######             #.#.#.#             #......             #.#####             .......
.#####.             #.###.#             ...####             ###.#.#             .#####.
.......             #.....#             ...####             .......             #######
..###..             .#####.             ......#             .......             #######

problem-framing     prioritization      decision-making     reflection          energizing
##...##             #######             .......             ...#...             ...###.
#.....#             .......             ......#             #.....#             ..###..
.......             #####..             .....##             ##.#.##             .###...
...#...             .......             #...##.             ###.###             #######
.......             ###....             ##.##..             ##.#.##             ...###.
#.....#             .......             .###...             #.....#             ..###..
##...##             #......             ..#....             ...#...             .##....
```

## Test entries

Five entries live in [`src/content/activities/`](../src/content/activities/). Worst Idea First shows the model best: "opener + up to 15 min" matches through *Quick warm-up*, "problem-framing" matches through *Mischief mode*, and "opener + 45 min" matches nothing, because no single way is both.
