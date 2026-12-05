import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {useCurrentFrame} from '../frame';
import {Bars, Note, Tag} from '../components/Music';
import {MindBg, Sprite} from '../components/Sprite';
import {bob, pop, prog} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, head} from '../theme';
import {q} from '../time';
import {BRAIN_AR, REG, RegionGlow, brainPt} from './s5_brain';

const A = q('doesnt') - 0.75;

/** A vinyl record: the whole song. */
const Record: React.FC<{size: number; spin: number; glow?: number}> = ({size, spin, glow = 0}) => (
  <div style={{position: 'relative', width: size, height: size}}>
    <div style={{position: 'absolute', inset: -size * 0.35, borderRadius: '50%', background: `radial-gradient(circle, ${P.mustard}CC 0%, transparent 65%)`, opacity: glow}} />
    <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', transform: `rotate(${spin}deg)`}}>
      <circle cx={50} cy={53} r={48} fill={P.plumDeep} opacity={0.3} />
      <circle cx={50} cy={50} r={48} fill={P.navy} />
      {[42, 36, 30].map((r) => (
        <circle key={r} cx={50} cy={50} r={r} fill="none" stroke="#2E2E4E" strokeWidth={1.2} />
      ))}
      <path d="M 22 24 A 38 38 0 0 1 50 12" fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={4} strokeLinecap="round" />
      <circle cx={50} cy={50} r={17} fill={P.crimson} />
      <circle cx={50} cy={50} r={17} fill="none" stroke={P.mustard} strokeWidth={2} />
      <circle cx={50} cy={50} r={3} fill={P.cream} />
    </svg>
  </div>
);

const Chip: React.FC<{color: string; label: string; icon: React.ReactNode}> = ({color, label, icon}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, background: color, padding: '14px 28px 14px 18px', borderRadius: 26, boxShadow: `0 8px 0 ${P.plum}44`, whiteSpace: 'nowrap'}}>
    {icon}
    <div style={{fontFamily: head, fontWeight: 700, fontSize: 44, color: P.paper, letterSpacing: 2}}>{label}</div>
  </div>
);

const Mouth: React.FC = () => {
  const frame = useCurrentFrame();
  const o = 6 + Math.abs(Math.sin(frame / 3)) * 10;
  return (
    <svg width={56} height={44} viewBox="0 0 56 44">
      <path d={`M 6 18 Q 28 ${18 - 6} 50 18 Q 28 ${18 + o + 8} 6 18 Z`} fill={P.plum} />
      <path d={`M 14 ${20 + o * 0.4} Q 28 ${22 + o} 42 ${20 + o * 0.4}`} fill={P.coral} />
    </svg>
  );
};

const Rebuild: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const split = q('different') - 0.2;
  // part 1: the record in "one place"
  const recIn = pop(frame, A + 0.2, 13);
  const part1Out = prog(frame, split - 0.3, 0.5);
  const xStamp = pop(frame, q('oneplace') + 0.25, 9);
  // part 2: brain, three pieces, rebuild
  const brainIn = pop(frame, split, 14);
  const W = 760;
  const cx = 960;
  const cy = 610 + bob(frame, 5, 0.6);
  const pieces = [
    {key: 'sound', at: q('sound'), reg: REG.hearing, color: P.teal, label: 'SOUND', icon: <Bars n={5} w={60} h={40} color={P.paper} live={1} />, dx: 60, dy: 20},
    {key: 'words', at: q('words'), reg: REG.words, color: P.crimson, label: 'WORDS', icon: <div style={{fontFamily: head, fontWeight: 700, fontSize: 34, color: P.crimson, background: P.paper, borderRadius: 14, padding: '2px 10px'}}>la la</div>, dx: -40, dy: 0},
    {key: 'moves', at: q('movements'), reg: REG.motor, color: P.mustardDeep, label: 'MOVEMENTS', icon: <Mouth />, dx: 0, dy: -30},
  ];
  const recPos = {x: 960, y: 175};
  const together = prog(frame, q('together') - 0.05, 0.6);
  const merged = pop(frame, q('together') + 0.5, 10);
  const chipXY = (i: number) => {
    const p = pieces[i];
    const r = brainPt(cx, cy, W, p.reg.u, p.reg.v);
    return {x: r.x + p.dx, y: r.y + p.dy};
  };
  const links = prog(frame, q('rebuild'), 0.6) * (1 - together);
  return (
    <AbsoluteFill>
      <MindBg cx={960} cy={560} inner="#FFF6E2" outer="#F0D3A0" />
      {/* part 1 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - part1Out}}>
        <div style={{position: 'absolute', left: 960 - 160, top: 500 - 160, transform: `scale(${recIn})`}}>
          <Record size={320} spin={frame * 3} />
        </div>
        <svg width={120} height={160} viewBox="0 0 90 120" style={{position: 'absolute', left: 900, top: 120 - (1 - pop(frame, A + 0.6, 10)) * 100}}>
          <path d="M45 118 C 20 80 4 62 4 42 A 41 41 0 0 1 86 42 C 86 62 70 80 45 118 Z" fill={P.plum} />
          <circle cx={45} cy={42} r={17} fill={P.paper} />
        </svg>
        <Tag x={960} y={760} at={A + 0.7} title="ONE PLACE?" color={P.plum} align="center" size={60} />
        <svg width={460} height={460} viewBox="0 0 100 100" style={{position: 'absolute', left: 730, top: 270, transform: `scale(${xStamp}) rotate(${(1 - xStamp) * 30}deg)`, opacity: Math.min(1, xStamp * 2)}}>
          <path d="M 14 14 L 86 86 M 86 14 L 14 86" stroke={P.crimson} strokeWidth={13} strokeLinecap="round" />
        </svg>
      </div>

      {/* part 2 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${0.6 + 0.4 * brainIn})`, transformOrigin: `${cx}px ${cy}px`, opacity: Math.min(1, brainIn * 1.5)}}>
        <Sprite name="prop/brain" x={cx} y={cy + W / BRAIN_AR / 2} h={W / BRAIN_AR} />
        {pieces.map((p, i) => {
          const r = brainPt(cx, cy, W, p.reg.u, p.reg.v);
          return <RegionGlow key={p.key} x={r.x} y={r.y} r={120} color={p.color} p={prog(frame, p.at + 0.3, 0.3) * (1 - together)} />;
        })}
      </div>
      {/* links between the pieces while they rebuild */}
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: links}}>
        {[0, 1, 2].map((i) => {
          const a = chipXY(i);
          const b = chipXY((i + 1) % 3);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.plum} strokeWidth={6} strokeDasharray="2 16" strokeLinecap="round" strokeDashoffset={-frame * 2} />
              {[0, 1].map((j) => {
                const k = (t * 0.9 + j * 0.5) % 1;
                return <circle key={j} cx={a.x + (b.x - a.x) * k} cy={a.y + (b.y - a.y) * k} r={10} fill={P.mustard} opacity={len > 0 ? 1 : 0} />;
              })}
            </g>
          );
        })}
      </svg>
      {pieces.map((p, i) => {
        const fly = prog(frame, p.at - 0.15, 0.55);
        if (fly <= 0) return null;
        const dst = chipXY(i);
        const back = together;
        const x = interpolate(fly, [0, 1], [recPos.x, dst.x]) + (recPos.x - dst.x) * back;
        const y = interpolate(fly, [0, 1], [recPos.y, dst.y]) - Math.sin(fly * Math.PI) * 120 + (recPos.y - dst.y) * back;
        return (
          <div key={p.key} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.5 + 0.5 * fly) * (1 - back * 0.7)})`, opacity: 1 - prog(frame, q('together') + 0.45, 0.15)}}>
            <Chip color={p.color} label={p.label} icon={p.icon} />
          </div>
        );
      })}
      {/* the whole song: splits apart, then is rebuilt */}
      <div style={{position: 'absolute', left: recPos.x - 90, top: recPos.y - 90, transform: `scale(${Math.max(0, pop(frame, split + 0.1, 12) * (1 - prog(frame, q('sound') - 0.2, 0.3)) + merged * 1.15)})`}}>
        <Record size={180} spin={frame * 4} glow={merged} />
      </div>
      {merged > 0.05 &&
        new Array(8).fill(0).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const k = prog(frame, q('together') + 0.5, 1.2);
          return (
            <div key={i} style={{position: 'absolute', left: recPos.x + Math.cos(a) * (90 + k * 180) - 18, top: recPos.y + Math.sin(a) * (60 + k * 110) - 25, opacity: 1 - k, transform: `scale(${0.6 + 0.6 * k})`}}>
              <Note size={50} color={SEQ[i % 4]} kind={i % 2 ? 2 : 1} />
            </div>
          );
        })}
    </AbsoluteFill>
  );
};

export const S6: SceneDef[] = [
  {
    from: A,
    C: Rebuild,
    enter: 'fade',
    sfx: [
      sx(A + 0.2, 'pop', 0.1),
      sx(q('oneplace') + 0.25, 'stamp', 0.16),
      sx(q('different') - 0.1, 'whoosh', 0.12),
      sx(q('sound') - 0.1, 'swish', 0.1),
      sx(q('words') - 0.1, 'swish', 0.1),
      sx(q('movements') - 0.1, 'swish', 0.1),
      sx(q('together') + 0.45, 'success', 0.14),
    ],
  },
];
