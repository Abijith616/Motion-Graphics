import {SceneDef} from '../scene';
import {S1} from './s1_hook';
import {S2} from './s2_sequence';
import {S3} from './s3_trigger';
import {S4} from './s4_autoplay';
import {S5} from './s5_brain';
import {S6} from './s6_rebuild';
import {S7} from './s7_loop';
import {S8} from './s8_fade';
import {S9} from './s9_outro';

/** "Why songs get stuck" — scenes in order; each lasts until the next one starts. */
export const SCENES: SceneDef[] = [...S1, ...S2, ...S3, ...S4, ...S5, ...S6, ...S7, ...S8, ...S9];
