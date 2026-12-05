import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import {LogoTransition} from './brand/Noosphere';
import {useCurrentFrame} from './frame';
import {f, prog} from './lib';
import {SceneDef} from './scene';
import {SCENES} from './scenes';
import {DURATION_SEC, INTRO, VO_END} from './time';

export {DURATION_SEC};

/** Music bed level under the voice (bed is ~-12 LUFS on its own; this puts it ~18 dB under the VO). */
const MUSIC_VOL = 0.12;
const MUSIC_OPEN = 0.3;
const TR = 0.55; // scene transition length, seconds

const SceneLayer: React.FC<{def: SceneDef; to: number; next?: SceneDef}> = ({def, to, next}) => {
  const frame = useCurrentFrame();
  const enter = def.enter ?? 'fade';
  const inP = prog(frame, def.from, enter === 'iris' ? 0.7 : TR);
  const outP = prog(frame, to, TR);
  let style: React.CSSProperties = {};
  if (enter === 'fade') style.opacity = inP;
  if (enter === 'iris') style.clipPath = `circle(${inP * 2300}px at ${def.ix ?? 960}px ${def.iy ?? 540}px)`;
  if (enter === 'push') style.transform = `translateX(${(1 - inP) * 1920}px)`;
  // outgoing: slide away when the next scene pushes in, otherwise hold still underneath it
  if (next?.enter === 'push' && outP > 0) style.transform = `${style.transform ?? ''} translateX(${-outP * 640}px)`;
  const drift = interpolate(frame, [f(def.from), f(to + TR)], [1, 1.02], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={style}>
      <AbsoluteFill style={{transform: `scale(${drift})`}}>
        <def.C />
      </AbsoluteFill>
      {next?.enter === 'push' && outP > 0 && <AbsoluteFill style={{background: '#181830', opacity: outP * 0.35}} />}
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rf = (sec: number) => Math.round(sec * fps); // seconds → render frames

  return (
    <AbsoluteFill style={{background: '#050505'}}>
      {/* channel sting, then the first scene irises open over it */}
      {frame < f(INTRO + 1) && (
        <Sequence durationInFrames={rf(INTRO + 1)} layout="absolute-fill">
          <LogoTransition delay={0.15} hold={0.75} wipe={0.7} />
        </Sequence>
      )}
      {SCENES.map((s, i) => {
        const next = SCENES[i + 1];
        const to = next ? next.from : DURATION_SEC + 1;
        const a = f(s.from) - 1;
        const b = f(to + TR) + 1;
        return frame >= a && frame <= b ? <SceneLayer key={i} def={s} to={to} next={next} /> : null;
      })}

      <Sequence from={rf(INTRO)} layout="none">
        <Html5Audio src={staticFile('voiceover.wav')} volume={1} />
      </Sequence>
      {/* louder where nobody is talking: logo sting and end card */}
      <Html5Audio
        src={staticFile('music.wav')}
        volume={(fr) =>
          interpolate(fr, [0, rf(INTRO - 0.4), rf(INTRO + 0.2), rf(VO_END + 0.1), rf(VO_END + 0.8)], [MUSIC_OPEN, MUSIC_OPEN, MUSIC_VOL, MUSIC_VOL, MUSIC_OPEN], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      {SCENES.flatMap((s) => s.sfx ?? []).map((x, i) => (
        <Sequence key={`sfx${i}`} from={Math.max(0, rf(x.t))} durationInFrames={rf(4)} layout="none">
          <Html5Audio src={staticFile(`sfx/${x.s}.wav`)} volume={x.v ?? 0.18} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
