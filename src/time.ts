import TL from './timeline.json';
import {Q, QE} from './cues';

/** Seconds of channel logo sting before the voice-over starts. */
export const INTRO = TL.intro;
/** Whole video length in seconds: sting + voice-over + outro card. Must match .github/workflows/render.yml. */
export const DURATION_SEC = TL.intro + TL.voEnd + TL.tail;
export const VO_END = TL.intro + TL.voEnd;

/** Video time (s) when a cue phrase starts / ends being spoken. */
export const q = (k: keyof typeof Q) => INTRO + Q[k];
export const qe = (k: keyof typeof QE) => INTRO + QE[k];
