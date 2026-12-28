// What you find in the wreck, the free scavenging spot. First drafts: Matt hasn't approved these lines yet.
// With what comes before and after them, they have to fit in the card's three rows at 375 wide.
import type { Scrounged } from './rules/scavenge.ts';

export const ABOUT = 'Everyone in Forks has been through this car at least once. Nobody has ever left with nothing.';
export const FINDS: Record<Scrounged, string[]> = {
  scrap: [
    "Half a bumper, and most of a sticker: “HONK IF YOU'RE”.",
    'Four hubcaps. None of them are from this car.',
    'A license plate that says GR8 DAY.',
    "A jack. Now it's just you, the car, and gravity.",
  ],
  food: [
    "A granola bar under the seat. Best before: don't.",
    'Soup in the glove box. Someone had priorities.',
    'A lunchbox, with a note: “Have a great day, bug.”',
  ],
};
