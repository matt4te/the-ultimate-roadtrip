// What the mechanic says, and what the bike looks like to you. First drafts: Matt hasn't approved these lines yet.
// The lists for each repair are in the order of REPAIRS (src/rules/bike.ts).

/** His offer, before each repair. */
export const OFFER = [
  "“That's not a wheel. That's a potato chip. One part, and I'll make it round.”",
  "“Chain's all rust. Brakes are a rumor. One part, and it'll stand up like a bike should.”",
  "“Needs a rack. And a basket, up front. Two parts. A bike ought to carry something.”",
];
/** Once it's done. */
export const FIXED = [
  "“There. Round. That's the whole idea of a wheel.”",
  "“Chain's clean. Brakes bite. Squeeze 'em gentle, or you'll meet the road.”",
  "“Basket's good for ten pounds. Leave it out and something'll nap in it. Something always does.”",
];
/** On the item card for each repair. */
export const ABOUT = [
  'Round again, and it rolls where you point it.',
  'Goes when you pedal. Stops when you squeeze.',
  'A rack on the back and a basket on the front. Room to bring something along.',
];
/** When you pick one that has to wait for the repairs before it. The wheel never does. */
export const LATER = ['', "“Wheel first. No use in a chain if it won't roll.”", '“One thing at a time. The basket goes on last.”'];
/** When you pick one that's already done. */
export const ALREADY = "“Did that one already. It's good.”";
/** When you're short of parts. He takes these in turn. */
export const SHORT = [
  "“Can't fix a bike with good intentions.”",
  "“I've got the wrench. You bring the parts.”",
  "“Come back when your pockets rattle.”",
];
/** When there's nothing left to fix. */
export const DONE = [
  "“Bike's done. Quit looking for things wrong with it.”",
  "“Rides straight. More than I can say for the road.”",
  "“Keep the chain oiled. That's all I've got to say.”",
];
export const SHUT = "The garage is shut. A note on the door: “DAYLIGHT ONLY. Bike'll still be broke in the morning.”";
export const SHUT_DONE = "The garage is shut. A note on the door: “DAYLIGHT ONLY. Your bike's fine. Go to bed.”";

/** The bike at camp, by how many repairs are done. */
export const BIKE = [
  'Your bike, flat on its side. The front wheel is bent like a taco.',
  "Your bike. The wheel is round again, but the chain is rusted and it won't stand up.",
  "Your bike, standing up, with a shiny chain. There's nowhere to put things.",
  'Your bike, good as new. The basket on the front looks a little empty.',
];
/** The road out, before and after the bike is finished. */
export const ROAD = ["The road out, blocked by logs and a wreck. You wouldn't get far on that bike anyway.", "The road out, blocked by logs and a wreck. The bike's ready. The road isn't."];
