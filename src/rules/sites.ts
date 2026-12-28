// The places you can raid: their plans, and what sets each apart. How a raid plays is in src/rules/raid.ts, the same for all of them.
import type { Spot } from './camp.ts';

export type Site = 'gas' | 'grocery';
export type Plan = {
  rows: string[]; // 9 wide and 12 tall, the last row being the road (what the letters mean is Tile, in raid.ts)
  den: Spot; // where Moose sleeps by day: in the stock room, with a wall above it for his gap
  rounds?: Spot[]; // the manager walks from each of these to the next, over and over
};
export const SITES: Record<Site, {
  plans: Plan[];
  inside: number; // how many rows, from the top, are indoors
  arrive: ',' | 'E'; // late arrivals turn up at the sides, on this
  late: number; // how many can arrive, on top of the raid's tier
  echo: number; // how far even a clean hit with the bat is heard
}> = {
  // Don't be seen. The fuse is in one of the shelves or the trunk, and the stock room stays shut until the generator runs.
  gas: {
    inside: 7, arrive: ',', late: 1, echo: 0,
    plans: [
      { den: { x: 2, y: 1 }, rows: ['#########', '#b..D.ss#', '#b..#...#', '##D##...#', '#s..s..H#', '#.......#', '#..##..##', ',,,,,,,,,', ',p,,,,p,c', ',,,t,,,,,', 'G,,,,,,,,', 'EEEEEEEEE'] },
      { den: { x: 4, y: 1 }, rows: ['#########', '#s.D..D.#', '#..#bb#.#', '#..###s.#', '#.......#', '#s..s..H#', '#..#.#..#', ',,,,,,,,,', 'c,p,,,p,,', ',,,,,,,,t', 'G,,,,,,,,', 'EEEEEEEEE'] },
      { den: { x: 7, y: 1 }, rows: ['#########', '#s...D..#', '#....#b.#', '#.s.s#b.#', '#....##D#', '#H.s....#', '#..##..##', ',,,,,,,,,', ',,p,,p,,c', 't,,,,,,,,', ',,,,,,,,G', 'EEEEEEEEE'] },
    ],
  },
  // Don't be heard. Most are asleep, and the manager, who isn't, has the key to the stock room.
  // Every stock room keeps an empty corner with two ways in: that's Moose's.
  grocery: {
    inside: 11, arrive: 'E', late: 0, echo: 2,
    plans: [
      { // four long aisles
        den: { x: 1, y: 1 },
        rows: ['#########', '#..bb.bb#', '#.......#', '#K####K##', '#.......#', '#.s.s.s.#', '#.s...s.#', '#.s.s.s.#', '#.......#', '#s..H..s#', '##..#..##', 'EEEEEEEEE'],
        rounds: [{ x: 7, y: 4 }, { x: 7, y: 8 }, { x: 3, y: 8 }, { x: 3, y: 4 }],
      },
      { // the stock room in a corner
        den: { x: 1, y: 1 },
        rows: ['#########', '#..b#..s#', '#...K...#', '#.bb#.s.#', '#...K...#', '#####.s.#', '#.......#', '#.ss.ss.#', '#.......#', '#R..s..H#', '##..#..##', 'EEEEEEEEE'],
        rounds: [{ x: 5, y: 2 }, { x: 7, y: 2 }, { x: 7, y: 8 }, { x: 1, y: 8 }, { x: 1, y: 6 }, { x: 5, y: 6 }],
      },
      { // the stock room in the middle, and the manager going round it
        den: { x: 5, y: 3 },
        rows: ['#########', '#.......#', '#.##K##.#', '#.sb..#.#', '#.#b..s.#', '#.sb..#.#', '#.##K##.#', '#.......#', '#.s.s.s.#', '#...H...#', '##..#..##', 'EEEEEEEEE'],
        rounds: [{ x: 1, y: 1 }, { x: 7, y: 1 }, { x: 7, y: 7 }, { x: 1, y: 7 }],
      },
    ],
  },
};
