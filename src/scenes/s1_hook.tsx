import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {DrawPath, Headline, NoteHalo, SeqCard} from '../components/Music';
import {Backdrop, FLOOR} from '../components/Sprite';
import {Cast, castTop} from '../components/Cast';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, body} from '../theme';
import {q, qe} from '../time';

const A = 2.6; // scene in (under the logo iris)
const B = q('repeated') - 0.2;

/** Where Owen stands in his living room (beside the sofa, on the floor by the plant), and Milo's spot on the sofa seat. */
export const HERO = {x: 1590, y: 815};
export const HERO_PPM = FLOOR.living_room(HERO.y);
export const MILO = {x: 880, y: 742, ppm: FLOOR.living_room(880)}; // sits on the seat: sofa's own depth (its feet at y 880)
/** Top of Owen's head (slightly inside the hair) for halos and marks. */
export const heroHead = (pose: string, x = HERO.x, flip = false) => {
  const p = castTop('owen', pose, x, HERO.y, HERO_PPM, flip);
  return {x: p.x, y: p.y + p.h * 0.03};
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const k = range(frame, A, B, 0, 1);
  const hh = heroHead('Relaxed / Listening');
  // prediction strip: three known parts, then "?" that resolves into the next part
  const stripIn = q('predict') - 0.25;
  const resolve = qe('next1') - 0.15;
  return (
    <AbsoluteFill>
      <Backdrop name="living_room" k={k} s0={1} s1={1.03} origin="65% 60%">
        <Cast who="milo" beats={[[0, 'Purring / Happy Closed Eyes'], [q('predict') + 0.25, 'Curious / Head Tilt']]} x={MILO.x} y={MILO.y} ppm={MILO.ppm} />
        <Cast who="owen" beats={[[0, 'Relaxed / Listening'], [q('predict') - 0.05, 'Idea / Pointing Up']]} x={HERO.x} y={HERO.y} ppm={HERO_PPM} />
        <NoteHalo x={hh.x} y={hh.y + 6} p={pop(frame, q('familiar'), 13)} speed={0.32} rx={110} ry={28} />
      </Backdrop>
      {/* warm wash pulls focus to the hero */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 68% 45%, transparent 30%, ${P.plum}40 100%)`}} />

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
    ix: 1590,
    iy: 380,
    sfx: [sx(A + 0.5, 'whoosh', 0.12), sx(q('familiar'), 'shimmer', 0.1), sx(q('predict') - 0.25, 'pop', 0.1), sx(q('predict') - 0.12, 'pop', 0.08), sx(q('predict'), 'pop', 0.08), sx(qe('next1') - 0.1, 'ding', 0.12)],
  },
];
