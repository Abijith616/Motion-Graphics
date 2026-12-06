import React from 'react';
import {Actor} from '../components/Pose';
import {AbsoluteFill, interpolate} from 'remotion';
import {useCurrentFrame} from '../frame';
import {DrawPath, PlayIcon, SeqCard, Tag} from '../components/Music';
import {MintBg} from '../components/Sprite';
import {pop, prog} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, head} from '../theme';
import {q} from '../time';

const A = q('when') - 0.25;
const SIZE = 170;
const ROW = (i: number) => ({x: 600 + i * 240, y: 540});
const C0 = {x: 860, y: 540};
const R = 270;
const ANG = [225, 315, 45, 135].map((d) => (d * Math.PI) / 180);
const LOOP_AT = q('loop') - 0.1;
const LAP0 = LOOP_AT + 0.8;
/** Laps completed since the loop formed (speeds up: each replay comes easier). */
const laps = (t: number) => {
  const s = Math.max(0, t - LAP0);
  return s * 0.75 + s * s * 0.14;
};
const LAP_TIMES = [1, 2, 3, 4, 5].map((n) => {
  // invert laps(t) = n
  const a = 0.14, b = 0.75;
  return LAP0 + (-b + Math.sqrt(b * b + 4 * a * n)) / (2 * a);
});

const Loop: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const morph = prog(frame, LOOP_AT, 0.9);
  const spin = Math.max(0, t - LOOP_AT) * 18 + laps(t) * 20;
  const head0 = prog(frame, A + 0.3, q('ends') + 0.3 - (A + 0.3));
  const playX = interpolate(head0, [0, 1], [ROW(0).x, ROW(3).x]);
  const n = Math.floor(laps(t));
  const groove = Math.min(n, 5);
  const ringIn = prog(frame, LOOP_AT + 0.4, 0.7);
  const runner = laps(t) * Math.PI * 2 + ANG[0];
  const easeIn = prog(frame, q('easier') - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <MintBg />
      {/* loop track: gets thicker and brighter with every replay (a worn-in groove) */}
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={C0.x} cy={C0.y} r={R} fill="none" stroke={P.tealDeep} strokeOpacity={0.18 + groove * 0.05} strokeWidth={(16 + groove * 9) * ringIn} />
        {[0, 1, 2, 3].map((i) => {
          const a0 = ANG[i] + 0.36;
          const a1 = ANG[(i + 1) % 4] - 0.36 + (i === 3 ? Math.PI * 2 : 0);
          const am = a0 + (a1 - a0) * ringIn;
          const ro = spin * (Math.PI / 180);
          const p = (a: number) => `${C0.x + R * Math.cos(a + ro)} ${C0.y + R * Math.sin(a + ro)}`;
          if (ringIn <= 0.01) return null;
          return <DrawPath key={i} d={`M ${p(a0)} A ${R} ${R} 0 0 1 ${p(am)}`} p={1} color={SEQ[i]} width={22} len={800} head />;
        })}
        {ringIn > 0.5 && <circle cx={C0.x + R * Math.cos(runner + (spin * Math.PI) / 180)} cy={C0.y + R * Math.sin(runner + (spin * Math.PI) / 180)} r={20} fill={P.paper} stroke={P.mustard} strokeWidth={8} opacity={prog(frame, LAP0 - 0.3, 0.3)} />}
      </svg>
      {/* playhead over the row */}
      <svg width={60} height={50} viewBox="0 0 60 50" style={{position: 'absolute', left: playX - 30, top: 380 + Math.sin(t * 8) * 4, opacity: prog(frame, A + 0.2, 0.3) * (1 - prog(frame, q('cue') - 0.2, 0.3))}}>
        <path d="M 4 4 L 56 4 L 30 44 Z" fill={P.plum} />
      </svg>
      {/* the catchy part ends and cues the beginning again */}
      <DrawPath d={`M ${ROW(3).x} ${430} C ${ROW(3).x - 60} 180 ${ROW(0).x + 60} 180 ${ROW(0).x} ${430}`} p={prog(frame, q('cue') - 0.1, 0.8)} color={P.crimson} width={12} len={1100} o={1 - prog(frame, LOOP_AT, 0.3)} />
      {SEQ.map((c, i) => {
        const row = ROW(i);
        const a = ANG[i] + (spin * Math.PI) / 180;
        const x = interpolate(morph, [0, 1], [row.x, C0.x + R * Math.cos(a)]);
        const y = interpolate(morph, [0, 1], [row.y, C0.y + R * Math.sin(a)]) - Math.sin(morph * Math.PI) * 60;
        const passed = prog(frame, A + 0.3 + (i / 3) * (q('ends') + 0.3 - A - 0.3) - 0.05, 0.12);
        const again = i === 0 ? prog(frame, q('again'), 0.15) * (1 - prog(frame, q('again') + 0.6, 0.4)) : 0;
        // during the loop each card lights as the runner passes it
        const ang = ((runner - ANG[i]) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const runLit = ringIn > 0.5 && t > LAP0 ? Math.max(0, 1 - ang / 1.2) : 0;
        const lit = Math.max(passed * (1 - prog(frame, q('cue'), 0.5)) * (i === 3 ? 1 : 0.55), again, runLit);
        const p = pop(frame, A + 0.05 + i * 0.07, 13);
        return (
          <div key={i} style={{position: 'absolute', left: x - SIZE / 2, top: y - SIZE * 0.54, transform: `scale(${p * (1 - morph * 0.18)})`}}>
            <SeqCard color={c} size={SIZE} lit={lit} seed={i} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: C0.x - 80, top: C0.y - 80, transform: `scale(${pop(frame, LOOP_AT + 0.6, 11)})`}}>
        <PlayIcon size={160} color={P.plum} replay spin={-spin * 2} />
      </div>
      <Tag x={C0.x} y={100} at={LOOP_AT + 0.2} title="A LOOP" color={P.crimson} align="center" size={64} />
      {/* Owen: hums along, then has had enough of the replay */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${(1 - pop(frame, A + 0.35, 14)) * -420}px)`}}>
        <Actor beats={[[0, 'owen/relaxed-listening'], [q('replay') + 0.2, 'owen/frustrated-covering-ears']]} x={260} y={962} h={640} shadow={0.25} />
      </div>
      {/* replay counter */}
      <div style={{position: 'absolute', left: C0.x, top: 960, transform: `translate(-50%, -50%) scale(${pop(frame, q('replay') - 0.1, 12)})`, fontFamily: head, fontWeight: 700, fontSize: 60, color: P.paper, background: P.plum, padding: '6px 34px', borderRadius: 24, letterSpacing: 3}}>
        REPLAY × {Math.max(1, n)}
      </div>
      {/* easier to repeat meter */}
      <div style={{position: 'absolute', left: 1500, top: 250, opacity: easeIn, transform: `translateX(${(1 - easeIn) * 60}px)`}}>
        <div style={{fontFamily: head, fontWeight: 700, fontSize: 46, color: P.plum, letterSpacing: 2, marginBottom: 18, lineHeight: 1.05}}>
          EASIER
          <br />
          TO REPEAT
        </div>
        <div style={{position: 'relative', width: 110, height: 440, borderRadius: 55, background: `${P.plum}30`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${Math.min(100, 18 + laps(t) * 16)}%`, background: `linear-gradient(0deg, ${P.teal}, ${P.mustard})`, borderRadius: 55}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S7: SceneDef[] = [
  {
    from: A,
    C: Loop,
    enter: 'push',
    sfx: [
      sx(A, 'whoosh', 0.12),
      sx(q('cue') - 0.1, 'morph', 0.1),
      sx(q('again'), 'ding', 0.1),
      sx(LOOP_AT, 'swish', 0.12),
      ...LAP_TIMES.filter((x) => x < q('fades') - 0.3).map((x) => sx(x, 'tick', 0.12)),
    ],
  },
];
