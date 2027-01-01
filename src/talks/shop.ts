// The reminder to look in the shop, from Bend on, where what it sells goes on your belt. From whoever is with you, once you've come home from a raid there. First drafts.
// It's in the strip, so keep a line under about 110 characters.
import type { Trip } from '../rules/trip.ts';

export const SHOP_REMINDER: Record<Trip['mate'], { who: string; line: string }> = {
  moose: { who: 'Moose', line: '“There is a WHOLE SHOP right there. With things in it. And we went in with a freaking bat.”' },
  cumin: { who: 'Cumin', line: '“A shop! We didn\'t sniff the shop! What if there\'s a thing? What if it\'s FAR-ARF better than our things?”' },
  nobody: { who: 'You', line: "“I should look in the shop before I go back in there. I'm pretty sure that's what shops are for.”" },
};
