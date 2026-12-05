import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {useCurrentFrame} from '../frame';
import {Bubble, NoteHalo} from '../components/Music';
import {Backdrop, Sprite} from '../components/Sprite';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, head} from '../theme';
import {q} from '../time';
import {Hero, heroHead} from './s1_hook';

const A = q('fades') - 0.2;
const B = q('see') - 0.15;
const X = 1250;

const Fade: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = range(frame, A, B, 0, 1);
  const dogT = q('something') - 0.1;
  const dogP = prog(frame, dogT, 0.9);
  const dogX = interpolate(dogP, [0, 1], [-260, 620]);
  const hop = dogP < 1 ? Math.abs(Math.sin(t * Math.PI * 3.2)) * 50 : Math.abs(Math.sin(t * Math.PI * 1.4)) * 10;
  const turn = prog(frame, q('something') + 0.5, 0.35); // hero turns to look at the dog
  const turnSx = Math.cos(turn * Math.PI);
  const hh = heroHead(X);
  const fall = prog(frame, q('something') + 0.8, 1.3);
  const slow = 0.42 - 0.36 * prog(frame, q('something') + 0.3, 1.0);
  return (
    <AbsoluteFill>
      <Backdrop name="living_room" k={k} s0={1.12} s1={1.06} origin="62% 55%" x0={-40} x1={-10} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 50%, transparent 35%, ${P.plum}44 100%)`}} />
      <div style={{position: 'absolute', left: X, top: 0, width: 0, height: 1080}}>
        <div style={{position: 'absolute', left: -X, top: 0, width: 1920, height: 1080, transformOrigin: `${X}px 1066px`, transform: `scaleX(${Math.abs(turnSx) < 0.12 ? 0.12 * Math.sign(turnSx || 1) : turnSx})`}}>
          <Hero x={X} sway={1 - turn} />
        </div>
      </div>
      <Sprite name="char/cat" x={1800} y={1084} h={250} />
      <NoteHalo x={hh.x + (turn > 0.5 ? -26 : 0)} y={hh.y + 6} p={1} speed={slow} fall={fall} />
      {/* "!" — attention grabbed */}
      <div style={{position: 'absolute', left: hh.x - 120, top: hh.y - 150, transform: `scale(${pop(frame, q('something') + 0.45, 9) * (1 - prog(frame, q('attention') + 0.3, 0.4))})`, fontFamily: head, fontWeight: 700, fontSize: 120, color: P.crimson, textShadow: `0 6px 0 ${P.plum}55`}}>!</div>

      <Sprite name="char/dog" x={dogX} y={1062 - hop} h={400} rot={Math.sin(t * 9) * (dogP < 1 ? 6 : 2)} sy={1 + (hop > 40 ? 0.03 : 0)} />
      <div style={{position: 'absolute', left: dogX - 20, top: 560, transform: `scale(${pop(frame, q('something') + 0.55, 10) * (1 - prog(frame, B - 0.6, 0.4))})`, transformOrigin: '10% 100%'}}>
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
