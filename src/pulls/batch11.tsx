// Batch 11 (2026-12-24): Cyclops 1/1 Premiere Sketch (Marvel Vault). The user's earlier edit of this pull was REJECTED by
// Backyard Breaks: "too many unrelated meme overlays and heavy filters … clean edits with a clear hook that leads into the
// real pull". So: clean ShortPull — no memes, no emoji pops/bursts, no colour filter, no unrelated cutaways; the hook is the
// pull itself (blurred teaser of the card + hook text), straight into the build-up, slow-mo, reveal, real reaction.
import {ShortPull, shortMs, type ShortSpec} from './ShortPull';
import cyW from '../plans/data/pulls/p11_cyclops.words.json';
const R = '#E8202A', G = '#16A34A', GP = '#33E62E';
const SRC = 'pulls/p11_cyclops_sketch.mp4', REV = 39000, BLUR: [number, number, number, number] = [170, 720, 740, 1160];
const base = {src: SRC, words: cyW, reveal: REV, clean: true, title: ['CYCLOPS', '1 OF 1 SKETCH', 'MARVEL VAULT'] as [string, string, string],
  fix: {'101s': '1/1s', '101s.': '1/1s', Strum: '', '-bully!': '', '-bully': '', Ordo: 'ARTWORK', map: '', Hoblito: ''}, keys: ['SKETCH', 'SKETCHES', 'CYCLOPS?', 'CYCLOPS', 'MARVEL', '1/1S', 'EXPENSIVE', 'CRAZY,'],
  arrows: []};
const A: ShortSpec = {...base, style: 'box', textMs: 3000,
  segs: [{kind: 'stream', src: [46000, 47500], blur: BLUR}, {kind: 'stream', src: [24800, 26000]}, {kind: 'stream', src: [28500, 30400]}, {kind: 'stream', src: [33900, 37400]},
    {kind: 'stream', src: [38000, 39000], rate: 0.5}, {kind: 'stream', src: [39000, 41000]}, {kind: 'stream', src: [43600, 45200]}, {kind: 'stream', src: [49600, 51300]}],
  hookText: [[['THE MOST'], ['EXPENSIVE', R]], [['MARVEL PACK'], ['EVER?', G]]],
  music: {file: 'rapture.mp3', drop: 18400, level: 0.1}};
const B: ShortSpec = {...base, style: 'plain', textMs: 3000,
  segs: [{kind: 'stream', src: [47000, 48500], blur: BLUR, circle: [540, 1300, 430]}, {kind: 'stream', src: [30600, 37400]},
    {kind: 'stream', src: [38000, 39000], rate: 0.5}, {kind: 'stream', src: [39000, 41000]}, {kind: 'stream', src: [43600, 45200]}, {kind: 'stream', src: [49600, 51300]}],
  hookText: [[['WE PULLED A']], [['1 OF 1', GP], ['SKETCH…']]],
  music: {file: 'gigachad-theme.mp3', drop: 30100, level: 0.1}};
const C: ShortSpec = {...base, style: 'box', textMs: 3000,
  segs: [{kind: 'stream', src: [50000, 51500], blur: BLUR}, {kind: 'stream', src: [4300, 5800]}, {kind: 'stream', src: [24800, 26000]}, {kind: 'stream', src: [33900, 37400]},
    {kind: 'stream', src: [38000, 39000], rate: 0.5}, {kind: 'stream', src: [39000, 41000]}, {kind: 'stream', src: [43600, 45200]}, {kind: 'stream', src: [50800, 52900]}],
  hookText: [[['HE ASKED FOR A'], ['SKETCH…', R]], [['AND GOT'], ['THIS', G]]],
  music: {file: 'neon-blade.mp3', drop: 10200, level: 0.1}};
export const B11: [string, ShortSpec][] = [['B11CyclopsA', A], ['B11CyclopsB', B], ['B11CyclopsC', C]];
export const B11_COMPS: [string, () => JSX.Element, number][] = B11.map(([id, s]) => [id, () => <ShortPull s={s} />, shortMs(s)]);
