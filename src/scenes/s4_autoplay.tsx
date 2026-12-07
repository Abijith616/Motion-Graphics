import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {DrawPath, Note, PlayIcon, SeqCard} from '../components/Music';
import {Backdrop, FLOOR} from '../components/Sprite';
import {Cast, castTop} from '../components/Cast';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, head} from '../theme';
import {q} from '../time';

const A = q('once') - 0.15;
const B = q('hearing') - 0.2;
const N = 8;
const CARD_T = (i: number) => q('once') + 0.25 + i * 0.42;
const CX = (i: number) => 180 + i * 165;
const CY = 200;
/** Owen's spot on the near part of the park path. */
const OWEN = {x: 1330, y: 1030};

const Autoplay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = range(frame, A, B, 0, 1);
  // Owen stands on the park path, eyes closed, the song playing on by itself
  const top = castTop('owen', 'Relaxed / Listening', OWEN.x, OWEN.y, FLOOR.park(OWEN.y));
  const headX = top.x;
  const headY = top.y + 20;
  return (
    <AbsoluteFill>
      <Backdrop name="park" k={k} s0={1} s1={1.03} origin="65% 85%">
        <Cast who="owen" beats={[[0, 'Relaxed / Listening']]} x={OWEN.x} y={OWEN.y} ppm={FLOOR.park(OWEN.y)} />
      </Backdrop>
      {/* notes leaking out of his head, drifting up toward the card trail */}
      {new Array(8).fill(0).map((_, i) => {
        const p = ((t - A) * 0.6 + i / 8) % 1;
        return (
          <div key={i} style={{position: 'absolute', left: headX - 20 + Math.sin(p * 7 + i) * 50 - p * 120, top: headY - p * 380, opacity: Math.sin(p * Math.PI) * 0.95, transform: `scale(${0.6 + p * 0.5}) rotate(${Math.sin(p * 5 + i) * 20}deg)`}}>
            <Note size={50} color={SEQ[i % 4]} kind={i % 3 ? 1 : 2} />
          </div>
        );
      })}

      {/* the sequence keeps playing by itself: cards keep appearing */}
      {new Array(N).fill(0).map((_, i) => {
        const p = pop(frame, CARD_T(i), 12);
        if (p <= 0.001) return null;
        const lit = prog(frame, CARD_T(i) + 0.05, 0.15) * (1 - prog(frame, CARD_T(i) + 0.5, 0.4) * 0.75);
        return (
          <div key={i} style={{position: 'absolute', left: CX(i) - 60, top: CY - 65 + Math.sin(t * 2 + i) * 5, transform: `scale(${p}) rotateY(${(1 - Math.min(1, p)) * 90}deg)`}}>
            <SeqCard color={SEQ[i % 4]} size={120} lit={lit} seed={i} />
          </div>
        );
      })}
      {new Array(N - 1).fill(0).map((_, i) => (
        <DrawPath key={i} d={`M ${CX(i) + 66} ${CY} L ${CX(i + 1) - 68} ${CY}`} p={prog(frame, CARD_T(i + 1) - 0.18, 0.16)} color={P.plum} width={7} len={40} head />
      ))}
      <DrawPath d={`M ${headX - 30} ${headY - 30} C ${headX - 200} ${headY - 200} 260 ${CY + 260} ${CX(0)} ${CY + 75}`} p={prog(frame, q('once') + 0.05, 0.5)} color={P.paper} width={5} dash="3 14" head={false} len={900} />

      {/* "...on its own" */}
      <div style={{position: 'absolute', left: 1560, top: 420, transform: `translate(-50%, -50%) scale(${pop(frame, q('own') - 0.1, 11)})`, display: 'flex', alignItems: 'center', gap: 16, background: P.plum, padding: '14px 34px 14px 20px', borderRadius: 60, boxShadow: `0 8px 0 ${P.plumDeep}55`}}>
        <PlayIcon size={60} color={P.mustard} />
        <div style={{fontFamily: head, fontWeight: 700, fontSize: 52, color: P.paper, letterSpacing: 2, whiteSpace: 'nowrap'}}>AUTOPLAY: ON</div>
      </div>
    </AbsoluteFill>
  );
};

export const S4: SceneDef[] = [
  {
    from: A,
    C: Autoplay,
    enter: 'push',
    sfx: [sx(A, 'whoosh', 0.12), ...new Array(N).fill(0).map((_, i) => sx(CARD_T(i), 'pop', 0.07)), sx(q('own') - 0.1, 'ding', 0.1)],
  },
];
