// Game rules as published on pcso.gov.ph game pages (read 2026-12-18). Prices are per standard play.
// cat2/cat3 are prize pools shared equally among that category's winners; cat4 is a fixed prize.
// PCSO raised every 6-number minimum jackpot (and the ticket price, ₱20 → ₱25) on this date.
export const NEW_MINIMUMS_FROM = '2026-02-01';

export const FACTS = {
  658: { price: 25, minJp: 75000000, odds: 40475358, cat2: 1500000, cat3: 1400000, cat4: 100 },
  655: { price: 25, minJp: 45000000, odds: 28989675, cat2: 1400000, cat3: 1300000, cat4: 60 },
  649: { price: 25, minJp: 25000000, odds: 13983816, cat2: 1300000, cat3: 1200000, cat4: 50 },
  645: { price: 25, minJp: 15000000, odds: 8145060, cat2: 1200000, cat3: 1100000, cat4: 30 },
  642: { price: 25, minJp: 10000000, odds: 5245786, cat2: 1100000, cat3: 1000000, cat4: 20 },
  // 6D / 4D: prizes per ₱10 play, matched in exact order. 1st prize is pari-mutuel with a guaranteed minimum.
  '6d': { price: 10, first: 150000, tiers: [['First 5 or last 5 digits', 40000], ['First 4 or last 4 digits', 4000], ['First 3 or last 3 digits', 400], ['First 2 or last 2 digits', 40]] },
  '4d': { price: 10, first: 10000, tiers: [['Last 3 digits', 800], ['Last 2 digits', 100]] },
};
// System play: numbers marked → number of 6-number combinations (same for every 6/xx game).
export const SYSTEM_PLAYS = [['System 7', 7], ['System 8', 28], ['System 9', 84], ['System 10', 210], ['System 11', 462], ['System 12', 924]];
