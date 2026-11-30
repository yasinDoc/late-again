// Hand-written excuse cards. Each card is a clause that slots into one
// position of the sentence:
//   "Sorry I'm late. <what> — and then <twist>, <proof>, <ask>"
//
// b = believability (0-10), a = absurdity (0-10). Both are hidden from the
// player; the poker-face meter only shows the running believability.
// tags let individual bosses care about particular things.

export type SlotId = 'what' | 'twist' | 'proof' | 'ask';

export type Tag = 'animal' | 'official' | 'food' | 'family' | 'tech' | 'weather';

export type Card = {
  id: string;
  slot: SlotId;
  text: string;
  b: number;
  a: number;
  tags?: Tag[];
};

export const SLOTS: { id: SlotId; label: string; lead: string }[] = [
  { id: 'what', label: 'WHAT HAPPENED', lead: '' },
  { id: 'twist', label: 'THEN', lead: 'and then' },
  { id: 'proof', label: 'PROOF', lead: 'and' },
  { id: 'ask', label: 'SO', lead: 'so' },
];

export const CARDS: Card[] = [
  // ---- WHAT HAPPENED ----
  { id: 'w01', slot: 'what', text: 'the elevator stopped between floors for forty minutes', b: 9, a: 1 },
  { id: 'w02', slot: 'what', text: 'my alarm went off, but for a different person', b: 6, a: 5, tags: ['tech'] },
  { id: 'w03', slot: 'what', text: 'I got stuck behind a wedding parade', b: 8, a: 3 },
  { id: 'w04', slot: 'what', text: 'my bus was, by some count, mostly geese', b: 4, a: 7, tags: ['animal'] },
  { id: 'w05', slot: 'what', text: 'I sat on a park bench and the bench sat back', b: 2, a: 9 },
  { id: 'w06', slot: 'what', text: 'my shadow called in sick so I waited for it', b: 1, a: 9 },
  { id: 'w07', slot: 'what', text: 'I was summoned for jury duty by mistake, then un-summoned', b: 5, a: 5, tags: ['official'] },
  { id: 'w08', slot: 'what', text: 'my cat locked me out, very politely', b: 5, a: 6, tags: ['animal'] },
  { id: 'w09', slot: 'what', text: 'traffic. just traffic', b: 10, a: 0 },
  { id: 'w10', slot: 'what', text: 'a street magician wouldn’t finish his trick and I had to see it through', b: 6, a: 5 },
  { id: 'w11', slot: 'what', text: 'my neighbor’s inflatable dinosaur fell over my driveway', b: 6, a: 6 },
  { id: 'w12', slot: 'what', text: 'my phone updated and forgot what time is', b: 7, a: 4, tags: ['tech'] },
  { id: 'w13', slot: 'what', text: 'the sun came up late and I didn’t want to be first', b: 2, a: 8, tags: ['weather'] },
  { id: 'w14', slot: 'what', text: 'a turtle was crossing the road and I felt I owed it the whole road', b: 7, a: 4, tags: ['animal'] },
  { id: 'w15', slot: 'what', text: 'I was mistaken for a lighthouse and kept in place', b: 1, a: 10 },
  { id: 'w16', slot: 'what', text: 'my GPS took me to a lake and I felt obligated to look at it', b: 4, a: 7 },
  { id: 'w17', slot: 'what', text: 'a stranger was finishing a sandwich in my driveway and I didn’t want to rush him', b: 3, a: 8, tags: ['food'] },
  { id: 'w18', slot: 'what', text: 'my building’s door only opened for a password I never set', b: 5, a: 5, tags: ['tech'] },
  { id: 'w19', slot: 'what', text: 'I returned a stranger’s shopping cart and it became a whole saga', b: 6, a: 4 },
  { id: 'w20', slot: 'what', text: 'my train arrived early, which threw everyone into chaos', b: 7, a: 4 },

  // ---- THEN ----
  { id: 't01', slot: 'twist', text: 'a man in a hat asked me to hold his other hat', b: 5, a: 6 },
  { id: 't02', slot: 'twist', text: 'my car made a noise I would describe as emotional', b: 8, a: 3 },
  { id: 't03', slot: 'twist', text: 'it began raining sideways, which I believe is illegal', b: 6, a: 5, tags: ['weather', 'official'] },
  { id: 't04', slot: 'twist', text: 'a goose followed me out of the parking lot', b: 4, a: 7, tags: ['animal'] },
  { id: 't05', slot: 'twist', text: 'my coffee became sentient and I had to talk it down', b: 2, a: 9, tags: ['food'] },
  { id: 't06', slot: 'twist', text: 'three pigeons asked me for directions and I over-explained', b: 5, a: 6, tags: ['animal'] },
  { id: 't07', slot: 'twist', text: 'I took a shortcut that took the long way', b: 8, a: 2 },
  { id: 't08', slot: 'twist', text: 'I saw a rainbow and felt I owed it a few minutes', b: 6, a: 5, tags: ['weather'] },
  { id: 't09', slot: 'twist', text: 'the GPS said “recalculating” for twenty minutes straight', b: 9, a: 1, tags: ['tech'] },
  { id: 't10', slot: 'twist', text: 'my own reflection told me to go home', b: 2, a: 8 },
  { id: 't11', slot: 'twist', text: 'a stranger handed me a baby goat and walked away', b: 2, a: 9, tags: ['animal'] },
  { id: 't12', slot: 'twist', text: 'the road was closed for the funeral of another road', b: 3, a: 8, tags: ['official'] },
  { id: 't13', slot: 'twist', text: 'a delivery guy needed me to sign for four hundred lemons', b: 4, a: 7, tags: ['food'] },
  { id: 't14', slot: 'twist', text: 'a parade started, I’m not in it, but I couldn’t leave', b: 4, a: 6 },
  { id: 't15', slot: 'twist', text: 'I forgot my own name for a minute and had to ask around', b: 3, a: 7 },
  { id: 't16', slot: 'twist', text: 'a seagull stole my badge and I gave chase, on foot', b: 3, a: 8, tags: ['animal'] },
  { id: 't17', slot: 'twist', text: 'I got into the wrong carpool and it was a good carpool', b: 4, a: 6 },
  { id: 't18', slot: 'twist', text: 'the drawbridge went up and stayed up, out of what I believe was spite', b: 5, a: 6, tags: ['official'] },
  { id: 't19', slot: 'twist', text: 'my umbrella and I had a disagreement about the wind', b: 6, a: 5, tags: ['weather'] },
  { id: 't20', slot: 'twist', text: 'someone asked me to take a survey and I’m not a strong person', b: 7, a: 3 },

  // ---- PROOF ----
  { id: 'p01', slot: 'proof', text: 'I have the receipt', b: 8, a: 1, tags: ['official'] },
  { id: 'p02', slot: 'proof', text: 'the traffic camera will back me up', b: 9, a: 1, tags: ['official', 'tech'] },
  { id: 'p03', slot: 'proof', text: 'my mother was on the phone the whole time and can confirm', b: 7, a: 3, tags: ['family'] },
  { id: 'p04', slot: 'proof', text: 'a witness named Gary saw everything', b: 7, a: 3 },
  { id: 'p05', slot: 'proof', text: 'I wrote it all down on my hand, look', b: 6, a: 3 },
  { id: 'p06', slot: 'proof', text: 'the goose has agreed to testify', b: 1, a: 9, tags: ['animal', 'official'] },
  { id: 'p07', slot: 'proof', text: 'there’s a blurry photo that proves nothing but looks serious', b: 5, a: 5, tags: ['tech'] },
  { id: 'p08', slot: 'proof', text: 'my horoscope warned me, screenshot attached', b: 4, a: 6, tags: ['tech'] },
  { id: 'p09', slot: 'proof', text: 'the barista will vouch for me, he was crying', b: 4, a: 6, tags: ['food'] },
  { id: 'p10', slot: 'proof', text: 'I have a notarized letter from my houseplant', b: 1, a: 10, tags: ['official'] },
  { id: 'p11', slot: 'proof', text: 'the whole thing was livestreamed to four viewers', b: 5, a: 5, tags: ['tech'] },
  { id: 'p12', slot: 'proof', text: 'the security guard nodded at me, which I believe is legally binding', b: 3, a: 7, tags: ['official'] },
  { id: 'p13', slot: 'proof', text: 'I have it in writing, in crayon', b: 3, a: 7, tags: ['official'] },
  { id: 'p14', slot: 'proof', text: 'a lawyer I met in the elevator has taken my case', b: 3, a: 7, tags: ['official'] },
  { id: 'p15', slot: 'proof', text: 'the weather app owes me an apology', b: 6, a: 4, tags: ['weather', 'tech'] },
  { id: 'p16', slot: 'proof', text: 'a very calm man in the lobby can confirm', b: 6, a: 4 },
  { id: 'p17', slot: 'proof', text: 'I have the parking ticket, and it’s also late', b: 8, a: 2, tags: ['official'] },
  { id: 'p18', slot: 'proof', text: 'my group chat has a minute-by-minute record, with emojis', b: 6, a: 4, tags: ['tech'] },
  { id: 'p19', slot: 'proof', text: 'the pigeon was there and he’s not a liar', b: 2, a: 8, tags: ['animal'] },
  { id: 'p20', slot: 'proof', text: 'I have a sworn affidavit from a very honest toddler', b: 3, a: 8, tags: ['family', 'official'] },

  // ---- SO ----
  { id: 'a01', slot: 'ask', text: 'I’ll make up the time, starting now', b: 9, a: 0 },
  { id: 'a02', slot: 'ask', text: 'I’ll stay late, and also early, tomorrow', b: 8, a: 2 },
  { id: 'a03', slot: 'ask', text: 'please take this as my formal apology', b: 8, a: 1, tags: ['official'] },
  { id: 'a04', slot: 'ask', text: 'I’d like to request one day of mourning', b: 3, a: 7 },
  { id: 'a05', slot: 'ask', text: 'I’m asking for a raise, out of respect for the effort', b: 2, a: 8, tags: ['official'] },
  { id: 'a06', slot: 'ask', text: 'I’m bringing donuts, no questions', b: 6, a: 4, tags: ['food'] },
  { id: 'a07', slot: 'ask', text: 'I need the afternoon off to recover', b: 5, a: 5 },
  { id: 'a08', slot: 'ask', text: 'I’ve renamed the Friday meeting in my honor', b: 1, a: 10, tags: ['official'] },
  { id: 'a09', slot: 'ask', text: 'I think we’re even, in my book', b: 4, a: 6 },
  { id: 'a10', slot: 'ask', text: 'let this be a lesson to all of us', b: 5, a: 5 },
  { id: 'a11', slot: 'ask', text: 'nobody say anything and I’ll quietly sit down', b: 7, a: 3 },
  { id: 'a12', slot: 'ask', text: 'I’d like the record to show that I tried', b: 8, a: 2, tags: ['official'] },
  { id: 'a13', slot: 'ask', text: 'I’ll be taking the corner office as compensation', b: 1, a: 10, tags: ['official'] },
  { id: 'a14', slot: 'ask', text: 'I regret nothing, but I’m sorry for you', b: 4, a: 6 },
  { id: 'a15', slot: 'ask', text: 'could we call it a draw', b: 6, a: 4 },
  { id: 'a16', slot: 'ask', text: 'I’d like to be called Sir Late going forward', b: 2, a: 9 },
  { id: 'a17', slot: 'ask', text: 'I’m listing it on my performance review as a win', b: 3, a: 7, tags: ['official'] },
  { id: 'a18', slot: 'ask', text: 'can we pretend this was a meeting', b: 5, a: 5 },
  { id: 'a19', slot: 'ask', text: 'I’ll bring everyone a small plant', b: 5, a: 5 },
  { id: 'a20', slot: 'ask', text: 'I’ll leave early to make up for it, which I believe cancels out', b: 4, a: 6 },
];

export const CARD_BY_ID: Record<string, Card> = Object.fromEntries(
  CARDS.map((c) => [c.id, c])
);
