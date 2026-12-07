import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useCurrentFrame} from '../frame';
import {Bubble, DrawPath, Headline, SeqCard, Tag} from '../components/Music';
import {SunburstBg, Sprite} from '../components/Sprite';
import {Cast} from '../components/Cast';
import {bob, pop, prog} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, head} from '../theme';
import {q} from '../time';

const A = q('trigger') - 0.2;
const B = q('once') - 0.15;
const PW = 450;
const PH = 380;
const PX = [400, 960, 1520];
const PY = 230;

const Panel: React.FC<{i: number; at: number; label: string; bg: string; children: React.ReactNode}> = ({i, at, label, bg, children}) => {
  const frame = useCurrentFrame();
  const p = pop(frame, at, 12);
  const lift = prog(frame, q('start') - 0.1, 0.6);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: PX[i] - PW / 2, top: PY - lift * 70, width: PW, transform: `scale(${(0.5 + 0.5 * p) * (1 - lift * 0.14)}) rotate(${(1 - p) * (i - 1) * 8}deg)`, transformOrigin: '50% 0%', opacity: Math.min(1, p * 1.4)}}>
      <div style={{width: PW, height: PH, borderRadius: 34, background: P.paper, padding: 14, boxSizing: 'border-box', boxShadow: `0 14px 0 ${P.plum}33`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', background: bg}}>{children}</div>
      </div>
      <div style={{textAlign: 'center', marginTop: 22, fontFamily: head, fontWeight: 700, fontSize: 46, color: P.plum, letterSpacing: 2}}>{label}</div>
    </div>
  );
};

const Trigger: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const s0 = q('start');
  const chainY = 880;
  const cx = (i: number) => 735 + i * 150;
  const spark = prog(frame, s0 + 0.15, 0.55);
  const sparkPath = (u: number) => {
    // quadratic from the middle panel down to the first card
    const [x0, y0, x1, y1, x2, y2] = [960, 610, 700, 640, cx(0), chainY - 80];
    const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
    return [a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2];
  };
  const [spx, spy] = sparkPath(spark);
  return (
    <AbsoluteFill>
      <SunburstBg seed={3} />
      <Headline lines={['A SMALL TRIGGER']} x={960} y={50} at={A + 0.15} out={s0 - 0.3} size={110} align="center" color={P.plum} shadow={P.mustard} />

      <Panel i={0} at={q('word') - 0.1} label="A WORD" bg={P.mint}>
        {/* one floor, one scale: Maya is a little shorter than Owen */}
        <Cast who="maya" beats={[[0, 'Explaining / Open Smile']]} x={115} y={720} ppm={330} />
        <Cast who="owen" beats={[[0, 'Relaxed / Listening'], [q('word') + 0.55, 'Idea / Pointing Up']]} x={325} y={720} ppm={330} flip />
        <div style={{position: 'absolute', left: 150, top: 20, transform: `scale(${pop(frame, q('word') + 0.15, 11)})`, transformOrigin: '20% 100%'}}>
          <Bubble size={34}>“summer…”</Bubble>
        </div>
      </Panel>
      <Panel i={1} at={q('place') - 0.05} label="A PLACE" bg={P.cream}>
        <Img src={staticFile('art/bg/park.jpg')} style={{position: 'absolute', left: -60, top: -20, width: 620, height: 400, objectFit: 'cover', objectPosition: '75% 60%', transform: `scale(${1.15 + 0.04 * Math.sin(t)})`}} />
        <svg width={90} height={120} viewBox="0 0 90 120" style={{position: 'absolute', left: 170, top: 70 - (1 - pop(frame, q('place') + 0.25, 9)) * 120 + bob(frame, 4, 2)}}>
          <path d="M45 118 C 20 80 4 62 4 42 A 41 41 0 0 1 86 42 C 86 62 70 80 45 118 Z" fill={P.crimson} />
          <circle cx={45} cy={42} r={17} fill={P.paper} />
        </svg>
      </Panel>
      <Panel i={2} at={q('recent') - 0.05} label="A RECENT LISTEN" bg={P.plum}>
        {[0, 1, 2].map((k) => {
          const p = ((t * 0.8 + k / 3) % 1);
          return <div key={k} style={{position: 'absolute', left: 211 - 40 - p * 140, top: 180 - 40 - p * 140, width: 80 + p * 280, height: 80 + p * 280, borderRadius: '50%', border: `6px solid ${P.mustard}`, opacity: (1 - p) * 0.6}} />;
        })}
        <Sprite name="prop/phone" x={211} y={340} h={300} rot={Math.sin(frame / 10) * 3} />
        <div style={{position: 'absolute', right: 16, top: 16, background: P.mustard, color: P.plum, fontFamily: head, fontWeight: 700, fontSize: 26, padding: '6px 14px', borderRadius: 14}}>2 MIN AGO</div>
      </Panel>

      {/* ...can start that sequence */}
      {SEQ.map((c, i) => {
        const p = pop(frame, s0 - 0.05 + i * 0.06, 12);
        const lit = prog(frame, s0 + 0.7 + i * 0.28, 0.15);
        if (p <= 0.001) return null;
        return (
          <div key={i} style={{position: 'absolute', left: cx(i) - 60, top: chainY - 65, transform: `scale(${p})`}}>
            <SeqCard color={c} size={120} lit={lit} dim={1 - lit} seed={i + 4} />
          </div>
        );
      })}
      {[0, 1, 2].map((i) => (
        <DrawPath key={i} d={`M ${cx(i) + 66} ${chainY} L ${cx(i + 1) - 66} ${chainY}`} p={prog(frame, s0 + 0.78 + i * 0.28, 0.2)} color={P.paper} width={7} len={30} head={false} />
      ))}
      <DrawPath d="M 960 610 Q 700 640 735 800" p={prog(frame, s0 + 0.1, 0.5)} color={P.mustard} width={6} dash="4 16" head={false} len={400} o={1 - prog(frame, s0 + 0.9, 0.4)} />
      {spark > 0 && (
        <div style={{position: 'absolute', left: spx - 55, top: spy - 45, transform: `scale(${0.6 + 0.6 * prog(frame, s0 + 0.6, 0.15) * (1 - prog(frame, s0 + 0.9, 0.35))}) rotate(${frame * 8}deg)`, opacity: 1 - prog(frame, s0 + 1.0, 0.3)}}>
          <Sprite name="prop/burst" x={55} y={90} h={86} />
        </div>
      )}
      <Tag x={1470} y={chainY} at={s0 + 0.9} title="SEQUENCE STARTS" color={P.crimson} size={40} />
    </AbsoluteFill>
  );
};

export const S3: SceneDef[] = [
  {
    from: A,
    C: Trigger,
    enter: 'fade',
    sfx: [sx(A, 'swish', 0.12), sx(q('word') - 0.05, 'pop', 0.1), sx(q('place'), 'pop', 0.1), sx(q('recent'), 'pop', 0.1), sx(q('start') + 0.1, 'riser_short', 0.08), sx(q('start') + 0.65, 'pop_high', 0.12), ...[0, 1, 2, 3].map((i) => sx(q('start') + 0.7 + i * 0.28, 'tick', 0.1))],
  },
];

