import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {Bubble, NoteHalo} from '../components/Music';
import {Backdrop, FLOOR} from '../components/Sprite';
import {Cast, castTop, poseAt} from '../components/Cast';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, head} from '../theme';
import {q} from '../time';
import {HERO, HERO_PPM, MILO, heroHead} from './s1_hook';

const A = q('fades') - 0.2;
const B = q('see') - 0.15;
/** Buddy sits by the end of the coffee table, next to Owen, with his ball. */
const DOG = {x: 1385, y: 885};

const Fade: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = range(frame, A, B, 0, 1);
  // Buddy shows up with his ball (fades in where he stands, no sliding), then sits
  const dogIn = q('something') - 0.1;
  const dogBeats: [number, string][] = [[0, 'Trotting / Ball in Mouth'], [dogIn + 1.0, 'Sitting / Tongue Out']];
  const owenBeats: [number, string][] = [[0, 'Frustrated / Covering Ears'], [q('something') + 0.45, 'Explaining / Open Hand']];
  const hh = heroHead(poseAt(t, owenBeats), HERO.x, true);
  const dogPpm = FLOOR.living_room(DOG.y);
  const dh = castTop('buddy', poseAt(t, dogBeats), DOG.x, DOG.y, dogPpm);
  const fall = prog(frame, q('something') + 0.8, 1.3);
  const slow = 0.42 - 0.36 * prog(frame, q('something') + 0.3, 1.0);
  return (
    <AbsoluteFill>
      <Backdrop name="living_room" k={k} s0={1.03} s1={1} origin="65% 60%">
        <Cast who="milo" beats={[[0, 'Grumpy / Flattened Ears'], [q('something') + 0.7, 'Curious / Head Tilt']]} x={MILO.x} y={MILO.y} ppm={MILO.ppm} />
        {/* flipped: he faces Buddy, on his left */}
        <Cast who="owen" beats={owenBeats} x={HERO.x} y={HERO.y} ppm={HERO_PPM} flip />
        <Cast who="buddy" beats={dogBeats} x={DOG.x} y={DOG.y} ppm={dogPpm} o={prog(frame, dogIn, 0.35)} />
        <NoteHalo x={hh.x} y={hh.y + 6} p={1} speed={slow} fall={fall} rx={110} ry={28} />
        {/* "!" — attention grabbed */}
        <div style={{position: 'absolute', left: hh.x - 110, top: hh.y - 130, transform: `scale(${pop(frame, q('something') + 0.45, 9) * (1 - prog(frame, q('attention') + 0.3, 0.4))})`, fontFamily: head, fontWeight: 700, fontSize: 110, color: P.crimson, textShadow: `0 6px 0 ${P.plum}55`}}>!</div>
        <div style={{position: 'absolute', left: dh.x - 210, top: dh.y - 150, transform: `scale(${pop(frame, q('something') + 0.55, 10) * (1 - prog(frame, B - 0.6, 0.4))})`, transformOrigin: '10% 100%'}}>
          <Bubble size={46} color={P.mustard}>WOOF!</Bubble>
        </div>
      </Backdrop>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 50%, transparent 35%, ${P.plum}38 100%)`}} />
    </AbsoluteFill>
  );
};

export const S8: SceneDef[] = [
  {
    from: A,
    C: Fade,
    enter: 'fade',
    sfx: [sx(q('something') + 0.45, 'pop_high', 0.12), sx(q('something') + 0.6, 'pop', 0.1)],
  },
];
