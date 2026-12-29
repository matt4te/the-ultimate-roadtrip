// Moose and Cumin at camp: short scenes, each played once, in this order. Only words and what they do. First drafts: Matt hasn't approved them yet.
// Cumin wants to play, and Moose sets rules that Cumin forgets. How near they sit is never mentioned, not by anyone, and not here.
// trip.scenes counts them, so only add to the end.

/** `hop`: Cumin jumps for joy. `run`: he runs rings around Moose. `give` and `back`: the ball rolls to Moose, or to Cumin. `shut`: Cumin's eyes are shut. */
export type Beat = { who?: 'moose' | 'cumin'; line: string; does?: 'hop' | 'run' | 'give' | 'back' | 'shut' };

export const SCENES: readonly (readonly Beat[])[] = [
  [
    { who: 'cumin', does: 'hop', line: "“CAT! Do you want to play? I have a ball! It's round on ALL the sides!”" },
    { who: 'moose', line: '“No. Rule one: no freaking running at me.”' },
    { who: 'cumin', line: "“No running. Got it. That's a great rule.”" },
    { who: 'cumin', does: 'run', line: "“LOOK HOW FAST I'M NOT RUNNING!”" },
    { who: 'moose', line: "“...We'll work on rule one.”" },
  ],
  [
    { who: 'cumin', does: 'give', line: "“I roll it to you, and you roll it back. That's the whole game!”" },
    { who: 'moose', line: "“Rule two. If it stops by my foot, it's my freaking ball.”" },
    { who: 'cumin', line: "“That's a REALLY good rule. What do I do?”" },
    { who: 'moose', line: '“You watch.”' },
    { who: 'cumin', does: 'hop', line: "“I'm WATCHING! This is the best game I ever played!”" },
  ],
  [
    { who: 'moose', line: "“New game. Who Can Be Quiet. You'll be freaking terrible at it.”" },
    { who: 'cumin', line: "“I'm GREAT at that! When do we stARFt?”" },
    { who: 'moose', line: '“We started.”' },
    { line: 'Nobody says a thing. It lasts for nearly four seconds.' },
    { who: 'cumin', does: 'hop', line: '“DID I WIN?”' },
  ],
  [
    { who: 'moose', line: '“Rule nine. Between lunch and dinner, nobody touches the tail.”' },
    { who: 'cumin', line: "“What's it doing?”" },
    { who: 'moose', line: "“Nothing. It's freaking even resting.”" },
    { who: 'cumin', does: 'hop', line: "“It MOVED! It wants to play! It's a whole other cat!”" },
    { who: 'moose', line: "“It does that without me. Don't stinking encourage it.”" },
  ],
  [
    { who: 'cumin', line: "“Hide and seek! I'll hide. Don't look!”" },
    { does: 'shut', line: 'Cumin stays right where he is, and shuts his eyes.' },
    { who: 'moose', does: 'shut', line: '“I can freaking SEE you.”' },
    { who: 'cumin', does: 'shut', line: "“No you can't. It's all dARFk.”" },
    { who: 'moose', does: 'shut', line: "“...Wow. Gone. I'll look for him right after my nap.”" },
  ],
  [
    { who: 'moose', does: 'give', line: '“Say the rules back to me. All of them.”' },
    { who: 'cumin', line: "“No running! No tail! The ball's yours! And, um. Lunch?”" },
    { who: 'moose', line: "“That's... freaking even most of them.”" },
    { who: 'cumin', line: '“Can I have a new one?”' },
    { who: 'moose', does: 'back', line: "“Rule twenty. I roll it back. ONCE. Don't make it a thing.”" },
    { who: 'cumin', does: 'hop', line: '“HE ROLLED IT! DID YOU SEE? HE ROLLED IT!”' },
  ],
];
