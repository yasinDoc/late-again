# Writing cards and bosses

The humor lives in two files and needs no engine changes.

## Cards (`src/shared/cards.ts`)

```ts
{ id: 'p21', slot: 'proof', text: 'the pigeon has a lawyer', b: 2, a: 8, tags: ['animal', 'official'] }
```

- **slot**: `what`, `twist`, `proof` or `ask`. The text must read as a clause that follows its lead-in:
  - `what`: *Sorry I'm late: ...*
  - `twist`: *..., and then ...*
  - `proof`: *..., and ...*
  - `ask`: *..., so ...*
- **b** (believability) and **a** (absurdity): 0 to 10. Keep `b + a` near 10 so the trade-off stays honest.
- **tags** (optional): `animal`, `official`, `food`, `family`, `tech`, `weather`. Bosses react to these.
- Ids are unique; keep the slot prefix (`w`, `t`, `p`, `a`).
- Voice: specific and deadpan beats random. *"a goose with a grudge"* beats *"something weird happened"*.

## Bosses (`src/shared/bosses.ts`)

- `need`: minimum believability to survive (3.8 to 5.8 today).
- `rule`: one plain sentence. This is shown to the player, so say exactly what the boss does.
- `weight`, `like`, `hate`: the mechanics behind the rule. They must match what `rule` says.
- `lines`: five reactions (`greet`, `great`, `ok`, `meh`, `fired`), each in the boss's voice.
- Optional card-pick quips live in `QUIPS` in `src/shared/game.ts`.

## Checklist

1. `npm run test:unit` (new content must keep every day winnable).
2. `npm run dev` and play a day with the new boss or cards.
3. Read the full sentences aloud. If one makes you smile, ship it.
