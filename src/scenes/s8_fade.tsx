import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {useCurrentFrame} from '../frame';
import {Bubble, NoteHalo} from '../components/Music';
import {Backdrop} from '../components/Sprite';
import {Actor, PoseKey} from '../components/Pose';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, head} from '../theme';
import {q} from '../time';
import {HERO, Hero, heroHead} from './s1_hook';

const A = q('fades') - 0.2;
const B = q('see') - 0.15;
const X = 1250;

const Fade: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = range(frame, A, B, 0, 1);
  const dogT = q('something') - 0.1;
  const dogP = prog(frame, dogT, 0.9);
  const dogX = interpolate(dogP, [0, 1], [-300, 780]);
  const arrive = dogT + 0.9;
  const leap = Math.sin(Math.PI * prog(frame, arrive + 0.05, 0.6, (x) => x)) * 110; // happy jump on arrival
  const hop = dogP < 1 ? Math.abs(Math.sin(t * Math.PI * 3.2)) * 40 : leap;
  const turn = prog(frame, q('something') + 0.5, 0.35); // Owen notices the dog
  const owenBeats: [number, PoseKey][] = [[0, 'owen/frustrated-covering-ears'], [q('something') + 0.45, 'owen/explaining-open-hand']];
  const dogBeats: [number, PoseKey][] = [[0, 'buddy/trotting-ball-in-mouth'], [arrive, 'buddy/jumping-happy-leap'], [arrive + 0.7, 'buddy/sitting-tongue-out']];
  const hh = heroHead(X, HERO.h, HERO.y, turn > 0.5 ? 'owen/explaining-open-hand' : 'owen/frustrated-covering-ears');
  const fall = prog(frame, q('something') + 0.8, 1.3);
  const slow = 0.42 - 0.36 * prog(frame, q('something') + 0.3, 1.0);
  return (
    <AbsoluteFill>
      <Backdrop name="living_room" k={k} s0={1.12} s1={1.06} origin="62% 55%" x0={-40} x1={-10} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 50%, transparent 35%, ${P.plum}44 100%)`}} />
      {/* flipped: he faces the dog coming in from the left */}
      <Hero beats={owenBeats} x={X} flip />
      <Actor beats={[[0, 'milo/grumpy-flattened-ears'], [q('something') + 0.7, 'milo/curious-head-tilt']]} x={1790} y={1084} h={270} shadow={0.25} />
      <NoteHalo x={hh.x - 26} y={hh.y + 6} p={1} speed={slow} fall={fall} />
      {/* "!" — attention grabbed */}
      <div style={{position: 'absolute', left: hh.x - 120, top: hh.y - 150, transform: `scale(${pop(frame, q('something') + 0.45, 9) * (1 - prog(frame, q('attention') + 0.3, 0.4))})`, fontFamily: head, fontWeight: 700, fontSize: 120, color: P.crimson, textShadow: `0 6px 0 ${P.plum}55`}}>!</div>

      <Actor beats={dogBeats} x={dogX} y={1066 - hop} h={470} rot={dogP < 1 ? Math.sin(t * 9) * 4 : 0} shadow={0} />
      <div style={{position: 'absolute', left: dogX - 170, top: 520, transform: `scale(${pop(frame, q('something') + 0.55, 10) * (1 - prog(frame, B - 0.6, 0.4))})`, transformOrigin: '10% 100%'}}>
        <Bubble size={50} color={P.mustard}>WOOF!</Bubble>
      </div>
    </AbsoluteFill>
  );
};

export const S8: SceneDef[] = [
  {
    from: A,
    C: Fade,
    enter: 'fade',
    sfx: [sx(q('something') - 0.05, 'whip', 0.1), sx(q('something') + 0.45, 'pop_high', 0.12), sx(q('something') + 0.6, 'pop', 0.1)],
  },
];
