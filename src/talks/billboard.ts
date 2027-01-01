// What's said on the road out of Burns (src/scenes/Shade.ts), by day and by night. Only words, so scripts/check.ts can go through them. First drafts: Matt hasn't approved them yet.
// It all goes in the strip, so 125 characters at most.
import type { Line } from '../scenes/RoadOut.ts';

export type Wait = {
  /** The last three of these are said as you do nothing, and each time some of the day, or the night, has gone by. */
  before: Line[];
  /** What you tap to do nothing for the last time. */
  cheer: string;
  /** As they get up, and about the last of them. */
  GOING: string; LAST: string;
  after: Line[];
};

export const DAY: Wait = {
  before: [
    { who: 'Moose', text: "“There's ONE piece of shade in this whole freaking county. And they're all asleep in it. On the ROAD.”" },
    { who: 'Cumin', text: "“They're having a NAP! I love naps! Should I bARFk, so they know that I know?”" },
    { who: 'Wren', text: '“Nobody bark. The sun moves, so the shade moves, so THEY move. All we have to do is sit here.”' },
    { who: 'Moose', text: "“Do nothing. In a chair. With a fan on me. ...I've trained my whole freaking LIFE for this.”", go: 'Do nothing' },
    { text: "Two o'clock. The shade moves one zombie to the left. So do the zombies. Nobody wakes up.", go: 'Do more nothing' },
    { who: 'Wren', text: "“Three hours of fan, and it's still FULL. It can't run out. The sun keeps putting more in. ...I just like saying it.”" },
  ],
  cheer: 'Even more nothing',
  GOING: 'Four o\'clock. The shade slides off the road, and one after another they get up and go after it, eyes shut.',
  LAST: 'All but one. He lies in the sun with his arm out, feeling for the shade. The others move over, to make room.',
  after: [
    { who: 'Cumin', text: "“We did NOTHING! And it WORKED! I was so good at it that I fell asleep! Can we do it again?”" },
    { who: 'Wren', text: "“Twelve zombies, and we beat them by SITTING. I don't even know what to write that down under.”" },
    { who: 'Moose', text: "“Nobody's hot. Nobody's hungry. Nobody's arguing. I don't know what to freaking DO with myself.”" },
    { who: 'Moose', text: '“...Five more minutes. THEN we go. And nobody freaking even touches that fan.”' },
  ],
};

export const NIGHT: Wait = {
  before: [
    { who: 'Moose', text: "“It's freezing out there, and they're asleep in a PILE. On the ROAD. I hate how warm that freaking looks.”" },
    { who: 'Cumin', text: "“They're CUDDLING! Can I go on top? I'd be the blanket! I'm VERY good at blanket! ARF!”" },
    { who: 'Wren', text: "“Nobody goes on top. They want to be warm. And something very big and very warm comes up at SIX.”" },
    { who: 'Moose', text: "“So we do nothing. In a chair. With the heat on. ...I've trained my whole freaking LIFE for this.”", go: 'Do nothing' },
    { text: "Midnight. One of them rolls over, and then all of them do. In the car, somebody snores. It isn't Cumin.", go: 'Do more nothing' },
    { who: 'Wren', text: "“The heat's been on all night, and all of it is YESTERDAY'S sun. We saved some. We're sitting in yesterday.”" },
  ],
  cheer: 'Even more nothing',
  GOING: "Six o'clock, and here it comes. They get up, one after another, and go to where the sun is, eyes shut.",
  LAST: "All but one. He's still lying in the billboard's shade, and he's cold. The others move over, to make room.",
  after: [
    { who: 'Cumin', text: '“The sun came UP! We waited so hARFd that it came UP! Do you think it saw us?”' },
    { who: 'Wren', text: "“Twelve zombies, and we beat them by SITTING. I don't even know what to write that down under.”" },
    { who: 'Moose', text: "“Nobody's cold. Nobody's hungry. Nobody's arguing. I don't know what to freaking DO with myself.”" },
    { who: 'Moose', text: '“...Five more minutes. THEN we go. And nobody freaking even touches that heat.”' },
  ],
};
