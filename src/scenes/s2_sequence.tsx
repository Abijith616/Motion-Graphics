import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {useCurrentFrame} from '../frame';
import {DrawPath, Note, PlayIcon, SeqCard, Tag} from '../components/Music';
import {Backdrop, FLOOR, Sprite} from '../components/Sprite';
import {Cast} from '../components/Cast';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, head} from '../theme';
import {q} from '../time';

const A = q('repeated') - 0.2;
const B = q('trigger') - 0.2;

export const SLOT = (i: number) => 1290 + i * 155;
const CY = 470;
const SPEAKER = {x: 567, y: 600};
const MAYA = {x: 1010, y: 990};

/** Sound rings leaving the speaker. */
const SoundRings: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {[0, 1, 2, 3].map((i) => {
        const p = ((frame / 30) * 0.9 + i / 4) % 1;
        const r = 40 + p * 260;
        return <path key={i} d={`M ${x + r * Math.cos(-0.7)} ${y + r * Math.sin(-0.7)} A ${r} ${r} 0 0 1 ${x + r * Math.cos(0.7)} ${y + r * Math.sin(0.7)}`} fill="none" stroke={P.teal} strokeWidth={8} strokeLinecap="round" opacity={(1 - p) * 0.8} />;
      })}
    </svg>
  );
};

const Sequence: React.FC = () => {
  const frame = useCurrentFrame();
  const k = range(frame, A, B, 0, 1);
  const t = frame / 30;
  // play counter ticks up fast while "repeated listening" is said
  const plays = Math.round(interpolate(prog(frame, q('repeated') + 0.15, 1.5), [0, 1], [1, 48]));
  const counterIn = pop(frame, q('repeated') + 0.05, 12);
  return (
    <AbsoluteFill>
      <Backdrop name="studio" k={k} s0={1} s1={1.03} origin="40% 70%">
        <SoundRings x={SPEAKER.x + 40} y={SPEAKER.y - 10} o={prog(frame, A + 0.2, 0.4)} />
        {/* floating notes from the speaker */}
        {new Array(6).fill(0).map((_, i) => {
          const p = ((t - A) * 0.45 + i / 6) % 1;
          return (
            <div key={i} style={{position: 'absolute', left: SPEAKER.x + 60 + p * 300, top: SPEAKER.y - 60 - p * 260 + Math.sin(p * 9 + i) * 20, opacity: Math.sin(p * Math.PI) * 0.9, transform: `rotate(${Math.sin(p * 6 + i) * 15}deg)`}}>
              <Note size={44} color={SEQ[i % 4]} kind={i % 2 ? 2 : 1} />
            </div>
          );
        })}
        <Sprite name="prop/speaker" x={1790} y={1075} h={FLOOR.studio(1075) * 0.75} />
        <Cast who="maya" beats={[[0, 'Relaxed / Holding Cup Aside'], [q('repeated') + 0.35, 'Talking / Eyes Closed']]} x={MAYA.x} y={MAYA.y} ppm={FLOOR.studio(MAYA.y)} />
      </Backdrop>
      {/* play counter */}
      <div style={{position: 'absolute', left: 960, top: 230, transform: `translate(-50%, -50%) scale(${counterIn})`, display: 'flex', alignItems: 'center', gap: 14, background: P.plum, padding: '12px 30px 12px 18px', borderRadius: 50, boxShadow: `0 8px 0 ${P.plumDeep}55`, opacity: 1 - prog(frame, q('stores') + 0.6, 0.4)}}>
        <PlayIcon size={52} color={P.mustard} replay spin={frame * 6} />
        <div style={{fontFamily: head, fontWeight: 700, fontSize: 54, color: P.paper, letterSpacing: 2, minWidth: 220}}>PLAYS × {plays}</div>
      </div>

      {/* the song is stored as cards in a row */}
      {SEQ.map((c, i) => {
        const at = q('stores') + 0.3 + i * 0.22;
        const p = prog(frame, at, 0.7);
        const x = interpolate(p, [0, 1], [960, SLOT(i)]);
        const y = interpolate(p, [0, 1], [300, CY]) - Math.sin(p * Math.PI) * 140;
        const s = interpolate(p, [0, 1], [0.2, 1]);
        const litAt = q('eachpart') + i * 0.42;
        const lit = prog(frame, litAt, 0.18) * (1 - prog(frame, litAt + 0.55, 0.5) * 0.7);
        if (frame < (at * 30)) return null;
        return (
          <div key={i} style={{position: 'absolute', left: x - 64, top: y - 69, transform: `scale(${s}) rotate(${(1 - p) * -20}deg)`}}>
            <SeqCard color={c} size={128} lit={lit} seed={i} />
          </div>
        );
      })}
      {[0, 1, 2].map((i) => (
        <DrawPath key={i} d={`M ${SLOT(i) + 10} 392 Q ${SLOT(i) + 78} 330 ${SLOT(i + 1) - 10} 392`} p={prog(frame, q('eachpart') + 0.1 + i * 0.42, 0.32)} color={P.plum} width={7} len={190} />
      ))}
      <Tag x={1522} y={660} at={q('sequence') - 0.1} title="A SEQUENCE" sub="each part cues the next" subAt={q('eachpart')} color={P.plum} align="center" size={48} />
    </AbsoluteFill>
  );
};

export const S2: SceneDef[] = [
  {
    from: A,
    C: Sequence,
    enter: 'push',
    sfx: [
      sx(A, 'whoosh', 0.14),
      sx(q('repeated') + 0.1, 'click', 0.12),
      ...[0, 1, 2, 3].map((i) => sx(q('stores') + 0.55 + i * 0.22, 'pop', 0.09)),
      ...[0, 1, 2, 3].map((i) => sx(q('eachpart') + i * 0.42, 'tick', 0.12)),
    ],
  },
];
