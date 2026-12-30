// What Wren says, and the panels for her three visits. The rules are in src/rules/wren.ts, how she looks in src/wren-art.ts.
// All the words are first drafts. She's 16, good at this, and a bit insufferable about it. She never needed rescuing.
import { CUMIN } from './cumin.ts';
import { itemCard } from './item-card.ts';
import { MOOSE } from './moose.ts';
import { talk, type Person } from './people.ts';
import type { Raid } from './rules/raid.ts';
import { blame, KEEP_OFF, LIST, WORK, type Grade } from './rules/wren.ts';
import type { Trip } from './rules/trip.ts';
import { change, theTrip } from './save.ts';
import { button, el, panel } from './ui.ts';
import { paintGraded, paintList, paintOvertime, paintWrenUp } from './wren-art.ts';

export const WREN: Person = { name: 'Wren', paint: paintWrenUp };

type Who = 'wren' | 'moose' | 'cumin';
type Line = string | { who: Who; text: string } | { line: string; replies: { say: string; pick: () => void; back: Line[] }[] };

const MEET = {
  /** By whose fault it is that traps went off. */
  FIRST: {
    you: "“That was one of MY traps. There's chalk around them. In a CIRCLE. What did you think the circle was for?”",
    cumin: "“Your dog set off my traps. On purpose. He looked so happy about it that I can't even be mad. I'm still mad.”",
    zombie: "“THEY set some off. That's what they're for. But you didn't set off ONE? You went AROUND? So what's wrong with the rest?”",
    none: "“You didn't set off ONE? Not even the bell? ...What's wrong with them? Now I have to check all six.”",
  },
  REST: [
    "“Don't touch that. Or that. It says WREN on it. They ALL say WREN. That's how you know they aren't yours.”",
    "“This is the class project. It's a bike, but tall. It's due in September, and nobody said it wasn't.”",
    `“And I don't need rescuing, if that's what this is. I need ${LIST} parts. I made you a list. It says ‘${LIST} parts’.”`,
  ],
  MOOSE: "“She didn't say ‘aww’. She didn't say ANYTHING. She nodded. I freaking like this one.”",
  CUMIN: "“That's a Wren! And that's a Wren! They're ALL called Wren! And that one's a Wr!”",
  CARD: {
    name: 'A shopping list',
    about: `It says “${LIST} PARTS”, underlined twice. The “please” was added later, in another pen.`,
    note: `Bring Wren ${LIST} parts on a night raid at the school. She does the loud work after dark`,
    paint: paintList,
  },
};
const OVERTIME = {
  SAYS: [
    '“Done. Two wheels. I had it handled, by the way.”',
    "“The groaning, and the breathing, and all of that. Handled. You were just... also here.”",
    `“${LIST} more parts and it's finished. Bring them by DAY. I have to see where I'm going. It's a long way down.”`,
  ],
  CARD: {
    name: 'Overtime',
    about: 'She filled in a time card for the night. Your name is on it too, in pencil, under “also here”.',
    note: `Bring Wren ${LIST} more parts on a day raid at the school, for the test ride`,
    paint: paintOvertime,
  },
};
const MARKS: Record<Grade, string> = { A: 'A', 'A-': 'A–', see: 'See me' };
const RIDE = {
  SAYS: [
    '“It WORKS! ...I mean, obviously it works. I built it.”',
    "“So that's it. It's finished. And it's due in September, and nobody's... nobody's coming to grade it. Are they.”",
  ],
  ASK: "“Somebody has to, though. I can't do it myself, that's cheating. You do it. Be honest. But not, like, HONEST.”",
  SAY: { A: '“A.”', 'A-': '“A minus.”', see: '“See me.”' } satisfies Record<Grade, string>,
  BACK: {
    A: ["“An A? You didn't even check the brakes! There ARE no brakes! You can't just GIVE people an A!”", "“...I'm keeping it, though.”"],
    'A-': ['“MINUS? Minus WHAT? Show me the minus. Point at it.”', "“It's the brakes. It's because there aren't any. ...Fine. That's a fair minus. I hate it.”"],
    see: ["“‘See me’? You're LOOKING at me! I'm right HERE! What does that even MEAN?”", "“...It can be a good one. Sometimes ‘see me’ is a good one. Don't tell me. No, tell me. Don't.”"],
  } satisfies Record<Grade, string[]>,
  PACK: "“Okay. I'm coming with you. Your car sounds terrible, I can hear it from here. I just have to pack my tools. All of them.”",
  CARD: {
    name: 'Wren',
    about: { A: 'Class project: finished. Grade: A. She says you marked it too fast.', 'A-': 'Class project: finished. Grade: A minus. She has asked to see the minus in writing.', see: 'Class project: finished. Grade: “See me”. She has come to see you four times already.' } satisfies Record<Grade, string>,
    note: "You've found a mechanic. She's at the school, packing her tools, and there are a lot of them",
  },
};

export const AT_SCHOOL = {
  /** As a raid begins there, by how far you've got. */
  HINT: "Wren's traps are all over. Go round one, lure zombies into it, or roll a cart onto it.",
  GOAL: {
    1: `Wren's bench is at the back. Walk into it to give her the parts, then keep zombies ${KEEP_OFF} steps away from it for ${WORK} turns.`,
    2: "Walk into Wren's bench to give her the parts. Then clear the carts and traps off the gold line.",
  },
  AGAIN: {
    1: `Wren has her parts already. Walk into her bench at the back, then keep zombies ${KEEP_OFF} steps away from it for ${WORK} turns.`,
    2: "Wren has her parts already. Clear the carts and traps off the gold line, then walk into her bench.",
  },
  SHORT: `Wren still needs ${LIST} parts, and you don't have them all yet. Try the lockers, then her bench at the back.`,
  CLINK: "Clink. Clink. Somebody is humming, back there by the bench. Zombies don't hum.",
  WARM: 'A very tidy bench, and the lamp on it is still warm. Whoever works here does it by day.',
  WORK: `“Good. Now don't talk to me for ${WORK} turns.” Zombies hear her hammer. Keep them ${KEEP_OFF} steps from her bench.`,
  /** By how many turns she has worked. */
  WORKED: { 4: "“That's a third. Keep going! I mean you. I'm always going.”", 8: "“Two thirds. I'm not nervous. I'm counting out loud for YOU.”" } as Record<number, string>,
  PAUSED: `“It's BREATHING on my project.” She waits until no zombie is within ${KEEP_OFF} steps.`,
  RIDE: "“Follow the gold line! No carts, no traps! I haven't done corners yet!” She sets off for the road.",
  BLOCKED: { cart: "“CART! There's a cart! I don't do AROUND!” Roll it off the gold line. She rings until you do.", trap: "“That's one of mine, and it WORKS. That's the problem!” Set it off, or roll a cart onto it." },
  DUCKED: '“HEAD!” The zombie ducks. It looks surprised that it can.',
  CHAT: {
    tonight: `“Bring me ${LIST} parts TONIGHT. By day somebody always hears the hammer. Well. SomeTHING.”`,
    daylight: `“The test ride's by day. With ${LIST} more parts. I'm not doing it in the dark. I've SEEN what's in the dark.”`,
    short: `“That isn't ${LIST} parts. I can count. Try the lockers, they were full of Kevin's stuff.”`,
    ready: "“Are those my parts? Put them on the bench. Walk INTO it. It's a bench, it won't bite.”",
    working: '“Not NOW. Do the zombies. I do the bike, you do the zombies.”',
    riding: "A clean bench, for once. She's out there on the gold line.",
    gone: "Nobody at the bench. Out on the road, somebody rides round and round, ringing. She's back later, to pack.",
  },
  PACKING: [
    "“Those are the small wrenches. Next are the OTHER small wrenches. Then the big ones. Don't wait up.”",
    "“I'm not stalling. This is a SYSTEM. I'm coming as soon as it's all packed. All of it.”",
  ],
  /** The grade, brought up again. */
  GRADED: { A: "“You gave it an A and you never checked the brakes. I think about that at night.”", 'A-': "“I'm putting brakes on. Then it isn't a minus any more. I'm just telling you. In case you have a pen.”", see: "“So I came to see you, and you just stood there. Was it the GOOD ‘see me’? You can blink.”" } satisfies Record<Grade, string>,
  /** Back in town with nothing in the bag, by the step you finished with her. `handed`: she got her parts, and that's as far as it went. */
  HOME: {
    1: 'Back in town with an empty bag, and a shopping list from Wren.',
    2: 'Back in town with an empty bag, but Wren got her overtime done. She had it handled.',
    3: "Back in town with an empty bag, but Wren's bike is finished, and so is your search for a mechanic.",
    handed: "Back in town with an empty bag, but Wren has her parts now. They're on the bench, in a neat row.",
  } as Record<number | 'handed', string>,
  LEAVE: { parcel: "You still have Wren's parts. They go back to camp with you.", busy: "Wren isn't done. She keeps the parts, and next time she only needs you to see it through." },
};

/** What's said about her on the school's card in town. */
export function onCard(t: Trip, night: boolean) {
  if (!t.wren) return null;
  if (t.wren > 2) return 'Wren is in there, packing her tools.';
  const due = night === (t.wren === 1);
  const job = t.wren === 1 ? 'her overtime' : 'the test ride';
  if (!due) return `Wren wants ${t.handed ? 'to get on with' : `${LIST} parts for`} ${job}, ${night ? 'by day' : 'after dark'}.`;
  if (t.handed) return `Wren has her parts. She only needs you there for ${job}.`;
  const { parts } = t.stash;
  return parts >= LIST ? `You're bringing Wren ${LIST} parts, for ${job}.` : `Wren needs ${LIST} parts for ${job}, and you have ${parts || 'none'}. There may be some in the lockers.`;
}

/** Wren, and anyone else, one bubble at a time. Closing the game halfway only means missing the rest. */
function speak(title: string, lines: Line[], night: boolean, onClose: () => void) {
  const rows: Record<Who, ReturnType<typeof talk>> = { wren: talk(WREN, night), moose: talk(MOOSE.person, night), cumin: talk(CUMIN.person, night) };
  const replies = el('div', { class: 'replies' });
  const todo = [...lines];
  let from = 0;
  const tooSoon = () => performance.now() - from < 300; // a double tap
  const next = () => {
    const now = todo.shift()!;
    const who = typeof now !== 'string' && 'who' in now ? now.who : 'wren';
    for (const id of Object.keys(rows) as Who[]) rows[id].row.hidden = id !== who;
    rows[who].say(typeof now === 'string' ? now : 'who' in now ? now.text : now.line);
    const asks = typeof now !== 'string' && 'replies' in now ? now.replies : [];
    replies.replaceChildren(...asks.map(({ say, pick, back }) => el('button', { class: 'reply', text: say, click: () => {
      if (tooSoon()) return;
      pick();
      todo.unshift(...back);
      next();
    } })));
    replies.hidden = !asks.length;
    go.hidden = !!asks.length;
    from = performance.now();
  };
  const go = button('Go on', () => {
    if (tooSoon()) return;
    if (todo.length) return next();
    close();
    onClose();
  });
  const close = panel(title, rows.wren.row, rows.moose.row, rows.cumin.row, replies, go);
  next();
}

/** You grade the bike. It's saved the moment you pick, and changes nothing but what she says. */
export function gradeHer(night: boolean, onClose: () => void, before: string[] = []) {
  const ask: Line = { line: RIDE.ASK, replies: (Object.keys(RIDE.SAY) as Grade[]).map((grade) => ({ say: RIDE.SAY[grade], pick: () => change({ grade }), back: [...RIDE.BACK[grade], RIDE.PACK] })) };
  speak('The class project', [...before, ask], night, () => {
    const grade = theTrip()!.grade!;
    itemCard({ ...RIDE.CARD, about: RIDE.CARD.about[grade], paint: (g, p) => paintGraded(g, p, MARKS[grade]) }, night, onClose);
  });
}

/** What she has to say once a visit is done, and its card. */
export function visit(step: 'met' | 'overtime' | 'ridden', r: Raid, onClose: () => void) {
  if (step === 'ridden') return gradeHer(r.night, onClose, RIDE.SAYS);
  if (step === 'overtime') return speak('Wren', OVERTIME.SAYS, r.night, () => itemCard(OVERTIME.CARD, r.night, onClose));
  const friend: Line[] = r.hound ? [{ who: 'cumin', text: MEET.CUMIN }] : r.pal ? [{ who: 'moose', text: MEET.MOOSE }] : [];
  speak('Somebody works here', [MEET.FIRST[blame(r)], ...MEET.REST, ...friend], r.night, () => itemCard(MEET.CARD, r.night, onClose));
}

/** For the list of what opens the road: by how far you've got with her, and then by the grade. */
export function wrenHint(t: Trip) {
  if (t.wren === 1) return t.handed ? "Wren, at the school. She has her parts. Go by night, and see it through." : `Wren, at the school. She isn't lost. Bring her ${LIST} parts, by night.`;
  if (t.wren === 2) return t.handed ? 'Wren has all she needs. Go by day, for the test ride.' : `Wren wants ${LIST} more parts for her bike, by day.`;
  return { A: 'Wren. The bike got an A, and she says you marked it too fast.', 'A-': 'Wren. She would like a word about the minus.', see: 'Wren. She came to see you about “See me”. Four times.', none: 'Wren. Her bike is done, and still waits for a grade.' }[t.grade ?? 'none'];
}
