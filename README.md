# Late Again

**A daily Reddit game where you lie to your boss and try not to get fired.**

Built with [Devvit Web](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview) for
Reddit's *Game of the Day* hackathon.

<p>
  <img src="docs/playing.jpg" alt="Building an excuse: boss, sticky-note house rule, excuse sheet, card tray, poker-face meter" width="300">
  &nbsp;&nbsp;
  <img src="docs/result.jpg" alt="Result card: rubber stamp, boss reaction, your excuse, itemized receipt and rank" width="300">
</p>

## The game

Every day a new boss wants to know why you were late. You get twelve hand-written excuse cards and build
one sentence from four parts:

> Sorry I'm late: **what happened**, and then **the twist**, and **the proof**, so **the ask**.

Each card has a hidden *believability* and a hidden *absurdity*. Absurd cards score big, but the
**poker-face meter** (the running believability) has to stay past the **BOSS** line or you're fired and
score nothing. Every boss also has a house rule that bends the scoring: *"proof counts double"*,
*"animals buy you trust"*, *"weather costs you"*, *"food can bribe him"*.

- **60 seconds** to play. One real pitch per day, plus an uncounted **Practice pitch**.
- The boss **reacts to every card** you tuck in, in his own voice, and his face changes with the mood.
- You finish on **one result card**: a rubber stamp, the boss's verdict, your full excuse, an itemized
  receipt, a rank (*Recently Unemployed* to *Perfect Alibi*), your streak, and yesterday's champion.
- **Copy excuse** puts your sentence and score on the clipboard; **Defend it in the comments** jumps to the
  post's thread, which is where the best excuses get argued over.
- New boss, new rule and new hand at **00:00 UTC**.

### Why it works with very few players

Nothing waits on other people. The puzzle is deterministic per day, so it is fully playable alone, and the
leaderboard is a bonus: it fills in as players arrive and degrades to "no survivors yet".

## Design

A 1990s interoffice memo: cream paper and grain, a typewriter face for the boss's lines, a yellow
sticky-note house rule, a desk nameplate, an ID-badge photo, a paperclip, a rubber stamp that slams, and a
receipt that prints line by line. Everything is hand-drawn SVG and CSS. There are no stock images and no
generic UI kit.

- Fits one screen from 320x568 up (three compaction tiers), plus the inline feed card.
- Contrast: body text 8-14:1, controls at least 4.2:1.
- Respects `prefers-reduced-motion`. Sound is synthesized (no audio files) and **off by default**.
- Contextual hints instead of a tutorial screen.

## How scoring works

For a pick of four cards and boss *B*:

```
believability = weightedAverage(card.b, B.weight) + tagAdjustments      (clamped 0-10)
survived      = believability >= B.need
absurdity     = sum(card.a)
points        = survived ? round((absurdity + B.softSpotBonus) * 10) : 0
```

`B.weight` doubles one slot's pull on believability (e.g. Marge counts *proof* twice). `B.like` / `B.hate`
tags shift believability (and a bonus for liked tags). The daily hand (3 cards per slot) comes from a
seeded RNG keyed on the UTC date and is **re-rolled until the best possible score is at least 120**, so no
day is unwinnable. A unit test checks that for a full year.

## Tech stack

- **Client:** React 19 + Vite, plain CSS, a hand-rolled SVG face, WebAudio for sound
- **Server:** Hono on Devvit's Node runtime, **Redis** (via `@devvit/web/server`) for plays, streaks and
  the leaderboard
- **Shared:** `src/shared` holds cards, bosses, daily seed and scoring. The client and server use the same
  code, so the server validates every pitch against the same rules.

```
src/
  shared/   cards.ts  bosses.ts  game.ts  api.ts      game data + scoring + types
  server/   routes/api.ts (init, submit)  routes/menu.ts  routes/scheduler.ts  routes/triggers.ts
  client/   game.tsx (expanded view)  splash.tsx (feed card)  Face.tsx  sound.ts  index.css
test/       game.test.ts                                unit tests
devvit.json                                             app config (entrypoints, menu, daily cron)
```

## Getting started

Requires **Node 24+** and a Reddit account with a test subreddit.

```bash
npm install
npm run login       # once, with your Reddit account
npm run dev         # devvit playtest on your test subreddit
```

Then, in your subreddit, use the moderator menu **Post today's memo** to create a game post.

| Script | What it does |
| --- | --- |
| `npm run dev` | Live playtest on Reddit |
| `npm run build` | Build client and server into `dist/` |
| `npm run test:types` | TypeScript project check |
| `npm run lint` | ESLint |
| `npm run test:unit` | Unit tests (cards, bosses, daily fairness, scoring) |
| `npm run deploy` | Type-check, lint, then upload the app (does **not** publish it) |

> **Hackathon note:** upload and playtest the app, but **do not submit it for publishing**. Submit the
> developers.reddit.com listing link and a public demo post instead.

## Writing your own content

The humor lives in two files and needs no code changes:

- **`src/shared/cards.ts`**: add a card with `{ id, slot, text, b, a, tags }`. `b` is believability, `a` is
  absurdity (both 0-10). Cards must read as a clause that fits their slot's lead-in. Keep `b + a` near 10
  so the trade-off stays honest.
- **`src/shared/bosses.ts`**: add a boss with a `need` threshold, a plain-words `rule`, and five reaction
  lines. Run `npm run test:unit` afterwards; it checks that the new boss is fair on every day.

## Roadmap

- Weekend "special" bosses and seasonal card packs
- Sticky flair for streaks (e.g. *Perfect Alibi x3*)
- Moderator-submitted cards

## License and credits

BSD-3-Clause. The project started from Reddit's
[`devvit-template-react`](https://github.com/reddit/devvit-template-react) (copyright Reddit Inc.); see
[LICENSE](LICENSE). Game design, cards, bosses and visuals are original.
