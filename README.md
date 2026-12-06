# Late Again

[![CI](https://github.com/yasinDoc/late-again/actions/workflows/ci.yaml/badge.svg)](https://github.com/yasinDoc/late-again/actions/workflows/ci.yaml)
![Built with Devvit Web](https://img.shields.io/badge/built%20with-Devvit%20Web-ff4500)
![License](https://img.shields.io/badge/license-BSD--3--Clause-blue)

**A daily Reddit game where you lie to your boss and try not to get fired.**

Built with [Devvit Web](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview) for
Reddit's *Game of the Day* hackathon.

<p>
  <img src="docs/playing.jpg" alt="Building an excuse: boss, sticky-note house rule, excuse sheet, card tray, poker-face meter" width="300">
  &nbsp;&nbsp;
  <img src="docs/result.jpg" alt="Result card: rubber stamp, boss reaction, your excuse, itemized receipt and rank" width="300">
</p>

## Contents

- [How it plays](#how-it-plays)
- [Features](#features)
- [Getting started](#getting-started)
- [Project layout](#project-layout)
- [More docs](#more-docs)
- [License and credits](#license-and-credits)

## How it plays

Every day a new boss wants to know why you were late. You get twelve hand-written excuse cards and build
one sentence from four parts:

> Sorry I'm late: **what happened**, and then **the twist**, and **the proof**, so **the ask**.

Each card has a hidden *believability* and a hidden *absurdity*. Absurd cards score big, but the
**poker-face meter** (running believability) has to stay past the **BOSS** line or you're fired and score
nothing. Every boss also has a house rule that bends the scoring: *"proof counts double"*, *"animals buy
you trust"*, *"weather costs you"*, *"food can bribe him"*.

One real pitch per day, plus an uncounted **Practice pitch**. A new boss, rule and hand arrive at
**00:00 UTC**.

## Features

- **A boss who reacts.** He blinks, talks, and answers every card you tuck in, in his own voice.
- **One result card.** Rubber stamp, verdict, your full excuse, an itemized receipt, a rank (*Recently
  Unemployed* to *Perfect Alibi*), your streak, and yesterday's champion.
- **Built for the comments.** *Copy excuse* and *Defend it in the comments* turn each result into a
  conversation starter.
- **Fair by construction.** Every day's hand is re-rolled until it is winnable; a unit test checks a full
  year.
- **Playable alone.** Nothing waits on other players, so it works with a handful of users.
- **A real identity.** A 1990s interoffice memo look: paper grain, sticky-note rule, desk nameplate,
  ID-badge photo, paperclip, slamming stamp. Hand-drawn SVG and CSS, no stock UI kit.
- **Accessible.** Fits one screen from 320x568 up, strong contrast, reduced-motion support, and sound that
  is synthesized and off by default.

## Getting started

Requires **Node 24+** and a Reddit account with a test subreddit.

```bash
npm install
npm run login       # once, with your Reddit account
npm run dev         # live playtest on your test subreddit
```

The app is registered on developers.reddit.com as `oh-no-late-again` (the `name` in `devvit.json`; if you
fork this, change it to your own app's name). Then use the moderator menu **Post today's memo** in your
subreddit to create a game post.

| Script | What it does |
| --- | --- |
| `npm run dev` | Live playtest on Reddit |
| `npm run build` | Build client and server into `dist/` |
| `npm run test:types` | TypeScript project check |
| `npm run lint` | ESLint |
| `npm run test:unit` | Unit tests: game data, daily fairness, scoring, and the API against an in-memory Redis |
| `npm run deploy` | Type-check, lint, then upload the app (does **not** publish it) |

> **Hackathon note:** upload and playtest the app, but do not submit it for publishing. Submit the
> developers.reddit.com listing link and a public demo post instead.

## Project layout

```
src/
  shared/   cards.ts  bosses.ts  game.ts  api.ts     game data, scoring, API types (client + server)
  server/   routes/api.ts  menu.ts  scheduler.ts     Hono API, Redis state, daily post
  client/   game.tsx  splash.tsx  Face.tsx  sound.ts  index.css
test/       game.test.ts  api.test.ts  fakes/         unit tests and an in-memory `@devvit/web/server`
docs/       DESIGN.md  CONTENT.md  *.jpg             deeper docs and screenshots
devvit.json                                          app config (entrypoints, menu, daily cron)
```

## More docs

- [docs/DESIGN.md](docs/DESIGN.md): scoring rules, daily fairness, visual system, architecture
- [docs/CONTENT.md](docs/CONTENT.md): how to write new cards and bosses
- [AGENTS.md](AGENTS.md): notes for AI coding agents working in this repo

## License and credits

BSD-3-Clause, see [LICENSE](LICENSE). The project started from Reddit's
[`devvit-template-react`](https://github.com/reddit/devvit-template-react). Game design, cards, bosses and
visuals are original.
