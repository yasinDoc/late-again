import './index.css';

import { navigateTo, showToast } from '@devvit/web/client';
import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type {
  InitResponse,
  PlayResult,
  SubmitResponse,
  TopExcuse,
} from '../shared/api';
import { CARD_BY_ID, SLOTS, type SlotId } from '../shared/cards';
import {
  believability,
  bossById,
  rankOf,
  reactTo,
  scoreExcuse,
  verdictStamp,
  type Picks,
  type Verdict,
} from '../shared/game';
import { Face, type Mood } from './Face';
import * as sfx from './sound';

type Draft = Partial<Picks>;

const useTypewriter = (text: string, speed = 14): { text: string; typing: boolean } => {
  const [typed, setTyped] = useState({ t: '', n: 0 });
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped({ t: text, n: i });
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed, reduce]);
  if (reduce) return { text, typing: false };
  const shown = typed.t === text ? text.slice(0, typed.n) : '';
  return { text: shown, typing: shown.length < text.length };
};

const verdictMood = (v: Verdict): Mood =>
  v === 'great' ? 'amused' : v === 'fired' ? 'furious' : v === 'meh' ? 'suspicious' : 'neutral';

const timeToMidnightUtc = (): string => {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const mins = Math.max(0, Math.floor((next - now.getTime()) / 60000));
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
};

const prettyDate = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

const commentsUrl = (postId: string): string =>
  `https://www.reddit.com/comments/${postId.replace(/^t3_/, '')}`;

const SoundChip = () => {
  const [on, setOn] = useState(sfx.soundOn());
  return (
    <button
      type="button"
      className="sndchip"
      aria-pressed={on}
      aria-label={on ? 'Sound effects on' : 'Sound effects off'}
      onClick={() => {
        sfx.setSound(!on);
        setOn(!on);
      }}
    >
      {on ? 'Sfx on' : 'Sfx off'}
    </button>
  );
};

const Header = ({ date, streak }: { date: string; streak: number }) => (
  <header className="mh">
    <div>
      <div className="mh-title">INTEROFFICE MEMO</div>
      <div className="mh-sub">{prettyDate(date)} &middot; Re: you, late</div>
    </div>
    <div className="hdr-right">
      <SoundChip />
      <div className="chip" aria-label={`Streak ${streak} days`}>
        {streak > 0 ? `Day ${streak}` : 'New hire'}
      </div>
    </div>
  </header>
);

const Playing = ({
  init,
  onSubmit,
  busy,
  practice,
}: {
  init: InitResponse;
  onSubmit: (picks: Picks) => void;
  busy: boolean;
  practice: boolean;
}) => {
  const boss = bossById(init.daily.bossId);
  const [draft, setDraft] = useState<Draft>({});
  const [active, setActive] = useState<SlotId>('what');
  const [reaction, setReaction] = useState<string | null>(null);

  const bel = believability(boss, draft);
  const complete = SLOTS.every((s) => draft[s.id]);
  const count = SLOTS.filter((s) => draft[s.id]).length;

  const mood: Mood =
    count === 0
      ? 'neutral'
      : bel < boss.need - 0.5
        ? 'suspicious'
        : bel >= boss.need + 1.5
          ? 'amused'
          : 'neutral';

  const spoken = reaction ?? (practice ? 'Practice round. Go wild. I won’t remember.' : boss.lines.greet);
  const speech = useTypewriter(spoken);

  const pick = (slot: SlotId, id: string) => {
    const card = CARD_BY_ID[id];
    sfx.pick();
    setDraft((d) => ({ ...d, [slot]: id }));
    if (card) setReaction(reactTo(boss, card, String(count)));
    const idx = SLOTS.findIndex((s) => s.id === slot);
    const next = SLOTS[idx + 1];
    if (next && !draft[next.id]) setActive(next.id);
  };

  return (
    <>
      <section className="boss" aria-label="Today's boss">
        <div className="face">
          <Face look={boss.look} mood={mood} talking={speech.typing} />
        </div>
        <div className="boss-text">
          <div>
            <div className="boss-name">{boss.name}</div>
            <div className="boss-title">{boss.title}</div>
          </div>
          <div className="speech" aria-live="polite">
            <span aria-hidden="true">{speech.text}</span>
            <span className="sr-only">{spoken}</span>
          </div>
        </div>
      </section>

      <div className="rule">
        <b>HOUSE RULE:</b> {boss.rule}
      </div>

      <section className="sheet" aria-label="Your excuse">
        <span className="lead">Sorry I&rsquo;m late: </span>
        {SLOTS.map((s, i) => {
          const card = draft[s.id] ? CARD_BY_ID[draft[s.id] as string] : undefined;
          const cls = ['seg', card ? 'filled' : 'empty', active === s.id ? 'active' : '']
            .filter(Boolean)
            .join(' ');
          return (
            <span key={s.id}>
              {s.lead ? <span className="lead">{s.lead} </span> : null}
              <span
                key={card ? card.id : 'empty'}
                role="button"
                tabIndex={0}
                className={cls}
                onClick={() => setActive(s.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActive(s.id);
                  }
                }}
                aria-label={`${s.label}: ${card ? card.text : 'empty'}`}
              >
                {card ? card.text : `[ ${s.label.toLowerCase()} ]`}
              </span>
              {i < SLOTS.length - 1 ? ', ' : '.'}
            </span>
          );
        })}
      </section>

      <div className="tray-label">
        <span className={count >= 2 && bel < boss.need ? 'warn' : undefined}>
          {count === 0
            ? 'Tap a card to start your excuse'
            : count >= 2 && bel < boss.need
              ? 'Too wild: get the bar past BOSS'
              : complete
                ? 'Happy? Tap any blank to swap'
                : `Pick one — ${SLOTS.find((s) => s.id === active)?.label}`}
        </span>
        <span>{count}/4</span>
      </div>
      <div className="tray" role="group" aria-label="Excuse cards">
        {init.daily.hand[active].map((id) => {
          const card = CARD_BY_ID[id];
          if (!card) return null;
          return (
            <button
              key={id}
              type="button"
              data-slot={active}
              className={`slip${draft[active] === id ? ' picked' : ''}`}
              aria-pressed={draft[active] === id}
              onClick={() => pick(active, id)}
            >
              {card.text}
            </button>
          );
        })}
      </div>

      <div className="meter" aria-live="polite">
        <span>Poker face</span>
        <div
          className="meter-bar"
          role="img"
          aria-label={`Believability ${bel.toFixed(1)} of 10, boss needs ${boss.need}`}
        >
          <div
            className={`meter-fill${bel < boss.need ? ' low' : ''}`}
            style={{ width: `${(bel / 10) * 100}%` }}
          />
          <div className="meter-tick" style={{ left: `${(boss.need / 10) * 100}%` }} />
        </div>
      </div>

      <button
        type="button"
        className="btn"
        disabled={!complete || busy}
        onClick={() => complete && onSubmit(draft as Picks)}
      >
        {busy ? 'Filing…' : complete ? (practice ? 'Practice pitch' : 'Say it to their face') : 'Fill all four'}
      </button>
    </>
  );
};

const Line = ({ label, value, total }: { label: string; value: string; total?: boolean }) => (
  <div className={`line${total ? ' total' : ''}`}>
    <span>{label}</span>
    <i />
    <span>{value}</span>
  </div>
);

const Done = ({
  init,
  play,
  streak,
  top,
  players,
  practice,
  onPractice,
}: {
  init: InitResponse;
  play: PlayResult;
  streak: number;
  top: TopExcuse[];
  players: number;
  practice: boolean;
  onPractice: () => void;
}) => {
  const boss = bossById(init.daily.bossId);
  const s = play.score;
  const mood = verdictMood(s.verdict);
  const reply = useTypewriter(boss.lines[s.verdict]);
  const shown = top.filter((t) => t.points > 0);
  const rank = rankOf(s.points, init.best, s.survived);
  const boardTop = shown[0];

  useEffect(() => {
    const t = window.setTimeout(() => {
      sfx.stamp();
      window.setTimeout(() => (s.survived ? sfx.cheer() : sfx.sad()), 160);
    }, 170);
    return () => window.clearTimeout(t);
  }, [s.survived]);

  const copy = async () => {
    const text = `${s.sentence}\n\n— Late Again: ${s.points}/${init.best} pts, "${rank}", ${boss.name} said "${verdictStamp(s.verdict)}"`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Excuse copied. Paste it in the comments.');
    } catch {
      showToast('Could not copy. Select the text instead.');
    }
  };

  return (
    <div className="result">
      <div className="boss">
        <div className="face">
          <Face look={boss.look} mood={mood} talking={reply.typing} />
        </div>
        <div className="boss-text">
          <div className="stamp-wrap">
            <div className={`stamp${s.survived ? ' good' : ''}`}>{verdictStamp(s.verdict)}</div>
          </div>
          <div className="speech" aria-live="polite">
            <span aria-hidden="true">{reply.text}</span>
            <span className="sr-only">{boss.lines[s.verdict]}</span>
          </div>
        </div>
      </div>

      {s.survived && !practice ? (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `${(i % 6) * 0.08 + 0.35}s`,
                background: ['#c4361f', '#2f6b3c', '#fbe27a', '#2f5d8a'][i % 4],
                transform: `rotate(${(i * 53) % 90}deg)`,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="pitch">{s.sentence}</div>

      <div className="receipt">
        <h3>{practice ? 'PRACTICE RECEIPT' : 'PERFORMANCE RECEIPT'}</h3>
        <Line label="Absurdity" value={`${s.absurdity} x10`} />
        {s.bonus > 0 && <Line label={`${boss.name.split(' ')[0]}'s soft spot`} value={`+${s.bonus * 10}`} />}
        <Line label="Poker face / needed" value={`${s.believability} / ${boss.need}`} />
        {!s.survived && <Line label="Fired" value="x0" />}
        <Line total label="Points" value={`${s.points} of ${init.best}`} />
        <div className="rank">{rank}</div>
      </div>

      {!practice && (
        <div className="champ">
          <b>
            {players} {players === 1 ? 'pitch' : 'pitches'} today.
          </b>{' '}
          {boardTop
            ? `Top: ${boardTop.name === init.username ? 'you' : `u/${boardTop.name}`} with ${boardTop.points}.`
            : 'No survivors yet.'}{' '}
          Streak {streak}. New boss in {timeToMidnightUtc()}.
          {init.yesterday ? (
            <>
              {' '}
              Yesterday&rsquo;s champion, u/{init.yesterday.name}: &ldquo;{init.yesterday.sentence}&rdquo;
            </>
          ) : null}
        </div>
      )}
      {practice && <div className="champ">Not counted. Your real pitch is already filed. New boss in {timeToMidnightUtc()}.</div>}

      <div className="actions">
        <button type="button" className="btn ghost" onClick={copy}>
          Copy excuse
        </button>
        <button type="button" className="btn ghost" onClick={onPractice}>
          Practice pitch
        </button>
      </div>
      <button type="button" className="btn" onClick={() => navigateTo(commentsUrl(init.postId))}>
        Defend it in the comments
      </button>
    </div>
  );
};

const App = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [practice, setPractice] = useState<'idle' | 'playing' | PlayResult>('idle');

  useEffect(() => {
    fetch('/api/init')
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<InitResponse>;
      })
      .then(setInit)
      .catch(() => setError('The memo room is closed. Try again in a moment.'));
  }, []);

  const submit = async (picks: Picks) => {
    if (practice === 'playing' && init) {
      setPractice({
        picks,
        score: scoreExcuse(bossById(init.daily.bossId), picks, init.best),
      });
      return;
    }
    setBusy(true);
    try {
      const r = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: init?.daily.date, picks }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setResult((await r.json()) as SubmitResponse);
    } catch {
      showToast('That did not go through. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const view = useMemo(() => {
    if (!init) return null;
    if (practice === 'playing') {
      return <Playing key="practice" init={init} onSubmit={submit} busy={busy} practice />;
    }
    const final = result ? result.result : init.played;
    const shownPlay = typeof practice === 'object' ? practice : final;
    if (shownPlay) {
      return (
        <Done
          key={typeof practice === 'object' ? 'p' : 'r'}
          init={init}
          play={shownPlay}
          streak={result ? result.streak : init.streak}
          top={result ? result.top : init.top}
          players={result ? result.players : init.players}
          practice={typeof practice === 'object'}
          onPractice={() => setPractice('playing')}
        />
      );
    }
    return <Playing init={init} onSubmit={submit} busy={busy} practice={false} />;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [init, result, busy, practice]);

  const shake = result && !result.result.score.survived && practice === 'idle' ? ' shake' : '';
  return (
    <div className="desk">
      <main className={`memo${shake}`}>
        {init ? <Header date={init.daily.date} streak={result ? result.streak : init.streak} /> : null}
        {error ? <div className="printing">{error}</div> : null}
        {!init && !error ? <div className="printing">PRINTING MEMO&hellip;</div> : null}
        {view}
      </main>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
