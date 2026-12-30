// The book from Portland's bookstore, once it's home at camp: whether you have it, and when Moose is asleep on it. Rules only, no visuals. How it looks and what's said is in src/bookstore.ts.
import { holds } from './calls.ts';
import { joined } from './friends.ts';
import { winsAt, type Trip } from './trip.ts';

/** You made it out of the bookstore with something, once. It comes along to every later camp. */
export const hasBook = (t: Trip) => winsAt(t, 'bookstore') > 0;

/** Moose sleeps on it for two half-days in three, so by day and by night in turn. Until your second win there he won't get off it, so you can't miss it when it's new.
 *  Never while he's waiting for you to answer the radio. He still has his talks and stories: he wakes up for them. */
export const asleepOnBook = (t: Trip) => hasBook(t) && joined(t, 'moose') && !holds(t, 'moose') && (winsAt(t, 'bookstore') === 1 || t.half % 3 !== 2);
