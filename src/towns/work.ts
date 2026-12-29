// What's left to do on the vehicle, said at camp after what it looks like now.
import { mechanicIn, nextRepair, partsToGo } from '../rules/bike.ts';
import type { Trip } from '../rules/trip.ts';

export function workLeft(t: Trip) {
  const next = nextRepair(t);
  if (!next) return '';
  const { parts } = t.stash;
  if (parts < next.parts) return ` You have ${parts} of the ${partsToGo(t)} parts it still needs.`;
  return mechanicIn(t.half) ? ' You have parts: see the mechanic in town.' : ' You have parts: see the mechanic by day.';
}
