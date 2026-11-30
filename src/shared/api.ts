import type { Daily, Picks, Score } from './game';

export type TopExcuse = {
  name: string;
  sentence: string;
  points: number;
};

export type PlayResult = {
  picks: Picks;
  score: Score;
};

export type InitResponse = {
  type: 'init';
  postId: string;
  username: string;
  daily: Daily;
  streak: number;
  best: number; // best possible points for today's hand
  played: PlayResult | null;
  top: TopExcuse[];
  players: number;
  yesterday: TopExcuse | null;
};

export type SubmitRequest = { date: string; picks: Picks };

export type SubmitResponse = {
  type: 'submit';
  result: PlayResult;
  streak: number;
  top: TopExcuse[];
  players: number;
};
