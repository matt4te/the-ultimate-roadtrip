// What Wren says, and the panels for her three visits. The rules are in src/rules/wren.ts, how she looks in src/wren-art.ts.
// At your camp she's a friend, and the mechanic: openWren(). What you talk about there is in src/talks/wren.ts. All the words are first drafts. She's 16, good at this, and a bit insufferable about it. She never needed rescuing.
import { converse, type Line } from './converse.ts';
import { CUMIN } from './cumin.ts';
import { openFriend, type FriendLook } from './friends.ts';
import { itemCard, type Item } from './item-card.ts';
import { MOOSE } from './moose.ts';
import type { Person } from './people.ts';
import { pickMenu } from './pick-menu.ts';
import { fit, FITTINGS, fittingsOf, fittingState, type Fitting } from './rules/bike.ts';
import { HEARD, holds } from './rules/calls.ts';
import { isNight } from './rules/camp.ts';
import { isReady } from './rules/friends.ts';
import type { Raid } from './rules/raid.ts';
import { blame, KEEP_OFF, LIST, RIDDEN, WORK, type Grade } from './rules/wren.ts';
import { canBuildStill } from './rules/still.ts';
import { canBuildSuv, SOLAR_PARTS, SOLAR_SCRAP } from './rules/suv.ts';
import type { Trip } from './rules/trip.ts';
import { change, saveTrip, theTrip } from './save.ts';
import { FED, LEVELS, STORIES, TALKS } from './talks/wren.ts';
import { campNow, lookOf } from './towns/index.ts';
import { FITTING_CARDS } from './towns/astoria-art.ts';
import { paintGraded, paintList, paintMark, paintOvertime, paintWrenUp, WREN_CARDS } from './wren-art.ts';

export const WREN: Person = { name: 'Wren', paint: paintWrenUp };

type Who = 'wren' | 'moose' | 'cumin';
type Said = Line<Who>;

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
    note: "You've found a mechanic. She'll be at your camp, with her tools. There are a lot of them",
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
    gone: "Nobody at the bench. Out on the road, somebody rides round and round, ringing. She'll find your camp by herself.",
    moved: 'An empty bench, swept clean. There is a note: “Moved out. The traps stay. They live here.”',
  },
  /** Back in town with nothing in the bag, by the step you finished with her. `handed`: she got her parts, and that's as far as it went. */
  HOME: {
    1: 'Back in town with an empty bag, and a shopping list from Wren.',
    2: 'Back in town with an empty bag, but Wren got her overtime done. She had it handled.',
    3: "Back in town with an empty bag, but Wren's bike is finished, and so is your search for a mechanic.",
    handed: "Back in town with an empty bag, but Wren has her parts now. They're on the bench, in a neat row.",
  } as Record<number | 'handed', string>,
  LEAVE: { parcel: "You still have Wren's parts. They go back to camp with you.", busy: "Wren isn't done. She keeps the parts, and next time she only needs you to see it through." },
};

/** At your camp, where she works on the car. Everyday lines come in turn, by day and by night. */
export const AT_CAMP = {
  HERE: "Wren has moved in, with all her tools. ALL of them. And the radio's crackling: Dad has something to say.",
  /** The grade, brought up again. */
  GRADED: { A: "“You gave it an A and you never checked the brakes. I think about that at night.”", 'A-': "“I'm putting brakes on. Then it isn't a minus any more. I'm just telling you. In case you have a pen.”", see: "“So I came to see you, and you just stood there. Was it the GOOD ‘see me’? You can blink.”" } satisfies Record<Grade, string>,
  DAY: [
    "“Don't lean on that. Or that. I sorted your whole camp, by the way. The forks are with the small wrenches now.”",
    "“Your car makes a noise. It makes SEVERAL noises. I've named them. That one's Kevin.”",
    "“Moose sat on my toolbox for an hour. He didn't say anything. I didn't say anything. Best talk I've had all year.”",
  ],
  NIGHT: [
    "“I'm just sitting where I can see the gap in the hedge. It's a good spot, that's all.”",
    "“At the school something always creaked at night. I knew all the creaks. ...I'm fine. Go to bed.”",
  ],
  /** Once you've heard Dad ask whether she eats. */
  DAD: "“I ate SITTING DOWN. Tell your dad. Tell him it was beans, and I didn't like it any better.”",
  FINISHED: "“There's nothing left to fix. I checked. I checked it again. ...I could make the horn louder?”",
  SHORT: ["But I need more parts than that. I counted. Twice, to be nice.”", "Bring me the parts first. Try the school. You know where the lockers are.”"],
  FITS: {
    sidecar: {
      offer: "“We bolt my bike to your car, and I ride up top. So really, your car is the SIDECAR. Think about it.”",
      already: "“It's on. You can check the bolts. I did, four times. Look, don't touch.”",
      said: "“Done. That's never coming off. I used ALL the bolts. Don't ask where I got the last three.”",
      about: "Her tall bike, bolted to your side of the car. She rides up there, higher than the roof. Moose looked up, she looked down, and they nodded.",
      note: 'Wren rides along from now on. That was the work the car needed for the road out',
      paint: WREN_CARDS.sidecar,
    },
    solar: {
      offer: "“Panel on my bike, bike on your car, sun on the panel. It's a very short drawing. I drew it anyway.”",
      short: `But it takes ${SOLAR_PARTS} parts AND ${SOLAR_SCRAP} scrap. That farm is ALL scrap.”`,
      already: "“It's on, and it's charging. You can look. Not from THERE, you're making shade.”",
      said: "“It's at a hundred percent. I've never had a hundred percent of ANYTHING. Nobody touch it.”",
      about: "Her sidecar, with the panel up behind the saddle. She says it's the only passenger who does any work. Everybody looked at Moose.",
      note: 'It keeps the new car charged, for good. Wren already has the key in her hand',
      paint: WREN_CARDS.solar,
    },
    helmet: {
      offer: "“A bike helmet, for the dog. He runs at things with his HEAD. It has holes for the ears. I measured.”",
      already: "“He's wearing it. He asked if he can sleep in it. I said he HAS to.”",
      said: "“It fits. He licked me the whole time I did the strap. He licked the strap, too. It's fine. It's a tested strap.”",
      about: "“It's a hat for RUNNING! It goes where I go! Is it still there? ...It's STILL THERE! This is the pARFect hat!”",
      note: "Cumin wears it from now on, and you're quite a bit closer",
      paint: WREN_CARDS.helmet,
    },
    rack: {
      offer: "“A roof rack. A car should have an upstairs. Also, the spare wrenches need somewhere to live.”",
      already: "“You've got a rack. I checked the knots, and did some of them again. You don't have to say thank you.”",
      said: "“There. The spare wrenches go up there. And the spare SPARE wrenches. You get the corner.”",
      about: 'A suitcase, a crate and a spare tire, tied down with more knots than it takes. Every knot has a label.',
      note: '3 parts ride along to the next town, instead of turning into scrap',
      paint: FITTING_CARDS.rack,
    },
  } satisfies Partial<Record<Fitting, { offer: string; /** Instead of the town's usual line when you can't pay, if it takes more than parts. */ short?: string; already: string; said: string; about: string; note: string; paint: Item['paint'] }>>,
};

/** What's said about her on the school's card in town. */
export function onCard(t: Trip, night: boolean) {
  if (!t.wren) return null;
  if (t.wren === RIDDEN) return 'Wren has moved out, and her traps have not.';
  const due = night === (t.wren === 1);
  const job = t.wren === 1 ? 'her overtime' : 'the test ride';
  if (!due) return `Wren wants ${t.handed ? 'to get on with' : `${LIST} parts for`} ${job}, ${night ? 'by day' : 'after dark'}.`;
  if (t.handed) return `Wren has her parts. She only needs you there for ${job}.`;
  const { parts } = t.stash;
  return parts >= LIST ? `You're bringing Wren ${LIST} parts, for ${job}.` : `Wren needs ${LIST} parts for ${job}, and you have ${parts || 'none'}. There may be some in the lockers.`;
}

/** Wren, and anyone else, one bubble at a time. Closing the game halfway only means missing the rest. */
export const speak = (title: string, lines: readonly Said[], night: boolean, onClose: () => void, last?: string) => converse<Who>(title, { wren: WREN, moose: MOOSE.person, cumin: CUMIN.person }, lines, night, onClose, last);

/** You grade the bike. It's saved the moment you pick, and changes nothing but what she says. `here`: she's at your camp already. */
export function gradeHer(night: boolean, onClose: () => void, before: string[] = [], here = false) {
  const ask: Said = { line: RIDE.ASK, replies: (Object.keys(RIDE.SAY) as Grade[]).map((grade) => ({ say: RIDE.SAY[grade], pick: () => change({ grade }), back: here ? RIDE.BACK[grade] : [...RIDE.BACK[grade], RIDE.PACK] })) };
  speak('The class project', [...before, ask], night, () => {
    const grade = theTrip()!.grade!;
    itemCard({ ...RIDE.CARD, about: RIDE.CARD.about[grade], paint: (g, p) => paintGraded(g, p, MARKS[grade]), ...(here ? { note: "You've found a mechanic, and she has moved in" } : {}) }, night, onClose);
  });
}

/** What she has to say once a visit is done, and its card. */
export function visit(step: 'met' | 'overtime' | 'ridden', r: Raid, onClose: () => void) {
  if (step === 'ridden') return gradeHer(r.night, onClose, RIDE.SAYS);
  if (step === 'overtime') return speak('Wren', OVERTIME.SAYS, r.night, () => itemCard(OVERTIME.CARD, r.night, onClose));
  const friend: Said[] = r.hound ? [{ who: 'cumin', text: MEET.CUMIN }] : r.pal ? [{ who: 'moose', text: MEET.MOOSE }] : [];
  speak('Somebody works here', [MEET.FIRST[blame(r)], ...MEET.REST, ...friend], r.night, () => itemCard(MEET.CARD, r.night, onClose));
}

/** For the list of what opens the road: by how far you've got with her, and then by the grade. */
export function wrenHint(t: Trip) {
  if (t.wren === 1) return t.handed ? "Wren, at the school. She has her parts. Go by night, and see it through." : `Wren, at the school. She isn't lost. Bring her ${LIST} parts, by night.`;
  if (t.wren === 2) return t.handed ? 'Wren has all she needs. Go by day, for the test ride.' : `Wren wants ${LIST} more parts for her bike, by day.`;
  return { A: 'Wren. The bike got an A, and she says you marked it too fast.', 'A-': 'Wren. She would like a word about the minus.', see: 'Wren. She came to see you about “See me”. Four times.', none: 'Wren. Her bike is done, and still waits for a grade.' }[t.grade ?? 'none'];
}

// ---- At camp ----
/** What she's like to talk to, for the panel. What you talk about is in src/talks/wren.ts. */
const FRIEND: FriendLook = {
  person: WREN,
  levels: LEVELS,
  talks: TALKS,
  stories: STORIES,
  fed: FED,
  snack: 'A plate of food',
  mark: paintMark,
  cards: {
    2: {
      name: 'Hold the flashlight',
      about: "You held it for an hour. She says your aim is “improving”. Then she counted the wrenches again. Forty-seven.",
      note: 'Some mornings and evenings, she may leave you a bit of scrap',
      paint: WREN_CARDS.flashlight,
    },
    3: {
      name: 'Borrow a wrench',
      about: "It says WREN on this side. It says WREN on the other side. She watched you put it in your pocket, and then she watched the pocket.",
      note: 'Now and then she may leave you a gadget she was “only testing”',
      paint: WREN_CARDS.wrench,
    },
  },
};

type Buildable = keyof typeof AT_CAMP.FITS;
/** What she can add to the car here, or has. */
const herJobs = (t: Trip) => fittingsOf(t).filter((id): id is Buildable => id in AT_CAMP.FITS);
const workLeft = (t: Trip) => herJobs(t).some((id) => !t.fitted.includes(id));
/** You have what it takes for the one thing the road needs: the sidecar in Portland, and the panel on it in Burns. */
const roadJob = (t: Trip) => fittingsOf(t).find((id) => (id === 'sidecar' || id === 'solar') && fittingState(t, id) === 'ready');
/** She has something for you: her bike still has no grade, you have the parts for the sidecar, or she has a story to tell. Or for the kettle or the new car, which Camp.ts opens. */
export const wantsYou = (t: Trip) => t.wren === RIDDEN && !holds(t, 'canoe') && (!t.grade || !!roadJob(t) || canBuildStill(t) || canBuildSuv(t) || isReady(t, 'wren'));

/** Her everyday lines, in turn: by the day, and by how often you've been (`nth`). */
export function everyday(t: Trip, nth: number) {
  const night = isNight(t.half);
  const { day, night: late } = campNow(t)?.wren ?? lookOf(t).camp.wren ?? { day: AT_CAMP.DAY, night: AT_CAMP.NIGHT };
  const lines = [...(t.grade ? [AT_CAMP.GRADED[t.grade]] : []), ...(night ? late : day), ...(t.calls.wren === HEARD ? [AT_CAMP.DAD] : []), ...(herJobs(t).length && !workLeft(t) ? [AT_CAMP.FINISHED] : [])];
  return lines[(Math.floor(t.half / 2) + nth) % lines.length];
}

let offered = -1; // the half-day she last brought up the sidecar, or the panel for it, by herself

/** Walking up to her at camp: you talk, with a button for work on the car while there's any. Before that comes her bike's grade, and then the sidecar, once each half-day.
 *  `nth`: how often you've been. `onFit` gets what she built and what she says about it, once its card is closed. `onTalk`: something changed between you. */
export function openWren(nth: number, { onFit, onGrade, onTalk }: { onFit: (id: Fitting, said: string) => void; onGrade: () => void; onTalk: () => void }) {
  const t = theTrip()!;
  if (!t.grade) return gradeHer(isNight(t.half), onGrade, [], true);
  if (roadJob(t) && offered !== t.half) {
    offered = t.half;
    return openWork(nth, onFit, () => {});
  }
  openFriend('wren', FRIEND, everyday(t, nth), onTalk, workLeft(t) ? { text: 'Work on the car', open: (changed) => openWork(nth, onFit, changed ? onTalk : () => {}) } : undefined);
}

/** The menu of what she can add to the car. */
function openWork(nth: number, onFit: (id: Fitting, said: string) => void, onLeave: () => void) {
  const t = theTrip()!;
  const night = isNight(t.half);
  const ids = herJobs(t);
  const states = ids.map((id) => fittingState(t, id));
  const { short } = lookOf(t).camp.wren ?? { short: AT_CAMP.SHORT };
  const count = (n: number) => `${n} ${n === 1 ? 'part' : 'parts'}`;
  const scrap = ids.some((id) => FITTINGS[id].scrap && !t.fitted.includes(id));
  pickMenu(WREN, `You have ${count(t.stash.parts)}${scrap ? ` · ${t.stash.scrap} scrap` : ''}`, ids.map((id, i) => {
    const { offer, already, said, about, note, paint, ...rest } = AT_CAMP.FITS[id];
    const { parts, scrap } = FITTINGS[id];
    const tooFew = 'short' in rest ? rest.short : short[nth % short.length];
    const state = states[i];
    return {
      name: FITTINGS[id].name,
      price: state === 'done' ? 'Done' : `${count(parts)}${scrap ? ` · ${scrap} scrap` : ''}`,
      line: state === 'done' ? already : state === 'short' ? `${offer.slice(0, -1)} ${tooFew}` : offer,
      paint,
      action: { done: 'Already done', short: t.stash.parts < parts ? 'Not enough parts' : 'Not enough scrap', ready: id === 'helmet' ? 'Make it' : 'Build it' }[state],
      buy: state === 'ready' ? () => {
        const got = fit(theTrip()!, id);
        if (!got) return;
        saveTrip(got);
        itemCard({ name: FITTINGS[id].name, about, note, paint }, night, () => onFit(id, `Wren: ${said}`));
      } : null,
    };
  }), Math.max(0, states.findIndex((s) => s !== 'done')), { night, onLeave });
}
