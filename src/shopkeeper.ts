// What the shopkeeper says: a cheerful doomsday prepper, a little smug about being right.
// First drafts: Matt hasn't approved these lines yet. They have to fit beside the portrait at 375 wide.
import type { Ware } from './rules/shop.ts';

/** When you walk in. Taken in turn. */
export const HELLO = {
  day: [
    "“Welcome! Eleven years I said this was coming. Eleven! Anyway. Beans?”",
    '“Back again! My brother-in-law laughed at this shop. Great laugh. I miss it.”',
    "“Come in, come in! Mind the sandbags. Everyone minds them now.”",
  ],
  night: [
    "“You came after dark! Good. That's when I bring out the nice things.”",
    "“Shh. Night stock. I don't show it to people who called me ‘intense’.”",
  ],
};
/** What it's called, and the pitch when you pick it. */
export const PITCH: Record<Ware, { name: string; line: string }> = {
  food: { name: 'Food', line: "“Beans! I have nine thousand cans. People said that was too many. People were wrong.”" },
  bottle: { name: 'Bottle', line: "“Empty bottle. Throw it, they all go look. Dumbest apocalypse I ever trained for.”" },
  bat: { name: 'Tough bat', line: "“Wrapped it myself. Good for 15 hits, not 10. I call it ‘the I-told-you-so’.”" },
  bag: { name: 'Big bag', line: "“My own bug-out bag! Holds 6 things, not 5. I've got four more. Obviously.”" },
  swap: { name: 'Swap a part', line: "“A bike part for two scrap? Deal. I'm building something. Don't ask.”" },
};
/** The swap, when your bike could still use the part. */
export const SWAP_NEEDED = "“Two scrap for a part, sure. But doesn't that bike of yours still need it?”";
/** Once you've bought one. An upgrade shows its item card instead. */
export const SOLD: Partial<Record<Ware, string>> = {
  food: '“Best before last March. Then again, so was everything.”',
  bottle: "“Aim away from yourself. You'd be surprised.”",
  swap: '“Pleasure! This is going to look great on the bunker.”',
};
/** When you can't. */
export const NOT_NOW = {
  dark: "“That one? Only after dark. I can't have the whole street knowing what I've got.”",
  full: "“Three spares is plenty. You'll clink. They like clinking.”",
  short: "“A little short on scrap! It's fine. I planned for everyone else not planning.”",
  noParts: "“Bring me a bike part, and I'll give you two scrap. I'm building something.”",
  owned: "“You've got mine already! Looks good on you. Looks prepared.”",
};
/** On the item card for each upgrade. */
export const ABOUT: Record<'bat' | 'bag', { about: string; note: string }> = {
  bat: { about: 'Wire, tape and eleven years of waiting. It breaks later than the old one.', note: 'Every raid: 15 hits instead of 10' },
  bag: { about: 'Straps, pockets, and a whistle you should never blow.', note: 'Every raid: room for 6 things instead of 5' },
};
