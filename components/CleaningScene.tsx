import React, { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/*
 * One person clears up records that were saved many times over: gasps at the heap, carries an armful to the CRM screen, finds
 * they are all the same, joins them into one and drops it into the database, whose windows light up. Four trips; the heap really
 * shrinks, she gets tired, rests on the bean bag with chai, naps and cheers. Same person, walk, colours and ground line as the
 * "HRMS has moved" page. Everything drawn is a function of the time, nothing else.
 */
type Point = [number, number];
type Job = 'gasp' | 'pick' | 'walk' | 'place' | 'think' | 'join' | 'take' | 'drop' | 'cheer' | 'coffee' | 'nap';
interface Step { job: Job; secs: number; start: number; from: number; to: number; face: 1 | -1; trip: number; load: number }

/** Where things stand on the ground line; a phone gets a shorter one */
const WIDE = { w: 1300, heap: 170, screen: 610, screenW: 240, bag: 915, db: 200 };
const NARROW = { w: 860, heap: 160, screen: 455, screenW: 190, bag: 615, db: 130 };
type Layout = typeof WIDE;

const NAVY = '#172554', BLUE = '#2563eb', DARK_BLUE = '#1d4ed8', GREY = '#cdd3e0', YELLOW = '#fde3a7', GREEN = '#2f9e6f';
const PAIRS = [['A', '#fbd27a'], ['B', '#f59074'], ['C', '#93cbad'], ['D', '#a9c1f7']] as const;
/** Same "random" number every time, from -1 to 1 */
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
/** The heap, bottom row first; taking sheets away makes it lower, not full of holes */
const MOUND: [number, number][] = [11, 10, 9, 7, 6, 4, 1].flatMap((count, row) => Array.from({ length: count }, (_, j): [number, number] => [(j - (count - 1) / 2) * 24, -30 - row * 23]));
const SHEETS = MOUND.map((_, id) => ({ id, pair: (id * 3 + Math.floor(id / 5)) % 4, dx: rnd(id) * 9, dy: rnd(id + 60) * 6, turn: rnd(id + 120) * (id % 7 === 0 ? 95 : 38), folder: false }));
/** Fat files leaning in the heap: place from the middle, turn, pair */
const FOLDERS = ([[-128, -66, -26], [-66, -132, -9], [8, -176, 7], [78, -128, 15], [132, -56, 33], [-28, -86, -48], [52, -70, 66], [-104, -44, 86]] as const)
  .map(([dx, dy, turn], i) => ({ id: 100 + i, pair: (i + 3) % 4, dx, dy, turn, folder: true }));
/** What is left to carry before trip n, and where each sheet lies then */
const SLOT = PAIRS.map((_, n) => new Map(SHEETS.filter((q) => q.pair >= n).map((q, i) => [q.id, i])));
const restingAt = (heap: number, q: (typeof SHEETS)[number], n: number): Point => {
  if (q.folder) return [heap + q.dx, q.dy * (1 - 0.16 * n)];
  const [x, y] = MOUND[SLOT[Math.min(n, 3)].get(q.id) ?? 0];
  return [heap + x + q.dx, y + q.dy];
};

const S = 1.25; // how big she is
const SPEED = [150, 140, 122, 112]; // slower every trip
const TIRED = [0, 2, 5, 7]; // and more bent
const DB_TOP = -262;
const SLOT_Y = -222;
const SIT_HIP = -62;
const RAIN = 2.4; // seconds in which the next heap lands, at the end of a round

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** 0 to 1, soft at both ends, from second a to second b */
const ramp = (s: number, a: number, b: number) => { const u = clamp((s - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const mixP = (a: Point, b: Point, u: number): Point => [mix(a[0], b[0], u), mix(a[1], b[1], u)];

const spots = (L: Layout) => ({ pile: L.heap + 196, screen: L.screen - L.screenW / 2 - 24, bag: L.bag, db: L.w - L.db - 80 });

function plan(L: Layout) {
  const at = spots(L);
  const steps: Step[] = [];
  let start = 0;
  const add = (job: Job, secs: number, from: number, to: number, trip: number, load = 0, face: 1 | -1 = 1) => {
    steps.push({ job, secs, start, from, to, face, trip, load });
    start += secs;
  };
  const walk = (from: number, to: number, trip: number, load = 0) => add('walk', Math.abs(to - from) / SPEED[trip] + 0.3, from, to, trip, load, to > from ? 1 : -1);
  add('gasp', 2.2, at.pile, at.pile, 0, 0, -1);
  PAIRS.forEach((_, trip) => {
    add('pick', 3.4, at.pile, at.pile, trip, 0, -1);
    walk(at.pile, at.screen, trip, 2);
    add('place', 2, at.screen, at.screen, trip);
    add('think', 3, at.screen, at.screen, trip);
    add('join', 1.5, at.screen, at.screen, trip);
    add('take', 0.6, at.screen, at.screen, trip);
    walk(at.screen, at.db, trip, 1);
    add('drop', 1.7, at.db, at.db, trip);
    if (trip === 3) add('cheer', 2.6, at.db, at.db, trip);
    if (trip) {
      walk(at.db, at.bag, trip);
      add(trip === 2 ? 'nap' : 'coffee', trip === 2 ? 9 : 8, at.bag, at.bag, trip, 0, -1);
      walk(at.bag, at.pile, trip);
    } else walk(at.db, at.pile, trip);
  });
  return { steps, total: start };
}

// ---- The person: everything relative to the hip, facing right --------------------------------------------------------------
interface Pose { front: [Point, Point]; back: [Point, Point]; head: number; lean: number }
const CARRY: [Point, Point] = [[4, -22], [46, -14]];
const UP: [Point, Point] = [[23, -60], [55, -82]];
const CHIN: [Point, Point] = [[21, -31], [15, -70]];
const HIGH: [Point, Point] = [[22, -66], [36, -100]];
const CUP: [Point, Point] = [[14, -28], [48, -12]];
const HEAD_HOLD: [Point, Point] = [[30, -60], [8, -104]];
const STRETCH: [Point, Point] = [[18, -82], [10, -124]];
const SIP: [Point, Point] = [[24, -43], [23, -74]];
const mixArm = (a: [Point, Point], b: [Point, Point], u: number): [Point, Point] => [mixP(a[0], b[0], u), mixP(a[1], b[1], u)];
const hang = (angle: number): [Point, Point] => {
  const elbow: Point = [-3 + 29 * Math.sin(angle), -50 + 29 * Math.cos(angle)];
  return [elbow, [elbow[0] + 34 * Math.sin(angle + 0.35), elbow[1] + 34 * Math.cos(angle + 0.35)]];
};

/** 0 standing, 1 sunk into the bean bag */
const sitting = (step: Step, s: number) => (step.job === 'coffee' || step.job === 'nap' ? ramp(s, 0, 0.8) - ramp(s, step.secs - 0.8, step.secs) : 0);

function poseOf(step: Step, s: number, swing: number): Pose {
  const tired = TIRED[step.trip];
  const p: Pose = { front: hang(swing), back: hang(-swing), head: tired, lean: tired };
  if (step.load) return { ...p, front: CARRY, back: CARRY, lean: tired * 0.6 - 3 };
  switch (step.job) {
    case 'gasp': { const up = ramp(s, 0.2, 0.55) - ramp(s, 1.7, 2.1); return { ...p, front: mixArm(hang(0), HEAD_HOLD, up), back: mixArm(hang(0), HEAD_HOLD, up), head: -9 * up, lean: -8 * up }; }
    case 'pick': {
      const busy = ramp(s, 0, 0.3) - ramp(s, step.secs - 0.5, step.secs - 0.1);
      const grab = busy * (0.5 + 0.5 * Math.sin(s * 11));
      return { ...p, front: mixArm(CARRY, [[22, -36], [60, -40]], grab), back: CARRY, lean: tired + busy * 7, head: 7 };
    }
    case 'place': return { ...p, front: mixArm(CARRY, UP, ramp(s, 0, 0.3)), back: mixArm(CARRY, hang(0), ramp(s, 1.3, 1.8)), head: -5 };
    case 'think': {
      const got = ramp(s, 1.9, 2.15);
      return { ...p, front: mixArm(CHIN, [[20, -64], [30, -112]], got), back: hang(0.15), head: mix(8 * Math.sin(s * 2.2) - 4, -10, got), lean: tired - 2 };
    }
    case 'join': { const push = ramp(s, 0.05, 0.4); return { ...p, front: mixArm(UP, [[28, -57], [66, -78]], push), head: -4, lean: tired + push * 7 }; }
    case 'take': return { ...p, front: mixArm(UP, CARRY, ramp(s, 0.1, 0.6)), back: mixArm(hang(0), CARRY, ramp(s, 0.2, 0.6)) };
    case 'drop': return { ...p, front: mixArm(mixArm(CARRY, HIGH, ramp(s, 0.1, 0.45)), hang(0), ramp(s, 1.1, 1.6)), back: mixArm(CARRY, hang(0), ramp(s, 0.3, 0.8)), head: -10 * (ramp(s, 0.2, 0.5) - ramp(s, 1.2, 1.6)), lean: tired - 5 * (ramp(s, 0.2, 0.5) - ramp(s, 1.2, 1.6)) };
    case 'cheer': { const up = ramp(s, 0, 0.3) - ramp(s, 2.2, 2.6); return { ...p, front: mixArm(hang(0), [[16, -80], [28, -116]], up), back: mixArm(hang(0), [[-20, -78], [-28, -114]], up), head: -8 * up, lean: 0 }; }
    case 'coffee': {
      const sip = clamp(ramp(s, 1.2, 1.8) - ramp(s, 2.9, 3.4) + ramp(s, 5.6, 6.1) - ramp(s, 6.8, 7.2));
      const think = ramp(s, 3.6, 4) - ramp(s, 5.2, 5.6);
      const holding = ramp(s, 0.7, 1.1) - ramp(s, 7.1, 7.5);
      return { ...p, front: mixArm(mixArm(hang(0), CUP, holding), SIP, sip), back: mixArm(hang(0.5), CHIN, think), head: -13 * sip - 6 * think + 4 * Math.sin(s * 1.6) * think, lean: -20 * sitting(step, s) - 3 * sip };
    }
    case 'nap': {
      const yawn = ramp(s, 0.8, 1.4) - ramp(s, 2.2, 2.7);
      const asleep = ramp(s, 2.7, 3.6) - ramp(s, 6.8, 7);
      const rest: [Point, Point] = [[14, -18], [34, -6]];
      return { ...p, front: mixArm(mixArm(hang(0), rest, sitting(step, s)), STRETCH, yawn), back: mixArm(mixArm(hang(0), rest, sitting(step, s)), [[-16, -80], [-20, -122]], yawn), head: -12 * yawn + asleep * (20 + 5 * Math.sin(s * 2)), lean: sitting(step, s) * (-24 + 6 * asleep) - 5 * yawn };
    }
    default: return p;
  }
}

/** How she feels */
type Eyes = 'open' | 'wide' | 'half' | 'shut' | 'happy';
type Mouth = 'calm' | 'smile' | 'grin' | 'oh' | 'hmm' | 'sad';
interface Mood { eyes: Eyes; mouth: Mouth; brow: keyof typeof BROWS; mark?: '!' | '?' | 'idea' | 'z' | 'spark' | 'dots'; sweat?: boolean }
const BROWS = { flat: 'M7 -97 Q12 -99 17 -97', up: 'M7 -101 Q12 -105 17 -101', worry: 'M7 -96 L17 -102', focus: 'M7 -101 L17 -96' };
const MOUTHS: Record<Mouth, string> = { calm: 'M9 -79 Q13 -78 17 -80', smile: 'M8 -82 Q12 -75 18 -82', grin: 'M7 -83 Q12 -70 19 -83 Z', oh: 'M13 -84 q4.5 0 4.5 4.5 q0 5 -4.5 5 q-4.5 0 -4.5 -5 q0 -4.5 4.5 -4.5Z', hmm: 'M9 -78 Q12 -82 17 -78', sad: 'M8 -76 Q13 -84 18 -76' };

function moodOf(step: Step, s: number): Mood {
  const worn = step.trip >= 2;
  switch (step.job) {
    case 'gasp': return { eyes: 'wide', mouth: 'oh', brow: 'up', mark: s > 0.3 ? '!' : undefined };
    case 'pick': return { eyes: 'open', mouth: worn ? 'sad' : 'calm', brow: 'focus', sweat: worn };
    case 'walk': return step.load ? { eyes: worn ? 'half' : 'open', mouth: worn ? 'sad' : 'smile', brow: worn ? 'worry' : 'flat', sweat: worn } : { eyes: worn ? 'half' : 'happy', mouth: worn ? 'hmm' : 'smile', brow: 'flat', sweat: step.trip === 3 };
    case 'think': return s < 1.9 ? { eyes: 'open', mouth: 'hmm', brow: 'up', mark: '?' } : { eyes: 'wide', mouth: 'grin', brow: 'up', mark: 'idea' };
    case 'join': return s < 0.45 ? { eyes: 'open', mouth: 'calm', brow: 'focus' } : { eyes: 'happy', mouth: 'grin', brow: 'up', mark: 'spark' };
    case 'drop': return s < 1.1 ? { eyes: 'open', mouth: 'oh', brow: 'up' } : { eyes: 'happy', mouth: 'grin', brow: 'up', mark: 'spark' };
    case 'cheer': return { eyes: 'happy', mouth: 'grin', brow: 'up', mark: 'spark' };
    case 'coffee': return (s > 1.5 && s < 3.1) || (s > 5.9 && s < 7) ? { eyes: 'happy', mouth: 'calm', brow: 'up' } : s > 3.8 && s < 5.4 ? { eyes: 'open', mouth: 'hmm', brow: 'up', mark: 'dots' } : { eyes: 'happy', mouth: 'smile', brow: 'flat' };
    case 'nap': return s < 2.6 ? { eyes: 'shut', mouth: s > 0.9 ? 'oh' : 'sad', brow: 'worry' } : s < 6.9 ? { eyes: 'shut', mouth: 'calm', brow: 'flat', mark: 'z' } : s < 8 ? { eyes: 'wide', mouth: 'oh', brow: 'up', mark: '!' } : { eyes: 'open', mouth: 'smile', brow: 'focus' };
    default: return { eyes: 'open', mouth: 'smile', brow: 'flat' };
  }
}

const Face: React.FC<{ mood: Mood; blink: boolean }> = ({ mood, blink }) => {
  const eyes = blink && mood.eyes === 'open' ? 'shut' : mood.eyes;
  const open = mood.mouth === 'grin' || mood.mouth === 'oh';
  return (
    <>
      <ellipse cx={8} cy={-83} rx={4.5} ry={3} fill="#e8705a" opacity={mood.eyes === 'happy' ? 0.75 : 0.4} />
      {eyes === 'wide' && <circle cx={12} cy={-90} r={4.6} fill="#fff" />}
      {(eyes === 'open' || eyes === 'wide' || eyes === 'half') && <circle cx={12.5} cy={-90} r={2.5} fill="#241a22" />}
      {eyes === 'half' && <path d="M8 -92 H17" stroke="#241a22" strokeWidth={2} strokeLinecap="round" />}
      {eyes === 'shut' && <path d="M9 -90 q3.5 3.5 7 0" {...LIMB} stroke="#241a22" strokeWidth={2} />}
      {eyes === 'happy' && <path d="M9 -89 q3.5 -5 7 0" {...LIMB} stroke="#241a22" strokeWidth={2.2} />}
      <path d={BROWS[mood.brow]} {...LIMB} stroke="#241a22" strokeWidth={2.4} />
      <path d={MOUTHS[mood.mouth]} {...LIMB} stroke="#5c2018" strokeWidth={2} fill={open ? '#5c2018' : 'none'} />
      {mood.mouth === 'grin' && <path d="M9 -81.5 Q13 -79 17 -81.5" {...LIMB} stroke="#fff" strokeWidth={1.8} />}
    </>
  );
};

/** The little signs over her head: surprise, question, idea, sleep, joy */
const Mark: React.FC<{ mark: NonNullable<Mood['mark']>; x: number; y: number; s: number; t: number }> = ({ mark, x, y, s, t }) => {
  const bob = Math.sin(t * 5) * 3;
  return (
    <g transform={`translate(${round(x)} ${round(y + bob)})`} textAnchor="middle" fontWeight={700}>
      {mark === '!' && <text fontSize={52} fill="#ef5a3c">!</text>}
      {mark === '?' && <><text x={-10} fontSize={46} fill={BLUE}>?</text><text x={18} y={-14} fontSize={28} fill={BLUE} opacity={0.6}>?</text></>}
      {mark === 'idea' && <g transform="translate(0 -16)"><path d="M0 -34 V-26 M-28 -22 l7 5 M28 -22 l-7 5 M-32 4 h9 M32 4 h-9" {...LIMB} stroke="#f2a81d" strokeWidth={4} /><path d="M-8 14 Q-17 8 -17 -3 A17 17 0 0 1 17 -3 Q17 8 8 14Z" fill="#ffd84d" /><path d="M-7 19 h14 M-5 25 h10" {...LIMB} stroke={NAVY} strokeWidth={4} /></g>}
      {mark === 'dots' && [-16, 0, 16].map((dx, n) => <circle key={dx} cx={dx} cy={-6} r={5} fill={NAVY} opacity={(t * 3) % 3 >= n ? 0.85 : 0.2} />)}
      {mark === 'z' && [0, 1, 2].map((n) => { const u = (t * 0.6 + n / 3) % 1; return <text key={n} x={u * 46} y={-u * 58 + 8} fontSize={18 + u * 22} fill={BLUE} opacity={round(Math.sin(u * Math.PI))}>z</text>; })}
      {mark === 'spark' && [[-44, 6, 0], [40, -14, 0.33], [6, -40, 0.66]].map(([dx, dy, lag]) => { const u = (s * 1.3 + lag) % 1; return <path key={dx} transform={`translate(${dx} ${dy}) scale(${round(Math.sin(u * Math.PI))})`} d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="#f2a81d" />; })}
    </g>
  );
};

/** A fat file with papers sticking out */
const Folder: React.FC<{ pair: number; x: number; y: number; turn?: number; scale?: number }> = ({ pair, x, y, turn = 0, scale = 1 }) => (
  <g transform={`translate(${round(x)} ${round(y)}) rotate(${round(turn)}) scale(${round(scale)})`}>
    <path d="M-42 -52 H-10 L-2 -62 H26 L32 -52 H42 V56 H-42Z" fill="#c99a5b" />
    <path d="M-34 -58 L30 -66 L36 40 L-28 46Z" fill="#fff" stroke="#d5dbea" />
    <path d="M-22 -44 H18 M-20 -34 H22" stroke="#aab3c7" strokeWidth={3} />
    <path d="M-44 -34 H44 L40 58 H-40Z" fill="#e0b473" stroke="#f7f8fb" strokeWidth={2} />
    <rect x={-24} y={-16} width={48} height={34} rx={3} fill={PAIRS[pair][1]} /><text y={10} textAnchor="middle" fontSize={26} fontWeight={600} fill={NAVY}>{PAIRS[pair][0]}</text>
  </g>
);

/** Knee, foot and shin of both legs. Feet stay put on the ground because the swing follows the distance walked. */
function legsOf(walked: number, swing: number) {
  const stride = 100;
  const reach = Math.asin(stride / 352);
  return [0, 1].map((n) => {
    const a = (walked / stride) * Math.PI * 2 + 0.6 + n * Math.PI;
    const thigh = reach * Math.sin(a) * swing;
    const shin = thigh - (0.06 + reach * 1.7 * Math.max(0, Math.cos(a))) * swing;
    const knee: Point = [45 * Math.sin(thigh), 45 * Math.cos(thigh)];
    return { knee, foot: [knee[0] + 43 * Math.sin(shin), knee[1] + 43 * Math.cos(shin)] as Point, shin, a };
  });
}

const round = (n: number) => Math.round(n * 100) / 100;
const pts = (...points: Point[]) => points.map((q) => q.map(round).join(',')).join(' ');
const LIMB = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const Arm: React.FC<{ arm: [Point, Point]; color: string; skin: string }> = ({ arm, color, skin }) => (
  <><polyline points={pts([-3, -50], ...arm)} {...LIMB} stroke={color} strokeWidth={13} /><circle cx={round(arm[1][0])} cy={round(arm[1][1])} r={6.5} fill={skin} /></>
);

/** One saved record; two copies have the same letter and colour */
const Card: React.FC<{ pair: number; x: number; y: number; turn?: number; scale?: number; tick?: number }> = ({ pair, x, y, turn = 0, scale = 1, tick = 0 }) => (
  <g transform={`translate(${round(x)} ${round(y)}) rotate(${round(turn)}) scale(${round(scale)})`}>
    <rect x={-27} y={-34} width={54} height={68} rx={3} fill={PAIRS[pair][1]} stroke="#f7f8fb" strokeWidth={2} />
    <text y={2} textAnchor="middle" fontSize={30} fontWeight={600} fill={NAVY}>{PAIRS[pair][0]}</text>
    <path d="M-15 14 H15 M-15 23 H6" stroke={NAVY} strokeWidth={4} opacity={0.55} />
    {tick > 0 && <g transform={`translate(24 -31) scale(${round(tick)})`}><circle r={14} fill={GREEN} /><path d="M-6 0 l4.5 5 l8 -10" {...LIMB} stroke="#fff" strokeWidth={4} /></g>}
  </g>
);

const Scene: React.FC<{ t: number; L: Layout; steps: Step[]; total: number }> = ({ t, L, steps, total }) => {
  const i = Math.max(0, steps.findIndex((q) => t < q.start + q.secs));
  const step = steps[i];
  const last = steps[(i + steps.length - 1) % steps.length];
  const s = t - step.start;
  const { job, trip } = step;

  // Where she is, and how she stands
  const r = 0.3 / step.secs; // speeds up and slows down for 0.3 s
  const u = s / step.secs;
  const gone = u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - ((1 - u) * (1 - u)) / (2 * r) : u - r / 2;
  const x = job === 'walk' ? mix(step.from, step.to, gone / (1 - r)) : step.from;
  const moving = job === 'walk' ? ramp(s, 0, 0.3) - ramp(s, step.secs - 0.3, step.secs) : 0;
  const sit = sitting(step, s);
  const stand = legsOf(Math.abs(x - step.from) / S, moving);
  const legs = stand.map((leg, n) => ({
    knee: mixP(leg.knee, [46 - n * 5, -8], sit), foot: mixP(leg.foot, [64 - n * 8, 40], sit), shin: mix(leg.shin, 0.3, sit),
  }));
  const swing = 0.5 * Math.sin(stand[1].a + Math.PI) * moving;
  const turned = mix(last.face, step.face, ramp(s, 0, 0.28));
  const face = Math.abs(turned) < 0.12 ? 0.12 : turned;
  const now = poseOf(step, s, swing);
  const before = poseOf(last, last.secs, 0);
  const b = ramp(s, 0, 0.28);
  const pose: Pose = { front: mixArm(before.front, now.front, b), back: mixArm(before.back, now.back, b), head: mix(before.head, now.head, b), lean: mix(before.lean, now.lean, b) };
  const jump = job === 'cheer' ? 30 * Math.abs(Math.sin(s * 5.2)) * (ramp(s, 0.2, 0.4) - ramp(s, 2, 2.4)) : job === 'gasp' ? 16 * Math.sin(Math.PI * clamp((s - 0.2) / 0.45)) : 0;
  const hip = mix((-Math.max(legs[0].foot[1], legs[1].foot[1]) - 8) * S, SIT_HIP, sit) - jump;
  /** A point next to the hip, in the scene */
  const out = ([px, py]: Point): Point => {
    const a = (pose.lean * Math.PI) / 180;
    return [x + face * S * (px * Math.cos(a) - py * Math.sin(a)), hip + S * (px * Math.sin(a) + py * Math.cos(a))];
  };
  const mood = moodOf(step, s);

  // ---- the heap, and what she is carrying ----------------------------------------------------------------------------------
  const gasping = job === 'gasp';
  const taken = gasping ? 0 : job === 'pick' ? ramp(s, step.secs - 0.8, step.secs) : 1; // how far the heap has settled
  const rain = t - (total - RAIN);
  const mine = [...FOLDERS.filter((q) => q.pair === trip), ...SHEETS.filter((q) => q.pair === trip)];
  const dbX = L.w - L.db / 2;
  const slot = (k: number): Point => [L.screen + (k ? 46 : -46), SLOT_Y];
  const wobble = Math.sin(t * 8) * moving;
  const held = (n: number) => ({ at: out([55 + rnd(n + 3) * 3 + wobble * n * 0.35, -38 - n * 4.4]), turn: face * (rnd(n + 9) * 9 + wobble * n * 0.45), scale: n < 2 ? 0.8 : 1 });
  const piled = (n: number): Point => [slot(n % 2)[0] + rnd(n) * 4, SLOT_Y + 8 - Math.floor(n / 2) * 2.5];

  type Item = { key: number; folder: boolean; pair: number; x: number; y: number; turn?: number; scale?: number; tick?: number };
  const heap: Item[] = [];
  const carried: Item[] = [];
  const item = (list: Item[], q: { id: number; folder: boolean; pair: number }, at: Point, turn = 0, scale = 1, tick = 0) =>
    list.push({ key: q.id, folder: q.folder, pair: q.pair, x: at[0], y: at[1], turn, scale, tick });

  [...FOLDERS, ...SHEETS].forEach((q, n) => {
    if (rain > 0) { // the next heap falls from the sky
      const lands = clamp((rain - (n / 56) * 1.6) / 0.6);
      if (lands > 0) { const at = restingAt(L.heap, q, 0); item(heap, q, [at[0], at[1] - (1 - lands * lands) * 520], q.turn + (1 - lands) * 120); }
      return;
    }
    if (q.pair < trip || (q.pair === trip && !gasping)) return;
    item(heap, q, mixP(restingAt(L.heap, q, trip), restingAt(L.heap, q, q.pair === trip ? trip : Math.min(trip + 1, 3)), taken), q.turn);
  });

  const keep = mine[2]; // the one record that stays
  if (!gasping) {
    if (job === 'pick') mine.forEach((q, n) => { // one after another, off the heap into her arms
      const m = ramp(s, 0.2 + n * 0.19, 0.65 + n * 0.19);
      const to = held(n);
      const [cx, cy] = mixP(restingAt(L.heap, q, trip), to.at, m);
      item(carried, q, [cx, cy - 70 * Math.sin(m * Math.PI)], mix(q.turn, to.turn, m), mix(1, to.scale, m));
    });
    else if (step.load === 2) mine.forEach((q, n) => { const h = held(n); item(carried, q, h.at, h.turn, h.scale); });
    else if (job === 'place') mine.forEach((q, n) => {
      const order = mine.length - 1 - n; // the top of the armful goes first
      const m = ramp(s, 0.25 + order * 0.09, 0.75 + order * 0.09);
      const h = held(n);
      const [cx, cy] = mixP(h.at, piled(n), m);
      item(carried, q, [cx, cy - 34 * Math.sin(m * Math.PI)], h.turn * (1 - m), mix(h.scale, q.folder ? 0.72 : 1, m));
    });
    else if (job === 'think') mine.forEach((q, n) => item(carried, q, piled(n), rnd(n) * 6, q.folder ? 0.72 : 1));
    else if (job === 'join') {
      const m = clamp(s / 0.45) ** 2;
      if (m < 1) mine.forEach((q, n) => item(carried, q, mixP(piled(n), [L.screen, SLOT_Y], m), rnd(n) * 6 * (1 - m), q.folder ? 0.72 : 1));
      else item(carried, keep, [L.screen, SLOT_Y], 0, 1 + 0.22 * Math.sin(Math.PI * clamp((s - 0.45) / 0.4)), ramp(s, 0.6, 0.72) * 1.25 - ramp(s, 0.72, 0.85) * 0.25);
    } else if (job === 'take') { const m = ramp(s, 0.05, 0.6); const h = held(0); item(carried, keep, mixP([L.screen, SLOT_Y], h.at, m), h.turn * m, 1, 1); }
    else if (step.load === 1) { const h = held(0); item(carried, keep, h.at, h.turn, 1, 1); }
    else if (job === 'drop' && s < 1.25) {
      const rise = ramp(s, 0.15, 0.8);
      const fall = clamp((s - 0.85) / 0.4) ** 2;
      const h = held(0);
      const over: Point = [h.at[0] + 8, DB_TOP - 96];
      const [cx, cy] = mixP(mixP(h.at, over, rise), mixP(over, [dbX, DB_TOP - 58], rise), rise);
      item(carried, keep, [cx, cy + 130 * fall], mix(h.turn, 0, rise) + 14 * Math.sin(rise * Math.PI), 1 - 0.1 * rise, 1);
    }
  }
  const draw = (q: Item) => (q.folder
    ? <Folder key={q.key} pair={q.pair} x={q.x} y={q.y} turn={q.turn} scale={q.scale} />
    : <Card key={q.key} pair={q.pair} x={q.x} y={q.y} turn={q.turn} scale={q.scale} tick={q.tick} />);
  const behindRim = job === 'drop' && s >= 0.85; // it has gone over the rim and falls in behind it

  const saved = steps.filter((q) => q.job === 'drop').map((q) => q.start + 1.2);
  const hit = clamp((t - (saved[trip] ?? 0)) / 0.4);
  const squash = job === 'drop' && hit > 0 ? 1 - 0.045 * Math.sin(hit * Math.PI) : 1;
  const rx = L.db / 2;
  const ry = L.db * 0.12;
  const curve = (y: number) => `M${L.w - L.db} ${y} A${rx} ${ry} 0 0 0 ${L.w} ${y}`;

  // ---- chai ---------------------------------------------------------------------------------------------------------------
  const table = L.bag - 92;
  const holding = job === 'coffee' && s > 1 && s < 7.3;
  const sipping = pose.front[1][1] < -40;
  const cup: Point = holding ? [out(pose.front[1])[0] + face * 8, out(pose.front[1])[1] - 8] : [table, -112];
  const chai = (
    <g transform={`translate(${round(cup[0])} ${round(cup[1])}) rotate(${holding && sipping ? round(face * -1.6 * pose.head) * -1 : 0}) scale(1.3)`}>
      <path d="M-8 -10 H8 L6 9 H-6Z" fill="#c98a4b" /><path d="M-8 -10 H8 L7.5 -5 H-7.5Z" fill="#fff" />
      {!(holding && sipping) && [-3, 4].map((dx, n) => <path key={dx} d={`M${dx} -16 q-4 -5 0 -10 q4 -5 0 -10`} {...LIMB} stroke="#aab3c7" strokeWidth={2.5} opacity={round(0.5 + 0.4 * Math.sin(t * 2.5 + n * 2))} />)}
    </g>
  );

  const squish = sit * 8;
  const B = L.bag;
  const equal = job === 'think' ? ramp(s, 1.9, 2.1) : job === 'join' ? 1 - ramp(s, 0, 0.12) : 0;
  const sx = L.screen - L.screenW / 2;
  const top = out([6, -132]);

  return (
    <>
      {/* The CRM screen on its stand */}
      <rect x={L.screen - 5} y={-154} width={10} height={154} fill={NAVY} /><rect x={L.screen - 46} y={-7} width={92} height={7} fill={NAVY} />
      <rect x={sx} y={-318} width={L.screenW} height={168} rx={6} fill={NAVY} /><rect x={sx + 7} y={-311} width={L.screenW - 14} height={154} fill="#fff" /><rect x={sx + 7} y={-311} width={L.screenW - 14} height={28} fill={BLUE} />
      <text x={sx + 18} y={-292} fontSize={15} fontWeight={600} fill="#fff">S&amp;M Hub</text>
      {[0, 1].map((k) => <rect key={k} x={slot(k)[0] - 30} y={SLOT_Y - 36} width={60} height={72} rx={3} fill="#e8ebf3" />)}

      {/* Bean bag, and the little table with her chai */}
      <path d={`M${B - 84} 0 C${B - 104} -44 ${B - 66} ${-68 + squish} ${B - 22} ${-58 + squish} C${B + 4} ${-52 + squish} ${B + 16} -66 ${B + 32} ${-112 + squish} C${B + 54} ${-164 + squish * 2} ${B + 104} -118 ${B + 96} -56 C${B + 92} -18 ${B + 90} 0 ${B + 68} 0Z`} fill="#7c6ad6" />
      <path d={`M${B + 40} ${-112 + squish} C${B + 66} -130 ${B + 82} -100 ${B + 78} -66`} {...LIMB} stroke="#9d8ee8" strokeWidth={7} />
      <rect x={table - 3} y={-99} width={6} height={99} fill="#aab3c7" /><rect x={table - 22} y={-6} width={44} height={6} fill="#aab3c7" /><rect x={table - 32} y={-102} width={64} height={7} fill={GREY} />
      {!holding && chai}

      <clipPath id="cleaning-db"><rect x={L.w - L.db} y={DB_TOP} width={L.db} height={-DB_TOP} /></clipPath>
      <ellipse cx={dbX} cy={DB_TOP} rx={rx} ry={ry} fill={DARK_BLUE} />

      {heap.map(draw)}
      {/* Pages that slid off the heap onto the floor */}
      {[[-146, 2], [-92, 0], [-20, 3], [70, 1], [150, 2], [196, 3]].filter(([, pair]) => rain > 1.6 || pair > trip || (pair === trip && job !== 'drop' && job !== 'cheer' && job !== 'coffee' && job !== 'nap' && job !== 'walk')).map(([dx, pair]) => (
        <g key={dx} transform={`translate(${L.heap + dx} -6) scale(1 0.34)`}><Card pair={pair} x={0} y={0} turn={70 + dx} scale={0.85} /></g>
      ))}
      {job !== 'pick' && step.load === 0 && job !== 'drop' ? carried.map(draw) : null}
      {behindRim && carried.map(draw)}

      {/* The database; a row of windows lights up for every record that is clean */}
      <g transform={squash === 1 ? undefined : `scale(1 ${round(squash)})`}>
        <path d={`${curve(DB_TOP)} V0 H${L.w - L.db}Z`} fill={BLUE} />
        {[1, 2, 3].map((n) => <path key={n} d={curve(DB_TOP + n * 58)} fill="none" stroke={DARK_BLUE} strokeWidth={4} clipPath="url(#cleaning-db)" />)}
        {[0, 1, 2, 3].flatMap((row) => [-0.29, 0, 0.29].map((dx, n) => (
          <rect key={`${row}${n}`} x={dbX + dx * L.db - 13} y={DB_TOP + (3 - row) * 58 + ry * (dx ? 0.82 : 1) + 15} width={26} height={26} style={{ transition: 'fill .4s' }}
            fill={t > saved[row] + n * 0.16 && !(rain > 0 && rain > (3 - row) * 0.3) ? YELLOW : DARK_BLUE} />
        )))}
      </g>

      {/* Her */}
      <ellipse cx={round(x)} cy={0} rx={38} ry={5} fill={NAVY} opacity={0.12 * (1 - sit)} />
      <g transform={`translate(${round(x)} ${round(hip)}) scale(${round(face * S)} ${S})`}>
        <g transform={`rotate(${round(pose.lean)})`}><Arm arm={pose.back} color="#d9674a" skin="#a86b48" /></g>
        <g transform={`rotate(${round(pose.lean)})`}>
          <path d="M-17 8 C-22 -18 -21 -48 -12 -60 Q0 -70 11 -61 C19 -46 17 -14 17 8 Z" fill="#ef7a5a" />
          <g transform={`rotate(${round(pose.head)} 1 -68)`}>
            <rect x={-5} y={-76} width={13} height={18} fill="#a86b48" />
            <g transform="translate(1 -70) scale(1.34) translate(-1 70)">
              <circle cx={-14} cy={round(-101 + Math.sin(t * 8) * moving * 1.6)} r={9} fill="#241a22" />
              <ellipse cx={4} cy={-88} rx={15} ry={17} fill="#b87850" />
              <path d="M-12 -78 Q-20 -98 -8 -106 Q6 -114 18 -101 Q12 -96 4 -97 Q2 -88 -3 -86 Q-4 -78 -12 -78 Z" fill="#241a22" />
              {trip >= 2 && <path d="M-6 -108 q-6 -10 -13 -9 M2 -110 q0 -12 -6 -15 M9 -108 q6 -9 13 -7" {...LIMB} stroke="#241a22" strokeWidth={2.4} />}
              <Face mood={mood} blink={t % 3.2 < 0.13} />
              {mood.sweat && [0, 0.5].map((lag) => { const v = (t * 1.1 + lag) % 1; return <path key={lag} transform={`translate(${22 + lag * 8} ${-102 + v * 24})`} d="M0 -6 q5 7 0 10 q-5 -3 0 -10Z" fill="#4db5ec" opacity={round(Math.sin(v * Math.PI))} />; })}
            </g>
          </g>
        </g>
      </g>
      {/* The front of the bean bag folds over her as she sinks in */}
      {sit > 0 && <path opacity={round(Math.min(1, sit * 2))} d={`M${B - 80} 0 C${B - 92} -30 ${B - 52} -40 ${B - 12} ${-34 - sit * 10} C${B + 26} ${-28 - sit * 16} ${B + 62} -50 ${B + 84} -32 C${B + 94} -12 ${B + 86} 0 ${B + 70} 0Z`} fill="#6c5ac6" />}
      <g transform={`translate(${round(x)} ${round(hip)}) scale(${round(face * S)} ${S})`}>
        {legs.map((leg, n) => (
          <React.Fragment key={n}>
            <polyline points={pts([0, 0], leg.knee, leg.foot)} {...LIMB} stroke={n ? '#304a8f' : '#24386f'} strokeWidth={16} />
            <path d="M-8 -6 Q-9 8 -6 8 H19 Q21 1 11 -1 L7 -7 Z" fill={NAVY} transform={`translate(${round(leg.foot[0])} ${round(leg.foot[1])}) rotate(${round(-leg.shin * 34)})`} />
          </React.Fragment>
        ))}
      </g>
      {(job === 'pick' || step.load > 0 || (job === 'drop' && !behindRim)) && carried.map(draw)}
      <g transform={`translate(${round(x)} ${round(hip)}) scale(${round(face * S)} ${S})`}>
        <g transform={`rotate(${round(pose.lean)})`}><Arm arm={pose.front} color="#f59074" skin="#b87850" /></g>
      </g>
      {equal > 0 && <path d={`M${L.screen - 8} ${SLOT_Y - 6} h16 M${L.screen - 8} ${SLOT_Y + 6} h16`} stroke={NAVY} strokeWidth={6} opacity={equal} />}
      {holding && chai}
      {mood.mark && <Mark mark={mood.mark} x={top[0]} y={top[1]} s={s} t={t} />}
      <rect x={0} y={0} width={L.w} height={3} fill={NAVY} />
    </>
  );
};

export const CleaningScene: React.FC = () => {
  const still = useReducedMotion();
  const L = useMemo(() => (window.innerWidth < 700 ? NARROW : WIDE), []);
  const { steps, total } = useMemo(() => plan(L), [L]);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (still) return;
    let last: number | null = null;
    let id = requestAnimationFrame(function frame(now) { // no frames in a background tab, so the work waits there
      const passed = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
      last = now;
      setT((v) => (v + passed) % total);
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [still, total]);

  const think = steps.find((q) => q.job === 'think')!;
  return (
    <svg viewBox={`0 -405 ${L.w} 410`} className="block h-auto w-full" aria-hidden="true">
      <Scene t={still ? think.start + 2.4 : t} L={L} steps={steps} total={total} />
    </svg>
  );
};
