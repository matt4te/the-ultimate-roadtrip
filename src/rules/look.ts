// What a hero looks like, as parts to mix and match. Data only: src/art.ts draws them.
// Saves hold each choice's place in its list, so never reorder a list: only add to the end.
export type Part = 'hair' | 'hairColor' | 'hat' | 'hatColor' | 'glasses' | 'skin' | 'shirt' | 'pack';
export type Look = Record<Part, number>;

export const HAIR = ['Short', 'Buzz cut', 'Curly', 'Spiky', 'Mohawk', 'Bangs', 'Long', 'Bob', 'Ponytail', 'Puffs', 'Bun', 'Braids'] as const;
export const HATS = ['No hat', 'Cap', 'Beanie'] as const;
export const GLASSES = ['No glasses', 'Glasses', 'Sunglasses'] as const;
type Color = readonly [name: string, color: string];
export const HAIR_COLORS: Color[] = [
  ['Black', '#2f2230'], ['Dark brown', '#54302a'], ['Brown', '#7a3f2a'], ['Red', '#b5532e'], ['Blond', '#e0a94f'], ['Silver', '#c3b8bb'],
  ['Pink', '#e07a8f'], ['Cherry', '#b8324a'], ['Orange', '#ee8434'], ['Green', '#5f9a5c'], ['Teal', '#3f8a86'], ['Purple', '#7d5a86'],
];
export const SKINS: Color[] = [
  ['Fair', '#f6cda6'], ['Light', '#f0b98a'], ['Tan', '#d99a6a'], ['Olive', '#c08a58'], ['Brown', '#9a623f'], ['Deep brown', '#8a5636'], ['Dark', '#7a4a31'], ['Darkest', '#683e2a'],
];
export const CLOTH: Color[] = [
  ['Red', '#d9573f'], ['Teal', '#3f8a86'], ['Mustard', '#e3a03c'], ['Blue', '#4f6f9c'], ['Purple', '#7d5a86'], ['Charcoal', '#4b3a4f'],
  ['Gold', '#efb765'], ['Green', '#5f8a5a'], ['Pink', '#dd8390'], ['Brown', '#8a5a3c'], ['Sky', '#86b8c4'], ['White', '#f4ead6'],
];

const MANY: Look = {
  hair: HAIR.length, hairColor: HAIR_COLORS.length, hat: HATS.length, hatColor: 6, glasses: GLASSES.length, skin: SKINS.length, shirt: CLOTH.length, pack: CLOTH.length,
};
/** How many choices each part has. Hats come in the first six cloth colors. */
export const CHOICES: Readonly<Look> = MANY;
export const PARTS = Object.keys(MANY) as Part[];

const look = (hair: (typeof HAIR)[number], hairColor: number, skin: number, shirt: number, pack: number, hat = 0, hatColor = 0): Look =>
  ({ hair: HAIR.indexOf(hair), hairColor, hat, hatColor, glasses: 0, skin, shirt, pack });
/** The ready-made ones to start from. The first saves held only a place in this list, so its order can't change either. */
export const HEROES: { who: 'Girl' | 'Boy'; look: Look }[] = [
  { who: 'Girl', look: look('Ponytail', 2, 1, 0, 6) },
  { who: 'Boy', look: look('Short', 1, 1, 1, 6, 1, 5) },
  { who: 'Girl', look: look('Puffs', 0, 4, 2, 1) },
  { who: 'Boy', look: look('Curly', 0, 5, 0, 1) },
  { who: 'Girl', look: look('Long', 4, 0, 3, 0) },
  { who: 'Boy', look: look('Short', 0, 2, 4, 6) },
];

const oneOf = (n: unknown, many: number) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) < many ? (n as number) : 0);
/** Turns whatever was saved into a look that can be drawn. The first saves held a number: one of the ready-made ones. */
export function readLook(raw: unknown): Look {
  if (!raw || typeof raw !== 'object') return { ...HEROES[oneOf(raw, HEROES.length)].look };
  return Object.fromEntries(PARTS.map((p) => [p, oneOf((raw as Partial<Look>)[p], MANY[p])])) as Look;
}

/** Any look at all. Hats and glasses are rarer than going without. `random` gives 0 up to 1. */
export function shuffled(random: () => number): Look {
  const l = Object.fromEntries(PARTS.map((p) => [p, Math.floor(random() * MANY[p])])) as Look;
  if (random() < 0.4) l.hat = 0;
  if (random() < 0.4) l.glasses = 0;
  return l;
}
