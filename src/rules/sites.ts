// The places you can raid: their plans, and what sets each apart. How a raid plays is in src/rules/raid.ts, the same for all of them.
import type { Dir, Spot } from './camp.ts';

export type Site = 'gas' | 'grocery' | 'cannery' | 'sawmill' | 'docks' | 'museum' | 'bookstore' | 'workshop' | 'video' | 'brewery' | 'farm' | 'dance';
export type Plan = {
  rows: string[]; // 9 wide and 12 tall, the last row being the road (what the letters mean is Tile, in raid.ts)
  den: Spot; // where Moose sleeps by day, until he's won over: in the stock room, if there is one, with a wall above it for his gap
  post?: Spot; // at the docks: in the water beside a plank, for Moose to go up (src/rules/cumin.ts)
  nook?: Spot; // and Cumin's crates, the same way, with planks on two sides or more
  tvs?: (Spot & { face: Dir })[]; // at the video store: each TV, and which way its screen points (src/rules/tvs.ts)
  rounds?: Spot[]; // the manager walks from each of these to the next, over and over
};
export const SITES: Record<Site, {
  plans: Plan[];
  inside: number; // how many rows, from the top, are indoors
  arrive: ',' | 'E'; // late arrivals turn up at the sides, on this
  late: number; // how many can arrive, on top of the raid's tier
  echo: number; // how far even a clean hit with the bat is heard
  tough?: true; // from the second town on: it starts a step harder, and gets there sooner (tierFor(), in trip.ts), and one zombie wears a hard hat
  desert?: true; // the nights are cold, so zombies come to a fire can (src/rules/farm.ts)
  rain?: true; // it comes down in bursts, and nothing is heard while it pours (pouring(), in raid.ts)
}> = {
  // Don't be seen. The fuse is in one of the shelves or the trunk, and the stock room stays shut until the generator runs.
  gas: {
    inside: 7, arrive: ',', late: 1, echo: 0,
    plans: [
      { den: { x: 2, y: 1 }, rows: ['#########', '#b..D.ss#', '#b..#...#', '##D##...#', '#s..s..H#', '#.......#', '#..##..##', ',,,,,,,,,', ',p,,,,p,c', ',,,t,,,,,', 'G,,,,,,,,', 'EEEEEEEEE'] },
      { den: { x: 2, y: 1 }, rows: ['#########', '#...b...#', '#b.....b#', '##D###D##', '#s.....s#', '#..s.s.H#', '#..#.#..#', ',,,,,,,,,', 'c,p,,,p,,', ',,,,,,,,t', 'G,,,,,,,,', 'EEEEEEEEE'] },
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
  // Be loud while it pours. The good things are in crates nailed shut, and prying one open is heard a long way off.
  // Crates come in pairs, so one downpour is enough for two if you're in place when it starts.
  cannery: {
    inside: 9, arrive: ',', late: 1, echo: 0, rain: true, tough: true,
    plans: [
      { // two short belts, side by side
        den: { x: 4, y: 1 },
        rows: ['#########', '#BB...BB#', '#...s...#', '#.VV.VV.#', '#.......#', '#.s.B.s.#', '#.VV.VV.#', '#......H#', '##..#..##', ',,,,,,,,,', ',t,,,,,c,', 'EEEEEEEEE'],
      },
      { // one long belt down the middle
        den: { x: 2, y: 1 },
        rows: ['#########', '#s..V..s#', '#...V...#', '#B..V..B#', '#B.....B#', '#...V...#', '#...V..s#', '#H..B...#', '##..#..##', ',,,,,,,,,', 'c,,,,,,t,', 'EEEEEEEEE'],
      },
      { // the packing room at the back, behind the vats
        den: { x: 4, y: 1 },
        rows: ['#########', '#B.....B#', '#B.....B#', '#..###..#', '#s......#', '#..VVV..#', '#......s#', '#H..B..s#', '##..#..##', ',,,,,,,,,', ',c,,,,t,,', 'EEEEEEEEE'],
      },
    ],
  },
  // Be loud while it's quiet. There are a lot of them, but the big saw draws every one that can get to it, if they can hear it.
  // The office key is on one of the shelves indoors. The lever is out in the yard, well away from the saw.
  sawmill: {
    inside: 8, arrive: ',', late: 1, echo: 0, rain: true, tough: true,
    plans: [
      { // the office in a corner, the saw across from it
        den: { x: 6, y: 1 },
        rows: ['#########', '#...#b.b#', '#...K...#', '#.S.###K#', '#.......#', '#s.s.s.H#', '#.......#', '##..#..##', ',,,,,,,,,', ',W,W,,W,c', ',t,,,,L,,', 'EEEEEEEEE'],
      },
      { // the office across the back, the saw in the middle of it all
        den: { x: 2, y: 1 },
        rows: ['#########', '#...b...#', '#b.....b#', '##K###K##', '#.......#', '#s.WSW.s#', '#.......#', '##..#..##', ',,,,,,,,,', 'c,t,W,,t,', ',,L,,,,,,', 'EEEEEEEEE'],
      },
      { // the saw out in the yard, so the mill empties
        den: { x: 6, y: 1 },
        rows: ['#########', '#s..K...#', '#...#b.b#', '#.s.##..#', '#...##K##', '#.s.....#', '#H......#', '##..#..##', ',,,,,,,,,', ',,W,,,S,,', ',L,,c,,,t', 'EEEEEEEEE'],
      },
    ],
  },
  // Let someone else be loud. Planks over water, all in loops, with sea lions lying across the short ways (src/rules/lions.ts).
  // Each loop needs a second way round that stays open with them in it.
  docks: {
    inside: 0, arrive: 'E', late: 0, echo: 0, tough: true,
    plans: [
      { // two basins, and a bait shed on the quay
        den: { x: 6, y: 6 }, post: { x: 2, y: 2 }, nook: { x: 7, y: 3 },
        rows: ['~~M~A~~M~', '~,,,,,,,,', '~,~~,~~~,', 'M,~M,M~~,', ',,,,,,,,,', ',~,##.##,', ',M,#s..#,', ',~,##.##,', ',,,,,,,,,', 'N,,,c,,,N', ',,,,,,,,,', 'EEEEEEEEE'],
      },
      { // a pier with a loop on either side
        den: { x: 4, y: 6 }, post: { x: 2, y: 2 }, nook: { x: 7, y: 5 },
        rows: ['~M~~~~~M~', ',,,,A,,,,', ',~~,,,~~,', ',M~,~,~M,', ',,,,,,,,,', ',~M#.#~~,', ',,,...,,,', ',~~#.#M~,', ',,,,,,,,,', ',N,,,,,H,', ',,,,,,,,N', 'EEEEEEEEE'],
      },
      { // the boathouse, out at the end
        den: { x: 4, y: 1 }, post: { x: 4, y: 5 }, nook: { x: 1, y: 5 },
        rows: ['~#######~', '~#s...s#~', ',,.....,,', ',#..s..#,', ',##.#.##,', ',~M,~,M~,', ',,,,,,,,,', ',~~,M~,~,', ',M~,~A,~,', ',,,,,,,,,', ',,N,,,H,,', 'EEEEEEEEE'],
      },
    ],
  },
  // Don't trust your eyes. Wax figures all over, some of them not wax (src/rules/figures.ts), and the cells along the back.
  // The key is at the front desk. A cell is only its door and what's behind it, so nobody can be shut in far.
  museum: {
    inside: 11, arrive: 'E', late: 0, echo: 0, tough: true,
    plans: [
      { // one big hall
        den: { x: 4, y: 3 },
        rows: ['#########', '#b#b#b#b#', '#K#K#K#K#', '#.......#', '#.C...C.#', '#...C...#', '#.......#', '#C.....C#', '#.......#', '#H..F...#', '##..#..##', 'EEEEEEEEE'],
      },
      { // two rooms, one behind the other
        den: { x: 4, y: 3 },
        rows: ['#########', '#b#b#b#b#', '#K#K#K#K#', '#.......#', '#.C...C.#', '#.......#', '##..#..##', '#.......#', '#C..C..C#', '#...F..H#', '##..#..##', 'EEEEEEEEE'],
      },
      { // the cells on either side of a passage
        den: { x: 4, y: 1 },
        rows: ['#########', '#C.....C#', '#bK...Kb#', '###...###', '#bK...Kb#', '###...###', '#.......#', '#.C..C..#', '#.......#', '#F.....H#', '##..#..##', 'EEEEEEEEE'],
      },
    ],
  },
  // Build your own way. Shelves on wheels to push and pull (src/rules/rolling.ts), with a few crates behind them, and high shelves along the walls for the fishing rod.
  // A crate is right behind its shelf, so whoever gets it is never in deep. Two more shelves on wheels, the high ones and the vending machine turn up anywhere.
  bookstore: {
    inside: 11, arrive: 'E', late: 0, echo: 0, tough: true,
    plans: [
      { // two floors, one behind the other, and a short way through the wall
        den: { x: 1, y: 1 },
        rows: ['#########', '#s.#b#.s#', '#..#U#..#', '#.......#', '#..s.s..#', '#.......#', '##.#U#.##', '##......#', '#bU..s.H#', '##......#', '##..#..##', 'EEEEEEEEE'],
      },
      { // a crate in either corner, and a wall of books down the middle
        den: { x: 4, y: 1 },
        rows: ['#########', '#b#...#b#', '#U#.s.#U#', '#.......#', '#.s.U.s.#', '#.......#', '##.#U#.##', '#.......#', '#s..s..s#', '#H......#', '##..#..##', 'EEEEEEEEE'],
      },
      { // a narrow middle, with a crate on either side of it
        den: { x: 1, y: 1 },
        rows: ['#########', '#.......#', '#.s.s.s.#', '#...U...#', '###...###', '#bU...Ub#', '###.s.###', '#.......#', '#.s.U.s.#', '#H..s...#', '##..#..##', 'EEEEEEEEE'],
      },
    ],
  },
  // Let the traps do the work. Bike parts on wires (src/rules/traps.ts), tool carts to roll onto them (src/rules/rolling.ts), and three lockers, each behind a trap.
  // The lockers, the traps and two more carts turn up anywhere that leaves a way round. The bench (Z) is at the back, for whoever rigged all this.
  workshop: {
    inside: 11, arrive: 'E', late: 0, echo: 0, tough: true,
    plans: [
      { // one big classroom
        den: { x: 1, y: 1 },
        rows: ['#########', '#...Z...#', '#.......#', '#.#.s.#.#', '#..U....#', '#.......#', '#.s...s.#', '#....U..#', '#.......#', '#H..s...#', '##..#..##', 'EEEEEEEEE'],
      },
      { // two rooms, with the bench in the one behind
        den: { x: 1, y: 1 },
        rows: ['#########', '#.......#', '#.s.Z.s.#', '#.......#', '#...U...#', '#.......#', '##..#..##', '#.......#', '#.s.U.s.#', '#......H#', '##..#..##', 'EEEEEEEEE'],
      },
      { // an alcove at the back, and storage on either side
        den: { x: 1, y: 1 },
        rows: ['#########', '#.......#', '#.#sZs#.#', '#.......#', '#..U.U..#', '#.......#', '##.....##', '#..s.s..#', '#.......#', '#.s...H.#', '##..#..##', 'EEEEEEEEE'],
      },
    ],
  },
  // Don't stand in front of the TV. Three of them (I), each with room for a crowd in front (src/rules/tvs.ts), and the parts in the returns bins (Q), away from the screens.
  // Two more racks turn up anywhere that leaves a way round. The clerk is at the counter (Y).
  video: {
    inside: 11, arrive: 'E', late: 0, echo: 0, tough: true,
    plans: [
      { // one big room, with a screen on three of its walls
        den: { x: 1, y: 2 }, tvs: [{ x: 4, y: 1, face: 'S' }, { x: 1, y: 6, face: 'E' }, { x: 7, y: 8, face: 'W' }],
        rows: ['#########', '#Q..I..Q#', '#.......#', '#.s...s.#', '#.......#', '#.....s.#', '#I......#', '#.......#', '#..s...I#', '#Y.....H#', '##..#..##', 'EEEEEEEEE'],
      },
      { // new releases in front, the classics behind
        den: { x: 1, y: 1 }, tvs: [{ x: 4, y: 1, face: 'S' }, { x: 1, y: 7, face: 'E' }, { x: 7, y: 8, face: 'W' }],
        rows: ['#########', '#...I...#', '#Q.....Q#', '#.......#', '#.s...s.#', '#.......#', '##..#..##', '#I......#', '#......I#', '#H.sY...#', '##..#..##', 'EEEEEEEEE'],
      },
      { // a screen on the pillar in the middle
        den: { x: 1, y: 2 }, tvs: [{ x: 1, y: 1, face: 'E' }, { x: 4, y: 5, face: 'S' }, { x: 7, y: 8, face: 'W' }],
        rows: ['#########', '#I.....Q#', '#.......#', '#.s.#.s.#', '#...#...#', '#.s.I.s.#', '#.......#', '#.......#', '#Q.....I#', '#.s.Y..H#', '##..#..##', 'EEEEEEEEE'],
      },
    ],
  },
  // Make your own hiding place. Three taps (X), whose foam hides you (src/rules/foam.ts), sacks of grain (O), and the kettle's stand (k) in the back room.
  // The back room has two ways in, and its shelf comes first from the top: the part is on that one. Two more shelves turn up anywhere in the hall.
  brewery: {
    inside: 11, arrive: 'E', late: 0, echo: 0, tough: true,
    plans: [
      { // the back room right across, and tanks on either side of the hall
        den: { x: 1, y: 1 },
        rows: ['#########', '#O..k..s#', '#.......#', '##.###.##', '#.......#', '#X.s.O.X#', '#.......#', '#..O.s..#', '#.......#', '#H..X..O#', '##..#..##', 'EEEEEEEEE'],
      },
      { // the back room in a corner
        den: { x: 1, y: 1 },
        rows: ['#########', '#...#.ks#', '#.X.#...#', '#.......#', '#.s.#O..#', '#...##.##', '#.......#', '#X..O..X#', '#...s...#', '#O.....H#', '##..#..##', 'EEEEEEEEE'],
      },
      { // the back room in the middle of it all, with a tap by its back door
        den: { x: 1, y: 1 },
        rows: ['####X####', '#.......#', '#.##.##.#', '#.#s.k#.#', '#.#O..#.#', '#.##.##.#', '#.......#', '#X.s.O..#', '#......X#', '#H.O..s.#', '##..#..##', 'EEEEEEEEE'],
      },
    ],
  },
  // Move where they sleep: tilt the racks by day, switch the boxes by night (src/rules/farm.ts). The shed is always the farthest thing in, or fenced in by shade.
  farm: {
    inside: 0, arrive: 'E', late: 0, echo: 0, tough: true, desert: true,
    plans: [
      { // three long rows
        den: { x: 1, y: 1 },
        rows: ['######d##', ',,,,,,,,,', ',waaaaah,', ',,,,,,,,,', ',,,,,,,,,', ',haaaaaw,', ',,,,,,,,,', ',,,,,,,,,', ',waaaaah,', ',,,,,,,,,', ',s,,,,H,s', 'EEEEEEEEE'],
      },
      { // one across the back, and two side by side
        den: { x: 6, y: 1 },
        rows: ['##d######', ',,,,,,,,,', ',haaaaaw,', ',,,,,,,,,', ',,,,,,,,,', ',,w,,,w,,', ',,a,,,a,,', ',,a,,,a,,', ',,a,,,a,,', ',,h,,,h,,', 's,,,H,,,s', 'EEEEEEEEE'],
      },
      { // the shed between two of them
        den: { x: 4, y: 1 },
        rows: ['#########', ',,,,,,,,,', ',,w,,,w,,', ',,a,#,a,,', ',,a,d,a,,', ',,a,#,a,,', ',,h,,,h,,', ',,,,,,,,,', ',waaaaah,', ',,,,,,,,,', ',s,,H,,s,', 'EEEEEEEEE'],
      },
    ],
  },
  // Act like one of them. The floor (=) lies right across, with the jukebox (j) on this side of it, and the coat check (q) and the better loot on the other (src/rules/dance.ts).
  dance: {
    inside: 11, arrive: 'E', late: 0, echo: 0, tough: true, desert: true,
    plans: [
      { // one big floor, from wall to wall
        den: { x: 1, y: 1 },
        rows: ['#########', '#s..q..s#', '#.......#', '#=======#', '#=======#', '#=======#', '#=======#', '#=======#', '#.......#', '#jH.s..s#', '##.....##', 'EEEEEEEEE'],
      },
      { // a smaller one, with a way along either side for whoever won't dance
        den: { x: 1, y: 1 },
        rows: ['#########', '#q..s..s#', '#.......#', '#.=====.#', '#.=====.#', '#.=====.#', '#.=====.#', '#.=====.#', '#.......#', '#s..s.Hj#', '##.....##', 'EEEEEEEEE'],
      },
      { // a tower of speakers in the middle
        den: { x: 1, y: 1 },
        rows: ['#########', '#s.s...q#', '#.......#', '#=======#', '#=======#', '#===#===#', '#=======#', '#=======#', '#.......#', '#s.jH..s#', '##.....##', 'EEEEEEEEE'],
      },
    ],
  },
};
