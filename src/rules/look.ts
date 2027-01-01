// What a hero looks like, as parts to mix and match. Data only: src/art.ts draws them.
// Saves hold each choice's place in its list, so never reorder a list: only add to the end.
export type Part = 'hair' | 'hairColor' | 'hat' | 'hatColor' | 'glasses' | 'skin' | 'shirt' | 'pack' | 'pattern' | 'pants' | 'pantsColor' | 'eyes' | 'mouth' | 'cheeks';
export type Look = Record<Part, number>;

export const HAIR = ['Short', 'Buzz cut', 'Curly', 'Spiky', 'Mohawk', 'Bangs', 'Long', 'Bob', 'Ponytail', 'Puffs', 'Bun', 'Braids', 'Afro', 'Waves', 'Pigtails', 'Half up', 'Long with bangs', 'Side braid', 'Space buns', 'High ponytail', 'Curly bob', 'Side sweep'] as const;
export const HATS = ['No hat', 'Cap', 'Beanie', 'Bucket hat', 'Sun hat', 'Cowboy hat', 'Cat beanie', 'Bandana', 'Headphones', 'Flower crown', 'Rain hat', 'Rose', 'Potato hat'] as const;
export const GLASSES = ['No glasses', 'Glasses', 'Sunglasses', 'Red frames', 'Cat-eyes', 'Heart shades', '3D glasses', 'Goggles', 'Star shades'] as const;
/** Trips from before faces had only dots for eyes and no mouth, and keep them. With a mouth come a nose and eyebrows. */
export const EYES = ['Dots', 'Lashes', 'Round', 'Sleepy', 'Happy', 'Winged'] as const;
export const MOUTHS = ['No mouth', 'Smile', 'Grin', 'Smirk', 'Lipstick', 'Tongue out', 'Gap teeth', 'Cat smile'] as const;
export const CHEEKS = ['Plain cheeks', 'Blush', 'Freckles', 'Blush and freckles', 'Beauty mark', 'Plaster', 'Heart sticker'] as const;
/** On the shirt. */
export const PATTERNS = ['Plain', 'Stripes', 'Dots', 'Checks', 'Heart', 'Star', 'Two-tone', 'Tie-dye', 'Sailor collar', 'Mountains'] as const;
export const PANTS = ['Jeans', 'Shorts', 'Skirt', 'Overalls', 'Flares', 'Striped leggings'] as const;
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
/** The first is what everyone wore before there was a choice. */
export const PANTS_COLORS: Color[] = [
  ['Denim', '#3b4a63'], ['Light denim', '#7f9dbb'], ['Black', '#2f2a38'], ['Khaki', '#c2a26a'], ['Rust', '#b5532e'], ['Forest', '#47694f'],
  ['Plum', '#6b4668'], ['Red', '#c94f3c'], ['Mustard', '#dba03f'], ['Teal', '#3f8a86'], ['Pink', '#dd8390'], ['Cream', '#eadcc0'],
];

const MANY: Look = {
  hair: HAIR.length, hairColor: HAIR_COLORS.length, hat: HATS.length, hatColor: CLOTH.length, glasses: GLASSES.length, skin: SKINS.length, shirt: CLOTH.length, pack: CLOTH.length,
  pattern: PATTERNS.length, pants: PANTS.length, pantsColor: PANTS_COLORS.length,
  eyes: EYES.length, mouth: MOUTHS.length, cheeks: CHEEKS.length,
};
/** How many choices each part has. */
export const CHOICES: Readonly<Look> = MANY;
export const PARTS = Object.keys(MANY) as Part[];
/** What each town after the first adds to the mirror in your tent. Once you've been there it's yours to wear, so the save needs nothing for it. */
export const PIECES: { town: number; part: Part; at: number; words: string }[] = [
  { town: 1, part: 'hat', at: HATS.indexOf('Rain hat'), words: 'a rain hat' },
  { town: 2, part: 'pattern', at: PATTERNS.indexOf('Sailor collar'), words: 'a sailor collar' },
  { town: 3, part: 'hat', at: HATS.indexOf('Rose'), words: 'a rose for your hair' },
  { town: 4, part: 'pattern', at: PATTERNS.indexOf('Mountains'), words: 'a shirt with mountains on it' },
  { town: 5, part: 'glasses', at: GLASSES.indexOf('Star shades'), words: 'star shades' },
  { town: 6, part: 'hat', at: HATS.indexOf('Potato hat'), words: 'a knitted potato, for your head' },
];
/** What the screen where you make her offers, by place in the list, once you've `reached` a town. The latest town's piece comes second, after going without. The hero is a girl with a face: what's left out is for old saves and strangers. */
export const offered = (part: Part, reached = 0): number[] => {
  const pieces = PIECES.filter((p) => p.part === part);
  const [first, ...rest] = Array.from({ length: MANY[part] }, (_, i) => i).filter((i) => !pieces.some((p) => p.at === i));
  const all = [first, ...pieces.filter((p) => p.town <= reached).map((p) => p.at).reverse(), ...rest];
  if (part === 'mouth') return all.slice(1);
  const not: readonly string[] = ['Short', 'Buzz cut', 'Curly', 'Spiky', 'Mohawk', 'Bangs'];
  return part === 'hair' ? all.filter((i) => !not.includes(HAIR[i])) : all;
};

const look = (hair: (typeof HAIR)[number], hairColor: number, skin: number, shirt: number, pack: number, hat = 0, hatColor = 0): Look =>
  ({ hair: HAIR.indexOf(hair), hairColor, hat, hatColor, glasses: 0, skin, shirt, pack, pattern: 0, pants: 0, pantsColor: 0, eyes: 0, mouth: 0, cheeks: 0 });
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

/** Colors that go together, one outfit a line: shirt, legs, pack, hat. Places in CLOTH, PANTS_COLORS, CLOTH and CLOTH. */
const OUTFITS = [
  [0, 0, 6, 11], [1, 3, 0, 2], [2, 0, 1, 0], [3, 3, 0, 6], [4, 1, 6, 8], [5, 7, 2, 0], [6, 9, 0, 1], [7, 3, 2, 9], [8, 0, 1, 11],
  [10, 4, 2, 0], [11, 5, 0, 7], [11, 0, 8, 10], [0, 2, 10, 5], [2, 6, 8, 4], [8, 6, 6, 4], [10, 11, 0, 3], [1, 10, 6, 8], [11, 8, 1, 2],
];
/** A look that goes together, for the hero, or with `anyone` for a stranger, who may have any hair. Most have hair of a natural color, and hats and glasses are rarer than going without. `reached`: with the towns' pieces up to there. `random` gives 0 up to 1. */
export function shuffled(random: () => number, anyone = false, reached = 0): Look {
  const roll = (many: number) => Math.floor(random() * many);
  const one = (part: Part) => { const from = offered(part, reached); return from[roll(from.length)]; };
  const [shirt, pantsColor, pack, hatColor] = OUTFITS[roll(OUTFITS.length)];
  return {
    hair: anyone ? roll(HAIR.length) : one('hair'), hairColor: random() < 0.7 ? roll(5) : roll(HAIR_COLORS.length), hat: random() < 0.55 ? 0 : one('hat'), hatColor,
    glasses: random() < 0.75 ? 0 : one('glasses'), skin: roll(SKINS.length), shirt, pack,
    pattern: random() < 0.4 ? 0 : one('pattern'), pants: roll(PANTS.length), pantsColor,
    eyes: roll(EYES.length), mouth: one('mouth'), cheeks: random() < 0.5 ? 0 : roll(CHEEKS.length),
  };
}
