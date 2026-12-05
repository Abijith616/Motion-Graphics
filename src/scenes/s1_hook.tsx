import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {DrawPath, Headline, NoteHalo, SeqCard} from '../components/Music';
import {Backdrop, Sprite, aspect} from '../components/Sprite';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, body} from '../theme';
import {q, qe} from '../time';

const A = 2.6; // scene in (under the logo iris)
const B = q('repeated') - 0.2;

/** Hero standing in his living room; returns his head-top point for halos. */
export const HERO = {x: 1290, y: 1066, h: 880};
export const heroHead = (x = HERO.x, h = HERO.h, y = HERO.y) => ({x: x + h * aspect('char/hoodie') * 0.03, y: y - h * 0.955});

/** Hoodie hero with breathing + optional little "listening" sway. */
export const Hero: React.FC<{x?: number; y?: number; h?: number; flip?: boolean; sway?: number; sy?: number}> = ({x = HERO.x, y = HERO.y, h = HERO.h, flip, sway = 0, sy = 1}) => {
  const frame = useCurrentFrame();
  const breathe = 1 + Math.sin(frame / 22) * 0.006;
  const rot = Math.sin(frame / 14) * 1.4 * sway;
  return <Sprite name="char/hoodie" x={x} y={y} h={h} flip={flip} rot={rot} sy={breathe * sy} sx={1 / breathe} />;
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const k = range(frame, A, B, 0, 1);
  const enter = pop(frame, A + 0.25, 14);
  const hh = heroHead();
  // prediction strip: three known parts, then "?" that resolves into the next part
  const stripIn = q('predict') - 0.25;
  const resolve = qe('next1') - 0.15;
  return (
    <AbsoluteFill>
      <Backdrop name="living_room" k={k} s0={1.06} s1={1.13} origin="60% 55%" x0={-30} x1={-60} />
      {/* warm wash pulls focus to the hero */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 68% 45%, transparent 30%, ${P.plum}55 100%)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${(1 - enter) * 80}px)`}}>
        <Hero sway={prog(frame, q('familiar'), 0.6)} />
      </div>
      <Sprite name="char/cat" x={1800} y={1084} h={250} sy={1 + Math.sin(frame / 25) * 0.01} />
      <NoteHalo x={hh.x} y={hh.y + 6} p={pop(frame, q('familiar'), 13)} speed={0.32} />

      {/* title card */}
      <div style={{position: 'absolute', left: 90, top: 250, width: 820, height: 440, borderRadius: 40, background: `${P.plum}D9`, opacity: Math.min(prog(frame, A + 0.4, 0.4), 1 - prog(frame, B - 0.35, 0.35)), transform: `scale(${0.94 + 0.06 * prog(frame, A + 0.4, 0.5)})`}} />
      <Headline lines={['WHY SONGS', 'GET STUCK']} x={150} y={300} at={A + 0.55} out={stripIn - 0.55} size={160} accent={1} />

      {/* predict what comes next */}
      {frame >= 0 && (
        <div style={{position: 'absolute', left: 140, top: 300, opacity: 1 - prog(frame, B - 0.35, 0.35)}}>
          <div style={{fontFamily: body, fontWeight: 900, fontSize: 46, color: P.paper, textShadow: `0 4px 0 ${P.plum}`, opacity: prog(frame, stripIn, 0.4), marginBottom: 26, letterSpacing: 1}}>
            Your brain predicts…
          </div>
          <div style={{display: 'flex', gap: 34}}>
            {SEQ.map((c, i) => {
              const p = pop(frame, stripIn + i * 0.13, 12);
              const isQ = i === 3;
              const r = prog(frame, resolve, 0.3);
              return (
                <div key={i} style={{transform: `scale(${p}) rotateY(${isQ ? Math.min(1, r * 2) * 180 - (r > 0.5 ? 180 : 0) : 0}deg)`, opacity: Math.min(1, p * 1.5)}}>
                  <SeqCard color={isQ && r < 0.5 ? P.plum : c} size={150} q={isQ && r < 0.5 ? 1 : 0} lit={isQ ? prog(frame, resolve + 0.2, 0.3) * (1 - prog(frame, resolve + 1.0, 0.5)) : 0} seed={i} />
                </div>
              );
            })}
          </div>
          <div style={{position: 'absolute', left: 0, top: 0}}>
            <DrawPath d="M 452 262 C 492 322 582 322 622 262" p={prog(frame, q('next1') - 0.1, 0.45)} color={P.paper} width={7} len={300} />
          </div>
          <div style={{fontFamily: body, fontWeight: 900, fontSize: 40, color: P.mustard, textShadow: `0 4px 0 ${P.plum}`, position: 'absolute', left: 330, top: 322, whiteSpace: 'nowrap', opacity: prog(frame, q('next1'), 0.3)}}>
            what comes next
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const S1: SceneDef[] = [
  {
    from: A,
    C: Hook,
    enter: 'iris',
    ix: 1300,
    iy: 420,
    sfx: [sx(A + 0.5, 'whoosh', 0.12), sx(q('familiar'), 'shimmer', 0.1), sx(q('predict') - 0.25, 'pop', 0.1), sx(q('predict') - 0.12, 'pop', 0.08), sx(q('predict'), 'pop', 0.08), sx(qe('next1') - 0.1, 'ding', 0.12)],
  },
];
