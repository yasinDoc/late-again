import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../shared/api';
import { bossById, dailyFor, todayKey } from '../shared/game';
import { Face } from './Face';

const Splash = () => {
  const daily = dailyFor(todayKey());
  const boss = bossById(daily.bossId);
  const [info, setInfo] = useState<InitResponse | null>(null);

  useEffect(() => {
    fetch('/api/init')
      .then((r) => (r.ok ? (r.json() as Promise<InitResponse>) : null))
      .then(setInfo)
      .catch(() => setInfo(null));
  }, []);

  const done = info?.played != null;

  return (
    <div className="splash">
      <header className="mh">
        <div>
          <div className="mh-title">INTEROFFICE MEMO</div>
          <div className="mh-sub">To: you &middot; Re: why you were late</div>
        </div>
        {info && info.streak > 0 ? <div className="chip">Day {info.streak}</div> : null}
      </header>
      <section className="boss">
        <div className="face">
          <Face look={boss.look} mood="suspicious" />
        </div>
        <div className="boss-text">
          <div>
            <div className="boss-name">{boss.name}</div>
            <div className="boss-title">{boss.title}</div>
          </div>
          <div className="speech">{boss.lines.greet}</div>
        </div>
      </section>
      {info?.yesterday ? (
        <div className="champ">
          <b>Yesterday&rsquo;s best, u/{info.yesterday.name}:</b> &ldquo;{info.yesterday.sentence}&rdquo;
        </div>
      ) : null}
      <button
        type="button"
        className="btn"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {done ? 'See your result' : 'Make your excuse'}
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
