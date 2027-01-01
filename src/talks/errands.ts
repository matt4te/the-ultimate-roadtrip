// Wren's scenes with Cumin and Moose at camp, each played once, in this order. Only words and what they do. First drafts.
// She has an exact idea of what she needs, and they have another. She's flat and practical about it, as in src/talks/wren.ts.
// trip.errands counts them, so only add to the end, with its level in src/rules/errands.ts. The third, “The ten”, is in docs/DESIGN.md, and has to wait for level 5.

/** `hop`: Cumin jumps for joy. `stick`, `shoe` and `moose`: he runs off and brings that. `sit`: Moose comes and sits on the wrench. `around`: Wren works around him. */
export type Errand = { who?: 'moose' | 'cumin' | 'wren'; line: string; does?: 'hop' | 'stick' | 'shoe' | 'moose' | 'sit' | 'around' };

/** In the strip, while one waits. */
export const WAITS = ["There's a wrench lying by Wren's toolbox. She never leaves one lying around. Tap it to see why.", "There's a wrench by Wren's toolbox, and it's the only one she needs today. Tap it to see what happens."];

export const ERRANDS: readonly (readonly Errand[])[] = [
  // The assistant
  [
    { who: 'wren', line: '“Cumin. Wrench. The small one.”' },
    { who: 'cumin', does: 'hop', line: '“WRENCH! I know what that is!”' },
    { does: 'stick', line: 'Cumin brings her a stick.' },
    { who: 'wren', line: "“That's a stick.”" },
    { does: 'shoe', line: 'Cumin brings her a shoe.' },
    { who: 'wren', line: "“That's a shoe. You're getting colder.”" },
    { who: 'cumin', does: 'moose', line: "“This one's HEAVY! Is it the big one?”" },
    { who: 'moose', line: '“Put me freaking DOWN.”' },
    { line: 'Wren gets out her notebook, and writes it down. “Moose: 1.”' },
  ],
  // The meeting. Neither says a word until it's over
  [
    { does: 'sit', line: 'Moose sits down, on the exact wrench she needs.' },
    { line: 'She looks at him. He looks at her. Nobody says a word.' },
    { does: 'around', line: 'She works around him for an hour.' },
    { who: 'wren', line: '“Good meeting.”' },
    { who: 'moose', line: '“Finally. A freaking professional.”' },
  ],
];
