import type { SlotId, Tag } from './cards';

export type Look = {
  skin: string;
  hair: 'bald' | 'parted' | 'bun' | 'curly' | 'cap' | 'ears';
  hairColor: string;
  glasses: boolean;
  tie: string;
};

export type Boss = {
  id: string;
  name: string;
  title: string;
  // Minimum believability (0-10) to survive the meeting.
  need: number;
  // The rule of the day, shown in plain words on the memo.
  rule: string;
  // Slots that count double toward believability.
  weight?: Partial<Record<SlotId, number>>;
  // Cards with this tag shift believability and/or score.
  like?: { tag: Tag; bel: number; abs: number };
  hate?: { tag: Tag; bel: number; abs: number };
  look: Look;
  lines: {
    greet: string;
    great: string;
    ok: string;
    meh: string;
    fired: string;
  };
};

export const BOSSES: Boss[] = [
  {
    id: 'marge',
    name: 'Marge Delacroix',
    title: 'Director of Compliance',
    need: 5.8,
    rule: 'Wants paperwork. Anything with a stamp, a receipt or a witness helps. Proof counts double.',
    weight: { proof: 2 },
    like: { tag: 'official', bel: 0.4, abs: 0 },
    look: { skin: '#e8b99a', hair: 'bun', hairColor: '#6b6b6b', glasses: true, tie: '#7a1f1f' },
    lines: {
      greet: 'You are fourteen minutes late. I assume there is paperwork.',
      great: 'I’m not sure I believe it, but the documentation is immaculate. Approved.',
      ok: 'Noted. Filed. Don’t make me open a folder on you.',
      meh: 'It’s thin. I’ll let it go this once. Once.',
      fired: 'No. Absolutely not. HR will be in touch with a form.',
    },
  },
  {
    id: 'dale',
    name: 'Dale Brickman',
    title: 'VP of Vibes',
    need: 4.6,
    rule: 'Believes anything said with confidence. Bigger lies are fine. The ask counts double.',
    weight: { ask: 2 },
    look: { skin: '#d9a07c', hair: 'parted', hairColor: '#2a1d14', glasses: false, tie: '#1d4f7a' },
    lines: {
      greet: 'Hey champ. Walk me through it. Big energy only.',
      great: 'Wow. I felt that in my chest. Take the afternoon. Take the week.',
      ok: 'Love the commitment. Let’s circle back, but like, positively.',
      meh: 'It’s a bit calm for me, but I respect the hustle.',
      fired: 'I wanted to believe you. I really did. Out.',
    },
  },
  {
    id: 'gus',
    name: 'Gus Pemberton',
    title: 'Head of Facilities, Cat Owner',
    need: 5.4,
    rule: 'Soft spot for animals. Every animal in your story buys you trust and a little extra credit.',
    like: { tag: 'animal', bel: 0.8, abs: 2 },
    look: { skin: '#f0c7a8', hair: 'ears', hairColor: '#3a3a3a', glasses: true, tie: '#3f6b3f' },
    lines: {
      greet: 'Mm. Sit. Whiskers is on my lap. Speak softly.',
      great: 'Oh, that poor goose. You did the right thing. Whiskers approves.',
      ok: 'Fair enough. There’s tea in the kitchen if you need it.',
      meh: 'Hm. A bit short on animals, honestly.',
      fired: 'You didn’t mention a single creature. We’re done here.',
    },
  },
  {
    id: 'ned',
    name: 'Ned Okafor',
    title: 'Senior Accountant',
    need: 5.6,
    rule: 'Hates excuses that sound like excuses. Excuses with tech in them feel fake to him.',
    hate: { tag: 'tech', bel: -0.6, abs: 0 },
    look: { skin: '#a8714f', hair: 'bald', hairColor: '#000000', glasses: true, tie: '#5b3a8a' },
    lines: {
      greet: 'Time is a finite resource. You have spent some of mine.',
      great: 'Plausible, tight, and brief. I wish more people spoke like this.',
      ok: 'Acceptable. I’ll log the variance.',
      meh: 'The numbers don’t add up, but they don’t scream either.',
      fired: 'The numbers do not add up. You may go.',
    },
  },
  {
    id: 'fenwick',
    name: 'Fenwick Tull',
    title: 'Chief Snacks Officer',
    need: 5.0,
    rule: 'Can be bought with food. Anything edible in the story earns forgiveness.',
    like: { tag: 'food', bel: 0.9, abs: 2 },
    look: { skin: '#e3b08a', hair: 'curly', hairColor: '#8a4b1a', glasses: false, tie: '#b8731c' },
    lines: {
      greet: 'Oh, hi. Is that a bag? Is there something in the bag?',
      great: 'Lemons?! Okay, you’re the most interesting person here. Go.',
      ok: 'Reasonable. Bring snacks next time and we’re square.',
      meh: 'Nobody brought me anything and I’m not thrilled.',
      fired: 'No food. No sympathy. That’s the policy.',
    },
  },
  {
    id: 'beatrix',
    name: 'Beatrix Vane',
    title: 'Regional Operations Manager',
    need: 5.5,
    rule: 'Distrusts the weather as an excuse. Weather in the story costs you. Twists count double.',
    weight: { twist: 2 },
    hate: { tag: 'weather', bel: -0.7, abs: 0 },
    look: { skin: '#f2cbb0', hair: 'parted', hairColor: '#b0332d', glasses: false, tie: '#222222' },
    lines: {
      greet: 'It rained. I’m aware. We all have windows.',
      great: 'Actually, that’s a good one. I’m taking notes for my own use.',
      ok: 'Fine. But I’ll be watching the sky.',
      meh: 'Mm. I’ve heard worse. I’ve also heard better.',
      fired: 'Absolutely not. It was a lovely morning.',
    },
  },
  {
    id: 'oswald',
    name: 'Oswald Pike',
    title: 'Founder, Still Here',
    need: 3.8,
    rule: 'Hasn’t paid attention since 1998. Super easy to pass. Hard to impress: only chaos scores.',
    like: { tag: 'official', bel: 0, abs: 2 },
    look: { skin: '#e6b99c', hair: 'cap', hairColor: '#6a6a6a', glasses: true, tie: '#7a6a1f' },
    lines: {
      greet: 'Eh? Who’s late? Are you the new one?',
      great: 'Back in my day we didn’t have excuses that good. Get on.',
      ok: 'Mhm. Yes. Sure. Good.',
      meh: 'I wasn’t listening, but it sounded fine.',
      fired: 'I’m sorry, who are you? Security!',
    },
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    title: 'Mom of Three, Team Lead',
    need: 5.3,
    rule: 'Has heard every excuse. Family in the story lowers her guard. Absurd asks backfire.',
    like: { tag: 'family', bel: 1.0, abs: 1 },
    hate: { tag: 'official', bel: -0.3, abs: 0 },
    look: { skin: '#b97d5a', hair: 'bun', hairColor: '#1a0f0a', glasses: false, tie: '#2d7a6a' },
    lines: {
      greet: 'Sit down. I have heard everything. Go ahead and try.',
      great: 'Okay, that was unexpectedly creative. I’m a little proud of you.',
      ok: 'Fine. But eat something. You look tired.',
      meh: 'I’ve heard better from a seven-year-old, but go on.',
      fired: 'Don’t lie to me. Go home and think about it.',
    },
  },
];
