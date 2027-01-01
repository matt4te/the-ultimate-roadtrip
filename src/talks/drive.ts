// What's said about driving to the next town (src/scenes/Drive.ts). All first drafts. What's said on the way is `ride` in the town's file.
export const HOW_TO = {
  /** By the town it goes to. */
  first: {
    1: "Hold your thumb down to ride, slide to steer, lift to stop. Bumps shake things out. In a puddle the bike won't steer: line up first.",
    2: 'Hold your thumb down to drive, and slide it to steer. Lift it, and the car stops. Bumps shake things out, so go around.',
    3: 'Hold your thumb down to drive, slide to steer, lift to stop. Bumps shake things out. Where hedges close in, follow the gap.',
    4: 'Hold to drive, slide to steer, lift to stop. Tumbleweeds cross the whole road: steer for where they just were.',
    5: 'Hold to drive, slide to steer, lift to stop. Not everything out here is real: only what has a shadow is.',
    6: 'Hold to drive, slide to steer, lift to stop. Watch for shadows on the road: something is coming down there.',
  } as Partial<Record<number, string>>,
  hint: 'Hold here to drive, and slide to steer',
  stopped: 'Parked. Hold to drive on',
  /** When somebody stands in the road. */
  lift: 'Lift your thumb to stop',
  closer: 'Hold to drive up to him',
  listen: 'Tap to go on',
  free: 'Hold to drive on',
  /** Over what you've just driven through. */
  mirage: 'Mirage!',
};
/** From Moose, once you're there. */
export const AFTER_DRIVE = {
  clean: "“Not one bump. Who ARE you? Do the stairs next.”",
  some: '“I counted the bumps. I counted them with my freaking face.”',
  many: "“You hit all of them. ALL of them. That's not even easy. I'm a little proud.”",
  /** On the way to Bend, with a tumbleweed stuck to the car. */
  bush: "“We had a bush on the car. It let go at the last bend. Even the BUSH knows we're on E.”",
  /** On the way to Burns, after going for food that wasn't there. */
  fooled: '“I bit that snack. My teeth went CLACK. There was no snack. I want that written down somewhere.”',
  /** On the way to Boise, with the last box on the roof. */
  rider: "“There's a beaver on our roof. He hasn't said ONE word. Finally, somebody in this car with freaking manners.”",
};
