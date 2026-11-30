import type { Look } from '../shared/bosses';

export type Mood = 'neutral' | 'suspicious' | 'amused' | 'furious';

const INK = '#1d1a16';

const Hair = ({ look }: { look: Look }) => {
  const c = look.hairColor;
  switch (look.hair) {
    case 'bald':
      return (
        <>
          <path d="M22 40 Q24 36 28 34" stroke={INK} strokeWidth="3" fill="none" />
          <path d="M78 40 Q76 36 72 34" stroke={INK} strokeWidth="3" fill="none" />
        </>
      );
    case 'parted':
      return (
        <path
          d="M22 44 Q20 18 50 16 Q80 18 78 44 Q70 30 52 30 Q36 30 22 44Z"
          fill={c}
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    case 'bun':
      return (
        <>
          <circle cx="50" cy="12" r="10" fill={c} stroke={INK} strokeWidth="3" />
          <path
            d="M22 46 Q18 20 50 20 Q82 20 78 46 Q66 30 50 30 Q34 30 22 46Z"
            fill={c}
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </>
      );
    case 'curly':
      return (
        <g fill={c} stroke={INK} strokeWidth="3">
          <circle cx="28" cy="30" r="10" />
          <circle cx="42" cy="22" r="11" />
          <circle cx="58" cy="22" r="11" />
          <circle cx="72" cy="30" r="10" />
        </g>
      );
    case 'cap':
      return (
        <>
          <path d="M20 38 Q22 14 50 14 Q78 14 80 38Z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M20 38 L6 40 L22 44Z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      );
    case 'ears':
      return (
        <>
          <path d="M26 34 L24 12 L42 24Z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M74 34 L76 12 L58 24Z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M22 44 Q22 24 50 24 Q78 24 78 44 Q66 32 50 32 Q34 32 22 44Z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </>
      );
  }
};

const Brows = ({ mood }: { mood: Mood }) => {
  const s = { stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'furious')
    return (
      <>
        <path d="M31 40 L45 46" {...s} />
        <path d="M69 40 L55 46" {...s} />
      </>
    );
  if (mood === 'suspicious')
    return (
      <>
        <path d="M31 44 L45 42" {...s} />
        <path d="M55 38 L69 42" {...s} />
      </>
    );
  if (mood === 'amused')
    return (
      <>
        <path d="M31 41 Q38 36 45 41" {...s} />
        <path d="M55 41 Q62 36 69 41" {...s} />
      </>
    );
  return (
    <>
      <path d="M31 42 L45 42" {...s} />
      <path d="M55 42 L69 42" {...s} />
    </>
  );
};

const Mouth = ({ mood }: { mood: Mood }) => {
  const s = { stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'furious')
    return <path d="M38 72 Q50 62 62 72" {...s} />;
  if (mood === 'suspicious')
    return <path d="M40 70 L54 68 L60 71" {...s} />;
  if (mood === 'amused')
    return (
      <path d="M36 64 Q50 80 64 64Z" fill="#fffaf0" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    );
  return <path d="M40 70 L60 70" {...s} />;
};

export const Face = ({
  look,
  mood,
  talking = false,
}: {
  look: Look;
  mood: Mood;
  talking?: boolean;
}) => (
  <svg viewBox="0 0 100 100" role="img" aria-label={`Boss looks ${mood}`}>
    {/* shoulders + tie */}
    <path d="M6 100 Q10 84 34 82 L66 82 Q90 84 94 100Z" fill="#5d5648" stroke={INK} strokeWidth="3" />
    <path d="M44 82 L50 90 L56 82Z" fill="#fffaf0" stroke={INK} strokeWidth="2.5" />
    <path d="M47 88 L53 88 L56 100 L44 100Z" fill={look.tie} stroke={INK} strokeWidth="2.5" />
    {/* neck + head */}
    <rect x="42" y="72" width="16" height="12" fill={look.skin} stroke={INK} strokeWidth="3" />
    <ellipse cx="50" cy="48" rx="28" ry="32" fill={look.skin} stroke={INK} strokeWidth="3" />
    <Hair look={look} />
    {/* eyes */}
    <g className="blink">
      <circle cx="38" cy="52" r="3.4" fill={INK} />
      <circle cx="62" cy="52" r="3.4" fill={INK} />
    </g>
    <Brows mood={mood} />
    {look.glasses && (
      <g fill="none" stroke={INK} strokeWidth="2.8">
        <rect x="29" y="45" width="19" height="14" rx="4" />
        <rect x="52" y="45" width="19" height="14" rx="4" />
        <path d="M48 52 L52 52" />
      </g>
    )}
    <g className={talking ? 'talk' : undefined}>
      <Mouth mood={mood} />
    </g>
  </svg>
);
