import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useCurrentFrame} from '../frame';
import {BrandBackground, Wordmark, tagFont, BRAND} from '../brand/Noosphere';
import {Bubble, Note} from '../components/Music';
import {Backdrop, FLOOR} from '../components/Sprite';
import {Cast, castTop} from '../components/Cast';
import {pop, prog, range} from '../lib';
import {SceneDef, sx} from '../scene';
import {P, SEQ, body} from '../theme';
import {DURATION_SEC, VO_END, q} from '../time';

const A = q('see') - 0.15;
const CARD = VO_END + 0.35;
const MAYA = {x: 1170, y: 1025};
const OWEN = {x: 1420, y: 1040};
const DOG = {x: 1640, y: 1050}; // brand end card wipes in after the last word

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = range(frame, A, CARD + 1, 0, 1);
  const wipe = prog(frame, CARD, 0.7);
  const oh = castTop('owen', 'Waving / Smiling', OWEN.x, OWEN.y, FLOOR.park(OWEN.y));
  const word = pop(frame, CARD + 0.35, 14);
  const tag = prog(frame, CARD + 0.9, 0.6);
  const btn = pop(frame, CARD + 1.3, 11);
  const press = prog(frame, CARD + 2.5, 0.12) * (1 - prog(frame, CARD + 2.62, 0.15));
  const subbed = frame / 30 > CARD + 2.6;
  const endFade = prog(frame, DURATION_SEC - 0.6, 0.55);
  return (
    <AbsoluteFill>
      <Backdrop name="park" k={k} s0={1} s1={1.03} origin="65% 90%">
        {/* the three of them on the near part of the park path, at the park's own scale */}
        <Cast who="maya" beats={[[0, 'Relaxed / Holding Cup Aside'], [A + 0.35, 'Explaining / Open Smile']]} x={MAYA.x} y={MAYA.y} ppm={FLOOR.park(MAYA.y)} />
        <Cast who="owen" beats={[[0, 'Waving / Smiling']]} x={OWEN.x} y={OWEN.y} ppm={FLOOR.park(OWEN.y)} />
        <Cast who="buddy" beats={[[0, 'Sitting / Tongue Out']]} x={DOG.x} y={DOG.y} ppm={FLOOR.park(DOG.y)} />
        <div style={{position: 'absolute', left: oh.x - 330, top: oh.y - 120, transform: `scale(${pop(frame, A + 0.25, 10)})`, transformOrigin: '90% 100%'}}>
          <Bubble size={44} right>See you!</Bubble>
        </div>
      </Backdrop>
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
