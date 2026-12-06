import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {BrandBackground, Wordmark, tagFont, BRAND} from '../brand/Noosphere';
import {Bubble, Note} from '../components/Music';
import {Backdrop} from '../components/Sprite';
import {Actor} from '../components/Pose';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, body} from '../theme';
import {DURATION_SEC, VO_END, q} from '../time';

const A = q('see') - 0.15;
const CARD = VO_END + 0.35; // brand end card wipes in after the last word

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = range(frame, A, CARD + 1, 0, 1);
  const wave = Math.sin(t * 10) * 4;
  const wipe = prog(frame, CARD, 0.7);
  const word = pop(frame, CARD + 0.35, 14);
  const tag = prog(frame, CARD + 0.9, 0.6);
  const btn = pop(frame, CARD + 1.3, 11);
  const press = prog(frame, CARD + 2.5, 0.12) * (1 - prog(frame, CARD + 2.62, 0.15));
  const subbed = frame / 30 > CARD + 2.6;
  const endFade = prog(frame, DURATION_SEC - 0.6, 0.55);
  return (
    <AbsoluteFill>
      <Backdrop name="park" k={k} s0={1.08} s1={1.12} origin="50% 70%" />
      <Actor beats={[[0, 'maya/relaxed-holding-cup-aside'], [A + 0.35, 'maya/explaining-open-smile']]} x={820} y={1050} h={680} shadow={0.3} phase={1} />
      <Actor beats={[[0, 'owen/waving-smiling']]} x={1240} y={1050} h={700} rot={wave * 0.4} shadow={0.3} />
      <Actor beats={[[0, 'buddy/sitting-tongue-out']]} x={1530} y={1062} h={390} rot={Math.sin(t * 6) * 1.5} shadow={0.3} phase={2} />
      <div style={{position: 'absolute', left: 880, top: 250, transform: `scale(${pop(frame, A + 0.25, 10)})`, transformOrigin: '90% 100%'}}>
        <Bubble size={52} right>See you!</Bubble>
      </div>
      {new Array(6).fill(0).map((_, i) => {
        const p = ((t - A) * 0.5 + i / 6) % 1;
        return (
          <div key={i} style={{position: 'absolute', left: 400 + i * 230 + Math.sin(p * 6 + i) * 30, top: 700 - p * 600, opacity: Math.sin(p * Math.PI) * 0.8}}>
            <Note size={50} color={SEQ[i % 4]} kind={i % 2 ? 2 : 1} />
          </div>
        );
      })}

      {/* channel end card */}
      {wipe > 0 && (
        <AbsoluteFill style={{clipPath: `circle(${wipe * 1150}px at 960px 540px)`}}>
          <BrandBackground variant="dark">
            <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
              <div style={{transform: `translateY(-80px) scale(${0.8 + 0.2 * word})`, opacity: Math.min(1, word * 1.4)}}>
                <Wordmark variant="dark" size={300} />
              </div>
              <div style={{position: 'absolute', top: 640, fontFamily: tagFont, fontWeight: 800, fontSize: 46, letterSpacing: 4, color: BRAND.white, opacity: tag, transform: `translateY(${(1 - tag) * 16}px)`}}>
                The <span style={{color: BRAND.cyan}}>why</span> behind everything.
              </div>
              <div style={{position: 'absolute', top: 760, transform: `scale(${btn * (1 - press * 0.08)})`}}>
                <div style={{background: subbed ? '#3A3A3A' : '#E62117', color: '#fff', fontFamily: body, fontWeight: 900, fontSize: 44, padding: '18px 58px', borderRadius: 50, letterSpacing: 2, boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>{subbed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
              </div>
            </AbsoluteFill>
          </BrandBackground>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: endFade}} />
    </AbsoluteFill>
  );
};

export const S9: SceneDef[] = [
  {
    from: A,
    C: Outro,
    enter: 'push',
    sfx: [sx(A, 'whoosh', 0.1), sx(A + 0.25, 'pop', 0.1), sx(CARD, 'whoosh_deep', 0.12), sx(CARD + 1.3, 'pop', 0.1), sx(CARD + 2.5, 'click', 0.16)],
  },
];
