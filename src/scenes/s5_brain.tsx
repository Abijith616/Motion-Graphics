import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {DrawPath, Note, Tag} from '../components/Music';
import {MindBg, Sprite} from '../components/Sprite';
import {bob, pop, prog} from '../lib';
import {SceneDef, sx} from '../scene';
import {P} from '../theme';
import {q} from '../time';

const A = q('hearing') - 0.2;

/** Brain placement helpers: the cut-out brain is 1046x892; (u, v) are fractions of it. */
export const BRAIN_AR = 1046 / 892;
export const brainPt = (cx: number, cy: number, w: number, u: number, v: number) => {
  const h = w / BRAIN_AR;
  return {x: cx - w / 2 + u * w, y: cy - h / 2 + v * h};
};
/** Region anchors on the drawn brain (stylised lobes: teal = temporal / hearing, upper red = frontal / planning). */
export const REG = {
  hearing: {u: 0.48, v: 0.56},
  planning: {u: 0.3, v: 0.2},
  words: {u: 0.16, v: 0.46},
  motor: {u: 0.47, v: 0.12},
};

/** Pulsing highlight over a brain region. */
export const RegionGlow: React.FC<{x: number; y: number; r: number; color: string; p: number}> = ({x, y, r, color, p}) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);
  return (
    <>
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, #FFFBEA 0%, ${color}99 35%, transparent 70%)`, opacity: p * (0.65 + 0.35 * pulse), mixBlendMode: 'screen'}} />
      {[0, 1].map((i) => {
        const k = ((frame / 30) * 0.8 + i * 0.5) % 1;
        return <div key={i} style={{position: 'absolute', left: x - r * (0.4 + k * 0.8), top: y - r * (0.4 + k * 0.8), width: r * (0.8 + k * 1.6), height: r * (0.8 + k * 1.6), borderRadius: '50%', border: `5px solid ${color}`, opacity: p * (1 - k) * 0.8}} />;
      })}
    </>
  );
};

const Brain: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const enter = pop(frame, A + 0.1, 14);
  const W = 880;
  const cx = 720;
  const cy = 540 + bob(frame, 6, 0.6);
  const hear = brainPt(cx, cy, W, REG.hearing.u, REG.hearing.v);
  const plan = brainPt(cx, cy, W, REG.planning.u, REG.planning.v);
  const hp = prog(frame, q('hearing'), 0.4);
  const mp = prog(frame, q('movement'), 0.4);
  const dimHear = 1 - 0.45 * mp;
  return (
    <AbsoluteFill>
      <MindBg cx={720} cy={540} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${0.7 + 0.3 * enter})`, transformOrigin: `${cx}px ${cy}px`, opacity: Math.min(1, enter * 1.5)}}>
        <Sprite name="prop/brain" x={cx} y={cy + W / BRAIN_AR / 2} h={W / BRAIN_AR} />
        <RegionGlow x={hear.x} y={hear.y} r={170} color={P.teal} p={hp * dimHear} />
        <RegionGlow x={plan.x} y={plan.y} r={150} color={P.crimson} p={mp} />
        {/* recreated sound: waves leaving the hearing area */}
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: prog(frame, q('recreate'), 0.4) * dimHear}}>
          {[0, 1, 2].map((i) => {
            const k = (t * 0.9 + i / 3) % 1;
            const r = 60 + k * 220;
            return <path key={i} d={`M ${hear.x + r * Math.cos(-0.5)} ${hear.y + r * Math.sin(-0.5)} A ${r} ${r} 0 0 1 ${hear.x + r * Math.cos(0.6)} ${hear.y + r * Math.sin(0.6)}`} fill="none" stroke={P.tealDeep} strokeWidth={8} strokeLinecap="round" opacity={(1 - k) * 0.85} />;
          })}
        </svg>
        {/* silent singing: soft notes rising from the planning area */}
        {new Array(5).fill(0).map((_, i) => {
          const k = (t * 0.55 + i / 5) % 1;
          return (
            <div key={i} style={{position: 'absolute', left: plan.x - 20 + Math.sin(k * 6 + i * 2) * 50, top: plan.y - 40 - k * 260, opacity: Math.sin(k * Math.PI) * prog(frame, q('sing'), 0.4) * 0.9, transform: `scale(${0.7 + k * 0.4})`}}>
              <Note size={46} color={P.crimsonDeep} kind={i % 2 ? 2 : 1} />
            </div>
          );
        })}
      </div>
      <DrawPath d={`M ${hear.x + 120} ${hear.y + 40} L 1250 ${700}`} p={prog(frame, q('hearing') + 0.1, 0.4)} color={P.tealDeep} width={6} head={false} len={700} o={enter * dimHear} />
      <Tag x={1260} y={700} at={q('hearing') + 0.3} title="HEARING AREAS" sub="recreate the sound" subAt={q('recreate')} color={P.teal} size={54} o={dimHear} />
      <DrawPath d={`M ${plan.x + 90} ${plan.y - 50} Q 1000 220 1250 300`} p={prog(frame, q('movement') + 0.05, 0.4)} color={P.crimsonDeep} width={6} head={false} len={800} />
      <Tag x={1260} y={300} at={q('movement') + 0.25} title="MOVEMENT PLANNING" sub="silently sing along" subAt={q('sing')} color={P.crimson} size={54} />
    </AbsoluteFill>
  );
};

export const S5: SceneDef[] = [
  {
    from: A,
    C: Brain,
    enter: 'iris',
    ix: 720,
    iy: 540,
    sfx: [sx(A, 'whoosh_deep', 0.14), sx(q('hearing') + 0.3, 'pop', 0.1), sx(q('recreate'), 'shimmer', 0.07), sx(q('movement') + 0.25, 'pop', 0.1)],
  },
];
