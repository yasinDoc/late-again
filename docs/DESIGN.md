# Design notes

## Scoring

For a pick of four cards and a boss *B*:

```
believability = weightedAverage(card.b, B.weight) + tagAdjustments      (clamped 0-10)
survived      = believability >= B.need
absurdity     = sum(card.a)
points        = survived ? round((absurdity + B.softSpotBonus) * 10) : 0
```

- `B.weight` makes one slot count more toward believability (Marge counts *proof* twice, Dale counts *the
  ask* twice, Beatrix counts *the twist* twice).
- `B.like` / `B.hate` are card tags that nudge believability (and, for liked tags, add bonus absurdity).
- Verdicts: `great` (survived, high absurdity), `ok`, `meh` (survived, low absurdity), `fired`.
- Rank compares your points to the best possible score for that day's hand.

The server re-scores every pitch with the same shared code; it never trusts a client score.

## Daily fairness

`dailyFor(date)` seeds an RNG from the UTC date, picks a boss, then deals three cards per slot. If
`bestPossible(hand) < 120` the deal is re-rolled (deterministically) until it is winnable. Balance targets
(share of random excuses that survive): hardest bosses about 25%, easiest about 80%.

`npm run test:unit` checks every day for a year.

## Midnight rollover

The client sends the date it was playing. The server accepts today or yesterday, so a pitch started just
before 00:00 UTC still counts. Anything older falls back to today's hand and is rejected if the picks don't
match.

## Server state (Redis)

| Key | Contents |
| --- | --- |
| `play:{date}:{userId}` | the user's pitch and score (one per day) |
| `scores:{date}` | sorted set of userId by points |
| `excuses:{date}` | hash of userId to `{ name, sentence }` |
| `claim:{date}:{userId}` | atomic one-pitch-a-day guard (`incrBy`; only the caller that gets `1` wins) |
| `streak:{userId}` | `lastDate\|count` |

Daily keys expire after 14 days. If saving a pitch fails after the claim, the claim is released so the
player is never locked out of a pitch that wasn't stored. Logged-out viewers can play, but nothing is
saved for them (no identity to attach a streak or a daily limit to).

## Visual system

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#f3ead2` | memo paper |
| `--ink` | `#1d1a16` | text, borders |
| `--tomato-bright` | `#c4361f` | primary action, warnings |
| `--green` | `#2f6b3c` | survived, meter |
| sticky yellow | `#fbe27a` | house rule |

Type: typewriter (Courier stack) for body and boss speech, heavy sans (Arial Black) for headings and
stamps, narrow sans for labels. Faces are parametric SVG (`src/client/Face.tsx`): skin, hair style, glasses
and tie per boss, with four moods.

Compaction tiers keep the whole game on one screen: default, `max-height: 700px`, `max-height: 600px`.
All animation is disabled under `prefers-reduced-motion`.
