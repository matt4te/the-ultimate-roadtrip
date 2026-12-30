// What goes by on the ride to each town (src/scenes/Ride.ts plays it).
import type Phaser from 'phaser';
import type { Trip } from '../rules/trip.ts';
import type { Loop } from '../sounds.ts';
import type { Cue } from '../towns/index.ts';
import { city } from './city.ts';
import { coast } from './coast.ts';
import { river } from './river.ts';

/** Sets up the scenery and what you're riding, with the road starting at `road`. A cue comes with the line that has it (`ride` in the town's file), and `last` with the last line.
 *  `loops`: what you hear as it starts. What changes that is `goOn()`, in the cues. */
export type Way = (scene: Phaser.Scene, trip: Trip, night: boolean, road: number) => { loops: readonly Loop[]; cue: (what: Cue) => void; last?: () => void; update: (ms: number) => void };

/** By where you're going, in the order of TOWNS. Nobody rides to the first. */
export const WAYS: readonly Way[] = [coast, coast, river, city];
