// What's said about driving to the next town (src/scenes/Drive.ts). All first drafts. What's said on the way is `ride` in the town's file.
export const HOW_TO = {
  /** By the town it goes to. */
  first: {
    1: "Hold your thumb down to ride, slide to steer, lift to stop. Bumps shake things out. In a puddle the bike won't steer: line up first.",
    2: 'Hold your thumb down to drive, and slide it to steer. Lift it, and the car stops. Bumps shake things out, so go around.',
    3: 'Hold your thumb down to drive, slide to steer, lift to stop. Bumps shake things out. Where hedges close in, follow the gap.',
    4: 'Hold to drive, slide to steer, lift to stop. Tumbleweeds cross the whole road: steer for where they just were.',
  } as Partial<Record<number, string>>,
  hint: 'Hold here to drive, and slide to steer',
  stopped: 'Parked. Hold to drive on',
};
/** From Moose, once you're there. */
export const AFTER_DRIVE = {
  clean: "“Not one bump. Who ARE you? Do the stairs next.”",
  some: '“I counted the bumps. I counted them with my freaking face.”',
  many: "“You hit all of them. ALL of them. That's not even easy. I'm a little proud.”",
  /** On the way to Bend, with a tumbleweed stuck to the car. */
  bush: "“We had a bush on the car. It let go at the last bend. Even the BUSH knows we're on E.”",
};
