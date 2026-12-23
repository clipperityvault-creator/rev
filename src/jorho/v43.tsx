// v43 (user 2026-11-28): keep the ORIGINAL Jorho format on every video (black top + bottom, video box, top line + emoji,
// one-word captions, green/red/yellow flashes with ding / cha-ching / wrong). What changes per video, like BBreaks_Grail:
//   · how it begins (opening hook)  · the pop-up images (memes + people, never the same photo twice)
//   · the VFX package  · a different famous song for every video (drop on the reveal, ~15 dB under the voices)
import type {CSSProperties} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import SPK50 from './data/spk50.json';
import {Cam, FPS, Music, SfxTrack, SpeechTrack, camRect, ease, pop, sfx, type CamCfg, type Seat} from '../e3/kit';
import {Frame, GREEN, OneWord, RED, Tints, strobe, type Word} from './kit';
import {Rain} from './pod7';
import {MONT} from '../e3/bars';
import {V41_CFG, tightKeep, v36, type Spec} from './clips';
import {TOP42} from './looks42';
import v36Music from './v36_music.json';
import {loadFont} from '@remotion/fonts';
import {T56} from './data/t56';
import CU56 from './data/cu56.json';
import {segRate, timeline, type Seg, type Track} from '../e3/kit';
import {wordsFrom} from './kit';
loadFont({family: 'Lilita One', url: staticFile('fonts/lilita-one-400-normal.woff2'), weight: '400'});
loadFont({family: 'G Bangers', url: staticFile('fonts/bangers-400-normal.woff2'), weight: '400'});
loadFont({family: 'G Anton', url: staticFile('fonts/anton-400-normal.woff2'), weight: '400'});
loadFont({family: 'G Bungee', url: staticFile('fonts/bungee-400-normal.woff2'), weight: '400'});
loadFont({family: 'G Marker', url: staticFile('fonts/permanent-marker-400-normal.woff2'), weight: '400'});
loadFont({family: 'G Unbounded', url: staticFile('fonts/unbounded-800-normal.woff2'), weight: '800'});
loadFont({family: 'G Archivo', url: staticFile('fonts/archivo-black-400-normal.woff2'), weight: '400'});

type Open = 'tease' | 'teaseAfter' | 'zoom' | 'cast' | 'memeOpen' | 'question' | 'flash' | 'glitch';
type Vfx = 'rgbPunch' | 'shakePunch' | 'wobble' | 'whip' | 'leak' | 'grain' | 'vhs' | 'vignette' | 'bloom' | 'bwReveal';
type MemeStyle = 'card' | 'polaroid' | 'sticker' | 'round' | 'plain' | 'tv' | 'comic' | 'tape';
type Var = {open: Open; vfx: Vfx[]; meme: MemeStyle; song: string; drop?: number; from?: number; q?: string; openMeme?: string; cast?: string[]; people?: [RegExp, string][];
  // v44 (user 2026-11-30): hand-placed memes (1-2 per video, only at the real moment), new caption style, teen titles
  memeAt?: [number, string][]; cap?: 'teen' | 'lilita'; title?: [string, string];
  // v45 white style (user ref @backyardbreaksteam): white top/bottom, black caps title with *outlined* and _orange_ words + emojis, big centered memes
  white?: boolean; emojis?: string[]; capEmoji?: [RegExp, string][];
  // v46: bottom white bar — 'wait for it' line before the reveal, a comment question after it
  wait?: [string, string]; cta?: [string, string];
  // v52: a collage of players rising in on the first word matching re (different players every video)
  collage?: [RegExp, string[]];
  // v53 (user ref 2026-12-05, black top/bottom): plain white title, small one-word captions, close-ups of whoever talks,
  // collage stays up until the answer, 'mystery' cold open (name bleeped, mouth pixelated, silhouette), kept thinking pause
  blk?: boolean; spd?: number;
  // v55 (user 2026-12-07): centre sticker collage; not every edit opens with a rewind — the hand-off after the cold open
  // and a device over the thinking pause change per version
  center?: boolean; trans?: 'rewind' | 'earlier' | 'backup' | 'flash'; muteOut?: [number, number][]; pyramid?: boolean; pyrSlide?: boolean; look?: string; grade?: string; pop?: 'strip' | 'fan' | 'orbs'; revFx?: 'heartbeat' | 'glitch'; pauseFx?: 'countdown' | 'loading' | 'zoom'; cut?: [RegExp, string, string][]; cu?: [number, 'L' | 'M' | 'R' | 'P'][]; until?: RegExp; mystery?: boolean; pitch?: number; collageAt?: number; fxAdd?: [number, string, number, number?][]};
// fresh memes for v44 (never used in an earlier batch); each keeps its own sound
const NEW_MEMES: Record<string, {img: string; sfx: string; vol: number; ms: number}> = {
  nick: {img: 'nick.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400}, leopoint: {img: 'leopoint.jpg', sfx: 'vine-boom', vol: 0.32, ms: 1300},
  kermit: {img: 'kermit.jpg', sfx: 'meme-tada', vol: 0.3, ms: 1300}, spongeshock: {img: 'spongeshock.jpg', sfx: 'gasp', vol: 0.4, ms: 1200},
  krabs: {img: 'krabs.jpg', sfx: 'fast-whoosh', vol: 0.35, ms: 1100}, headout: {img: 'headout.jpg', sfx: 'spongebob-boowomp', vol: 0.4, ms: 1400},
  mjcry: {img: 'mjcry.jpg', sfx: 'meme-violin', vol: 0.3, ms: 1700}, mathlady: {img: 'mathlady.jpg', sfx: 'jeopardy-think', vol: 0.3, ms: 1500},
  smudge: {img: 'smudge.jpg', sfx: 'meme-dundun', vol: 0.35, ms: 1300}, squidward: {img: 'squidward.jpg', sfx: 'crickets', vol: 0.35, ms: 1500},
  blinking: {img: 'blinking.jpg', sfx: 'taco-bell-bong', vol: 0.3, ms: 1300}, dwight: {img: 'dwight.jpg', sfx: 'bruh', vol: 0.4, ms: 1200},
  gus: {img: 'gus.jpg', sfx: 'rizz-sound-effect', vol: 0.3, ms: 1400}, jim: {img: 'jim.jpg', sfx: 'vine-boom', vol: 0.32, ms: 1300},
  koala: {img: 'koala.jpg', sfx: 'gasp', vol: 0.4, ms: 1200}, kombucha: {img: 'kombucha.jpg', sfx: 'bruh', vol: 0.4, ms: 1200},
  patrick2: {img: 'patrick2.jpg', sfx: 'anime-wow', vol: 0.32, ms: 1300}, scottno: {img: 'scottno.jpg', sfx: 'oh-hell-nah', vol: 0.35, ms: 1300},
  steve: {img: 'steve.jpg', sfx: 'meme-impact', vol: 0.35, ms: 1300}, tiredsponge: {img: 'tiredsponge.jpg', sfx: 'meme-violin', vol: 0.3, ms: 1600},
  // v51 (nba goat variants) — never used before
  disastergirl: {img: 'disastergirl.jpg', sfx: 'bass-boosted-vine-boom', vol: 0.28, ms: 1300}, charlie: {img: 'charlie.jpg', sfx: 'meme-dundun', vol: 0.35, ms: 1400},
  fry: {img: 'fry.jpg', sfx: 'bruh', vol: 0.4, ms: 1300}, thisisfine: {img: 'thisisfine.jpg', sfx: 'crickets', vol: 0.35, ms: 1500},
  // v56 (TLAW re-edits) — never used before
  panik: {img: 'panik.jpg', sfx: 'gasp', vol: 0.4, ms: 1300}, seagull: {img: 'seagull.jpg', sfx: 'oh-hell-nah', vol: 0.35, ms: 1400},
  aliens: {img: 'aliens.jpg', sfx: 'anime-wow', vol: 0.3, ms: 1400}, catyell: {img: 'catyell.jpg', sfx: 'fahhh', vol: 0.32, ms: 1300},
  scientist: {img: 'scientist.jpg', sfx: 'rizz-sound-effect', vol: 0.3, ms: 1400}, bernie: {img: 'bernie.jpg', sfx: 'taco-bell-bong', vol: 0.3, ms: 1400},
  oprah: {img: 'oprah.jpg', sfx: 'crowd-cheer', vol: 0.28, ms: 1500}, spiderpoint: {img: 'spiderpoint.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400},
  reaper: {img: 'reaper.jpg', sfx: 'metal-pipe-clang', vol: 0.28, ms: 1300}, lookatme: {img: 'lookatme.jpg', sfx: 'boxing-bell', vol: 0.32, ms: 1400},
  animehide: {img: 'animehide.jpg', sfx: 'spongebob-boowomp', vol: 0.4, ms: 1400}, megamindpeek: {img: 'megamindpeek.jpg', sfx: 'meme-dundun', vol: 0.35, ms: 1300},
  badluck: {img: 'badluck.jpg', sfx: 'meme-trombone', vol: 0.3, ms: 1500}, handshake: {img: 'handshake.jpg', sfx: 'meme-tada', vol: 0.3, ms: 1300},
  changemymind: {img: 'changemymind.jpg', sfx: 'bruh', vol: 0.4, ms: 1300}, trophy: {img: 'trophy.jpg', sfx: 'air-horn', vol: 0.22, ms: 1300},
  alwayshasbeen: {img: 'alwayshasbeen.jpg', sfx: 'vine-boom', vol: 0.32, ms: 1400},
  yallgot: {img: 'yallgot.jpg', sfx: 'meme-dundun', vol: 0.35, ms: 1400},
  disappointed: {img: 'disappointed.jpg', sfx: 'bruh', vol: 0.4, ms: 1400}, unsettledtom: {img: 'unsettledtom.jpg', sfx: 'record-scratch', vol: 0.35, ms: 1400},
  undertaker: {img: 'undertaker.jpg', sfx: 'mg-boom', vol: 0.35, ms: 1500},
  thinking: {img: 'thinking.jpg', sfx: 'jeopardy-think', vol: 0.3, ms: 1500}, gravedance: {img: 'gravedance.jpg', sfx: 'sitcom-laugh', vol: 0.35, ms: 1500},
  cmon: {img: 'cmon.jpg', sfx: 'meme-bonk', vol: 0.4, ms: 1300},
  drake: {img: 'drake.jpg', sfx: 'vine-boom', vol: 0.32, ms: 1400}, doge: {img: 'doge.jpg', sfx: 'anime-wow', vol: 0.32, ms: 1400},
  boyfriend: {img: 'boyfriend.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400}, boromir: {img: 'boromir.jpg', sfx: 'meme-dundun', vol: 0.35, ms: 1400},
  twobuttons: {img: 'twobuttons.jpg', sfx: 'heartbeat-loud', vol: 0.4, ms: 1500}, buffdoge: {img: 'buffdoge.jpg', sfx: 'air-horn', vol: 0.3, ms: 1400},
  interesting: {img: 'interesting.jpg', sfx: 'meme-orch', vol: 0.3, ms: 1400}, hannibal: {img: 'hannibal.jpg', sfx: 'mg-boom', vol: 0.35, ms: 1400},
  buzz: {img: 'buzz.jpg', sfx: 'meme-tada', vol: 0.3, ms: 1400}, successkid: {img: 'successkid.jpg', sfx: 'crowd-cheer', vol: 0.3, ms: 1400},
  gettingpaid: {img: 'gettingpaid.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400}, theydontknow: {img: 'theydontknow.jpg', sfx: 'crickets', vol: 0.35, ms: 1500},
  bus: {img: 'bus.jpg', sfx: 'meme-violin', vol: 0.3, ms: 1500},
  yoda: {img: 'yoda.jpg', sfx: 'meme-dundun', vol: 0.3, ms: 1400}, surprisedpikachu: {img: 'pikachu2.jpg', sfx: 'gasp', vol: 0.4, ms: 1300},
  monkeypuppet: {img: 'monkeypuppet.jpg', sfx: 'meme-lwk', vol: 0.3, ms: 1400}, rollsafe: {img: 'rollsafe.jpg', sfx: 'jorho-ting', vol: 0.35, ms: 1300},
  poohfancy: {img: 'poohfancy.jpg', sfx: 'rizz-sound-effect', vol: 0.3, ms: 1400}, rocklook: {img: 'rocklook.jpg', sfx: 'record-scratch', vol: 0.3, ms: 1400},
  harold: {img: 'harold.jpg', sfx: 'spongebob-boowomp', vol: 0.35, ms: 1400}, leocheers: {img: 'leocheers.jpg', sfx: 'crowd-cheer', vol: 0.3, ms: 1400},
  pablo: {img: 'pablo.jpg', sfx: 'crickets', vol: 0.35, ms: 1500}, hamster: {img: 'hamster.jpg', sfx: 'meme-impact', vol: 0.35, ms: 1300},
  spongesad: {img: 'spongesad.jpg', sfx: 'meme-trombone', vol: 0.3, ms: 1400}, cryingcat: {img: 'cryingcat.jpg', sfx: 'oh-hell-nah', vol: 0.35, ms: 1400},
  shockfahh: {img: 'shocked.jpg', sfx: 'fahhh', vol: 0.45, ms: 1500},
  batmanslap: {img: 'batmanslap.jpg', sfx: 'meme-impact', vol: 0.35, ms: 1400}, bikefall: {img: 'bikefall2.jpg', sfx: 'meme-trombone', vol: 0.3, ms: 1500},
  spongeimagine: {img: 'spongeimagine.jpg', sfx: 'anime-wow', vol: 0.32, ms: 1400}, grandma: {img: 'grandma.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400},
  pigeon: {img: 'pigeon.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400}, skeleton: {img: 'skeleton.jpg', sfx: 'crickets', vol: 0.35, ms: 1500},
  mockingsponge: {img: 'mockingsponge.jpg', sfx: 'record-scratch', vol: 0.35, ms: 1200}, pawnstars: {img: 'pawnstars.jpg', sfx: 'meme-trombone', vol: 0.3, ms: 1500},
  sleepingshaq: {img: 'sleepingshaq.jpg', sfx: 'spongebob-boowomp', vol: 0.4, ms: 1300}, wheremonkey: {img: 'wheremonkey.jpg', sfx: 'huh-cat', vol: 0.4, ms: 1400},
};

// songs: loudness measured (first 60 s, LUFS) so every bed sits where the reference bed sat (~15 dB under the voices)
const SONG_LUFS: Record<string, number> = {'montagem-pegadora': -4.7, 'funk-abnormal': -6.3, eclipser: -4.0, 'acido-iii': -7.9, 'amor-na-praia': -4.0, 'vem-pere-reka': -9.2,
  'funk-do-balkan': -6.5, 'tipo-insta-buzeira': -4.1, 'montagem-uranium': -3.5, 'funk-sigilo': -16.2, versatile: -9.6, 'tak-tak': -9.2, 'blue-yung-kai': -12.5,
  'lose-you-adturnup': -9.4, 'midnight-club': -13.2, 'joyful-chess-slowed': -9.9, 'interstellar-piano': -13.5, 'du-bist-full': -9.4, 'experience-einaudi': -14.6, 'montagem-alquimia': -5.4,
  sahara: -6.5, 'murder-in-my-mind': -3.8, 'close-eyes': -9.9, rapture: -7.1, 'scary-garry': -4.6, 'neon-blade': -5.1, 'why-not': -3.7, rave: -5.7, 'gigachad-theme': -8.2, 'lost-soul-down': -7.5,
  'metamorphosis-interworld': -5.5, 'automotivo-bibi-fogosa': -7.1, 'funk-infernal': -4.3, 'montagem-coma': -6.3, 'shadow-lady-phonk': -6.9, 'sleepwalker-akiaura': -8.6,
  'after-dark-mr-kitty': -12.0, 'brazilian-phonk-mano': -7.2, 'chase-atlantic-swim': -9.4, 'ego-phonk': -5.4, 'funk-do-bounce': -2.6, 'funk-estranho': -12.5,
  'gangsta-paradise-phonk': -12.8, 'kerosene-crystal-castles': -11.2, 'lovely-bastards-phonk': -8.0, 'matushka-ultrafunk': -9.5, 'meia-noite-phonk': -3.8,
  'montagem-bateu': -8.3, 'montagem-miau': -8.1, 'montagem-tomada': -9.0, 'pump-it-up-phonk': -8.8, 'sigma-boy': -7.6, 'slide-da-treme-melodia': -1.7,
  'tokyo-drift-phonk-remix': -5.7, 'tuca-donka': -6.6, 'montagem-rugada': -4.1, 'funk-de-beleza-phonk': -2.7, 'slay-phonk-eternxlkz': -6.1};
const BED_LUFS = [0, -19.5, -20.1, -21.5, -21.4];

const VARS: Record<string, Var> = {
  V41Playbook: {open: 'question', q: 'HOW MANY NEW PLAYS?!', vfx: ['grain', 'whip'], meme: 'polaroid', song: 'interstellar-piano', from: 20},
  V41Goat: {open: 'cast', cast: ['cutouts/jordan.png', 'people/lebron_espn.png', 'people/kobe_espn.png', 'people/curry_espn.png'], people: [[/^Dellavedova$/i, 'cutouts/delly3.png']],
    vfx: ['rgbPunch', 'bwReveal'], meme: 'card', song: 'montagem-pegadora', drop: 15.7},
  V41Presnap: {open: 'zoom', vfx: ['vignette', 'wobble'], meme: 'plain', song: 'experience-einaudi', from: 40},
  V41Ant: {open: 'tease', people: [[/^Richardson/i, 'people/ar_espn.png'], [/^(Peyton|Manning)$/i, 'cutouts/peyton.png']], vfx: ['shakePunch', 'leak'], meme: 'sticker', song: 'funk-abnormal', drop: 43.663},
  V41Golf: {open: 'cast', cast: ['people/tiger_espn.png'], vfx: ['grain', 'bloom'], meme: 'round', song: 'blue-yung-kai', from: 30},
  V41Fans: {open: 'memeOpen', openMeme: 'huh', vfx: ['vhs', 'whip'], meme: 'tv', song: 'tak-tak', from: 0},
  V41Coen: {open: 'question', q: 'LISTEN TO WHAT HE SAID', vfx: ['leak', 'wobble'], meme: 'polaroid', song: 'lose-you-adturnup', from: 30},
  V41Ticket: {open: 'teaseAfter', vfx: ['bloom', 'shakePunch'], meme: 'tape', song: 'amor-na-praia', drop: 13.5},
  V41Slab: {open: 'flash', people: [[/^Tiger/i, 'cutouts/tiger.png']], vfx: ['rgbPunch', 'grain'], meme: 'comic', song: 'eclipser', drop: 12.666},
  V41Josh: {open: 'cast', cast: ['people/allen_bills.png', 'people/hinesallen_espn.png'], people: [[/^Hines$/i, 'cutouts/hines_allen.png']], vfx: ['shakePunch', 'bwReveal'], meme: 'sticker', song: 'vem-pere-reka', drop: 21.1},
  V41Neck: {open: 'memeOpen', openMeme: 'leolaugh', people: [[/^Mills$/i, 'people/mills_espn.png'], [/^Glennon$/i, 'people/glennon_espn.png']], vfx: ['wobble', 'vhs'], meme: 'card', song: 'funk-do-balkan', drop: 11.9},
  V41Lair: {open: 'glitch', vfx: ['rgbPunch', 'vignette'], meme: 'tv', song: 'joyful-chess-slowed', from: 10},
  V41Rogers: {open: 'tease', people: [[/^Rogers$/i, 'people/rodgers_espn.png']], vfx: ['whip', 'bloom'], meme: 'comic', song: 'montagem-uranium', drop: 36.983},
  V41Celly: {open: 'zoom', vfx: ['leak', 'grain'], meme: 'round', song: 'versatile', from: 20},
  V41Packs: {open: 'question', q: 'EVERY CARD IS HIM??', people: [[/^(Lawrence|TLAW)$/i, 'people/lawrence_espn.png']], vfx: ['bwReveal', 'whip'], meme: 'polaroid', song: 'tipo-insta-buzeira', drop: 19.3},
  V41Nt: {open: 'teaseAfter', people: [[/^(Justin|Fields)/i, 'people/fields_espn.png']], vfx: ['vhs', 'shakePunch'], meme: 'plain', song: 'acido-iii', drop: 21.073},
  V41Enter: {open: 'flash', vfx: ['bloom', 'rgbPunch'], meme: 'tape', song: 'du-bist-full', from: 0},
  V41Redeem: {open: 'glitch', vfx: ['grain', 'wobble'], meme: 'card', song: 'funk-sigilo', drop: 36.936},
  V41Peyton: {open: 'cast', cast: ['people/peyton_espn.png'], vfx: ['leak', 'vignette'], meme: 'sticker', song: 'midnight-club', from: 20},
};
const OPEN_MEME: Record<string, {img: string; sfx: string; key: string}> = {huh: {img: 'huh.jpg', sfx: 'huh-cat', key: 'huh'}, leolaugh: {img: 'leolaugh.jpg', sfx: 'sitcom-laugh', key: 'leolaugh'}};
const MEME_KEY_OF_IMG: Record<string, string> = {'huh.jpg': 'huh', 'leolaugh.jpg': 'leolaugh'};

const shotAt = (shots: [number, Seat][], o: number) => shots.reduce<Seat>((w, [t, s]) => (o >= t ? s : w), 'W');
const BW = 1080, BH = 1077;

const MemeBox = ({o, at, to, img, left, style}: {o: number; at: number; to: number; img: string; left: boolean; style: MemeStyle}) => {
  // user 2026-11-30: memes just POP — on screen at full size on their frame, gone on their last frame (no grow-in / shrink-out)
  if (o < at || o >= to) return null;
  const p = 1, out = 1;
  const fr: CSSProperties = ({
    card: {border: '7px solid #fff', borderRadius: 14, boxShadow: '0 12px 28px rgba(0,0,0,.6)'}, polaroid: {border: '14px solid #fff', borderBottomWidth: 54, boxShadow: '0 14px 30px rgba(0,0,0,.55)'},
    sticker: {border: '12px solid #fff', borderRadius: 34}, round: {borderRadius: 48, boxShadow: '0 16px 36px rgba(0,0,0,.55)'}, plain: {borderRadius: 6},
    tv: {border: '16px solid #1b1b1b', borderRadius: 30, boxShadow: '0 0 0 4px #555'}, comic: {border: '9px solid #111', boxShadow: '10px 10px 0 #111'}, tape: {border: '6px solid #fffaf0', boxShadow: '0 10px 22px rgba(0,0,0,.5)'},
  } as Record<MemeStyle, CSSProperties>)[style];
  const rot = style === 'polaroid' || style === 'tape' || style === 'card' || style === 'comic' ? (left ? -4 : 4) : 0;
  return <div style={{position: 'absolute', top: 60, [left ? 'left' : 'right']: 40, width: 400, transform: `scale(${p * out}) rotate(${rot}deg)`, transformOrigin: left ? '0 0' : '100% 0',
    overflow: 'hidden', lineHeight: 0, background: '#000', ...fr}}>
    <Img src={staticFile(`memes/${img}`)} style={{width: '100%', display: 'block'}} />
    {style === 'tv' && <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 5px)'}} />}
  </div>;
};
// people rise from the bottom of the box (BBreaks look); a group of 2+ becomes an overlapping collage
const Rise = ({o, at, dur, files, side}: {o: number; at: number; dur: number; files: string[]; side: number}) => {
  if (o < at || o >= at + dur + 200) return null;
  const n = files.length, w = n > 1 ? Math.min(560, (BW + (n - 1) * 140) / n) : 600, h = (w * 436) / 600, out = o > at + dur ? 1 - (o - at - dur) / 200 : 1;
  return <>{files.map((f, i) => {
    const k = pop(o, at + i * 110, 13, 200), x = n > 1 ? i * (w - 140) + (BW - (n * w - (n - 1) * 140)) / 2 : side % 2 ? BW - w - 10 : 10;
    return <Img key={i} src={staticFile(f)} style={{position: 'absolute', left: x, top: BH - h * k * out + 6, width: w, height: h, objectFit: 'contain', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,.7))'}} />;
  })}</>;
};


// v44 caption style: 2-word lowercase chunks, rounded font, the word being said goes yellow and pops; chunks tilt left/right
const TeenCaps = ({o, words, y}: {o: number; words: Word[]; y: number}) => {
  const ws = [...words].sort((p, q) => p.at - q.at);
  const ch: Word[][] = [];
  ws.forEach((w) => { const c = ch[ch.length - 1]; if (c && c.length < 2 && w.at - c[c.length - 1].at < 600) c.push(w); else ch.push([w]); });
  let i = -1; ch.forEach((c, j) => { if (o >= c[0].at) i = j; });
  if (i < 0) return null;
  const c = ch[i], end = ch[i + 1]?.[0].at ?? c[c.length - 1].at + 1100;
  if (o > end) return null;
  const p = pop(o, c[0].at, 11, 280);
  return <div style={{position: 'absolute', left: 40, right: 40, top: y - 50, textAlign: 'center', transform: `scale(${0.7 + 0.3 * p}) rotate(${i % 2 ? 2.5 : -2.5}deg)`}}>
    {c.map((w, j) => { const on = o >= w.at && (j === c.length - 1 || o < c[j + 1].at); const said = o >= w.at;
      return <span key={j} style={{display: 'inline-block', margin: '0 18px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 76, color: on ? '#FFE600' : '#fff', opacity: said ? 1 : 0,
        transform: on ? 'scale(1.12)' : undefined, WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 5px 0 #000'}}>{w.text.toLowerCase().replace(/[.,!?]$/, '')}</span>; })}
  </div>;
};

// ---- v45 white style ----
const WhiteTitle = ({text, emojis, fs}: {text: string; emojis: string[]; fs?: number}) => {
  const parts = text.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean);
  const sty = (p: string): CSSProperties => (p.startsWith('*') ? {color: '#2FD62F', WebkitTextStroke: '5px #0d0d0d', paintOrder: 'stroke fill'} : p.startsWith('_') ? {color: '#2FD62F'} : {});
  const clean = (p: string) => (p.startsWith('*') || p.startsWith('_') ? p.slice(1, -1) : p);
  const last = parts[parts.length - 1], lt = clean(last).trimEnd(), cut = lt.lastIndexOf(' ');
  const size = fs ?? (text.length > 40 ? 62 : 70);
  // the emojis stay glued to the last word so they never sit alone on a line
  return <div style={{fontFamily: MONT, fontWeight: 800, fontSize: size, lineHeight: `${size + 4}px`, color: '#0d0d0d', textAlign: 'center', maxWidth: 1010, textTransform: 'uppercase', letterSpacing: -1}}>
    {parts.slice(0, -1).map((p, i) => <span key={i} style={sty(p)}>{clean(p)}</span>)}
    {cut > 0 && <span style={sty(last)}>{lt.slice(0, cut + 1)}</span>}
    <span style={{whiteSpace: 'nowrap'}}><span style={sty(last)}>{cut > 0 ? lt.slice(cut + 1) : lt}</span>
      {emojis.map((e, i) => <Img key={i} src={staticFile(`emoji-ios/${e}.png`)} style={{width: size * 0.88, height: size * 0.88, verticalAlign: '-8px', marginLeft: i ? 2 : 10}} />)}</span>
  </div>;
};
const LCOL = ['#3DF53D', '#3DF53D', '#3DF53D']; // user 2026-11-30: captions black + green only
const LilitaCaps = ({o, words, y, emo}: {o: number; words: Word[]; y: number; emo: [RegExp, string][]}) => {
  const ws = [...words].sort((p, q) => p.at - q.at);
  let i = -1; ws.forEach((w, j) => { if (o >= w.at) i = j; });
  if (i < 0 || o > (ws[i + 1]?.at ?? ws[i].at + 1300)) return null;
  const w = ws[i], h = [...w.text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, i);
  const size = 66 + (h % 4) * 8, col = LCOL[(i + (h % 2)) % 3];
  const e = emo.find(([re]) => re.test(w.text));
  const k = Math.min(1, (o - w.at) / 70);
  return <div style={{position: 'absolute', left: 30, right: 30, top: y - size / 2, textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`}}>
    <span style={{fontFamily: 'Lilita One', fontSize: size, color: col, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 #000', textTransform: 'uppercase', letterSpacing: 1}}>{w.text.replace(/[.,!?]$/, '')}</span>
    {e && <Img src={staticFile(`emoji-ios/${e[1]}.png`)} style={{width: size * 0.9, height: size * 0.9, verticalAlign: `-${size * 0.12}px`, marginLeft: 10}} />}
  </div>;
};
// v53 reference captions: one small lowercase word, white / green / yellow, thin black outline
const RCOL: Record<string, string> = {'#21F5E6': '#3DF53D', '#F9FC35': '#FFE135'};
// v64 (user 2026-12-16): new title / caption looks — other fonts and colours, same black bars
type Look = {tf: string; ts: number; lh: number; up: boolean; ls: number; main: string; g: string; r: string; cf: string; cs: number; cMain: string; cHi: string; cUp: boolean};
const LOOKS: Record<string, Look> = {
  bangers: {tf: 'G Bangers', ts: 70, lh: 74, up: false, ls: 2, main: '#FFE600', g: '#00E5FF', r: '#FF7A00', cf: 'G Bangers', cs: 84, cMain: '#FFE600', cHi: '#00E5FF', cUp: true},
  anton: {tf: 'G Anton', ts: 60, lh: 70, up: true, ls: 1, main: '#BDF3FF', g: '#FF3EA5', r: '#FFE600', cf: 'G Anton', cs: 74, cMain: '#BDF3FF', cHi: '#FF3EA5', cUp: true},
  marker: {tf: 'G Marker', ts: 62, lh: 70, up: false, ls: 1, main: '#FFFFFF', g: '#FFD84A', r: '#FF5A36', cf: 'G Marker', cs: 78, cMain: '#FFFFFF', cHi: '#FFD84A', cUp: true},
  unbounded: {tf: 'G Unbounded', ts: 44, lh: 58, up: true, ls: 0, main: '#E9FDFF', g: '#2DF5FF', r: '#FF3D7F', cf: 'G Unbounded', cs: 58, cMain: '#E9FDFF', cHi: '#2DF5FF', cUp: true},
  archivo: {tf: 'G Archivo', ts: 52, lh: 62, up: false, ls: 0, main: '#FFFFFF', g: '#FFD400', r: '#FF2A2A', cf: 'G Archivo', cs: 70, cMain: '#FFFFFF', cHi: '#FFD400', cUp: false},
  bungee: {tf: 'G Bungee', ts: 48, lh: 62, up: false, ls: 0, main: '#FFB000', g: '#B57BFF', r: '#00FF94', cf: 'G Bungee', cs: 60, cMain: '#FFB000', cHi: '#B57BFF', cUp: false},
};
const RefCaps = ({o, words, y, hide = [], look}: {o: number; words: Word[]; y: number; hide?: [number, number][]; look?: string}) => {
  const ws = [...words].sort((p, q) => p.at - q.at);
  let i = -1; ws.forEach((w, j) => { if (o >= w.at) i = j; });
  if (i < 0 || o > Math.min(ws[i + 1]?.at ?? Infinity, ws[i].at + 1300)) return null; // a word never hangs over a silence
  const w = ws[i], L = look ? LOOKS[look] : undefined;
  if (L) { const k = Math.min(1, (o - w.at) / 80), txt = hide.some(([p, q]) => w.at >= p - 100 && w.at < q) ? '???' : w.text.replace(/[.,!?]$/, '');
    return <div style={{position: 'absolute', left: 30, right: 30, top: y - L.cs / 2, textAlign: 'center', transform: `scale(${0.8 + 0.2 * k}) rotate(${look === 'bangers' ? -3 : 0}deg)`}}>
      <span style={{fontFamily: L.cf, fontSize: L.cs, letterSpacing: L.ls, color: RCOL[w.color] ? L.cHi : L.cMain, WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 #000',
        textTransform: L.cUp ? 'uppercase' : 'lowercase'}}>{txt}</span></div>; }
  return <div style={{position: 'absolute', left: 30, right: 30, top: y - 34, textAlign: 'center'}}>
    <span style={{fontFamily: MONT, fontWeight: 800, fontSize: 60, color: RCOL[w.color] ?? '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 3px 6px rgba(0,0,0,.6)'}}>{hide.some(([p, q]) => w.at >= p - 100 && w.at < q) ? '???' : w.text.toLowerCase().replace(/[.,!?]$/, '')}</span>
  </div>;
};
// v54 reference (NT edit): Title Case white title, *green* and _red_ words, emoji glued to the last word
const RefTitle = ({text, emoji, look}: {text: string; emoji: string; look?: string}) => {
  const parts = text.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean);
  const L = look ? LOOKS[look] : undefined;
  if (L) { const lc = (p: string) => (p.startsWith('*') ? L.g : p.startsWith('_') ? L.r : L.main), cl = (p: string) => (p.startsWith('*') || p.startsWith('_') ? p.slice(1, -1) : p);
    return <div style={{fontFamily: L.tf, fontSize: L.ts, lineHeight: `${L.lh}px`, letterSpacing: L.ls, textTransform: L.up ? 'uppercase' : undefined, textAlign: 'center', maxWidth: 980}}>
      {parts.map((p, i) => <span key={i} style={{color: lc(p), whiteSpace: i === parts.length - 1 ? 'nowrap' : undefined}}>{cl(p)}
        {i === parts.length - 1 && <Img src={staticFile(`emoji-ios/${emoji}.png`)} style={{width: L.ts * 0.85, height: L.ts * 0.85, verticalAlign: `-${L.ts * 0.12}px`, marginLeft: 8}} />}</span>)}
    </div>; }
  const col = (p: string) => (p.startsWith('*') ? '#3DF53D' : p.startsWith('_') ? '#FF2A2A' : '#fff');
  const clean = (p: string) => (p.startsWith('*') || p.startsWith('_') ? p.slice(1, -1) : p);
  return <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 56, lineHeight: '64px', textAlign: 'center', maxWidth: 960}}>
    {parts.map((p, i) => <span key={i} style={{color: col(p), whiteSpace: i === parts.length - 1 ? 'nowrap' : undefined}}>{clean(p)}
      {i === parts.length - 1 && <Img src={staticFile(`emoji-ios/${emoji}.png`)} style={{width: 52, height: 52, verticalAlign: '-8px', marginLeft: 6}} />}</span>)}
  </div>;
};
// full-frame pop-ups (NT reference): the meme / cutaway fills the whole picture, snaps in, slow push, white flash on entry
const FullMeme = ({o, at, to, img, tint, cutout}: {o: number; at: number; to: number; img: string; tint?: string; cutout?: boolean}) => {
  if (o < at || o >= to) return null;
  const t = o - at, z = 1.04 + 0.08 * (t / (to - at));
  return <AbsoluteFill style={{background: cutout ? `radial-gradient(circle at 50% 40%, ${tint ?? '#1a1a1a'} 0%, #000 85%)` : '#000', overflow: 'hidden'}}>
    <Img src={staticFile(img)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: cutout ? 'contain' : 'cover', objectPosition: cutout ? '50% 100%' : '50% 40%', transform: `scale(${z})`}} />
    {t < 140 && <AbsoluteFill style={{background: '#fff', opacity: 0.8 * (1 - t / 140)}} />}
  </AbsoluteFill>;
};
// v55: hand-made sticker collage — the players stuck together in the middle, white sticker edge, each slaps in a beat apart
const STK = [[-250, 30, -9], [-85, -25, 5], [85, 20, -4], [250, -20, 8], [0, 90, 2]];
const Sticks = ({o, at, dur, files}: {o: number; at: number; dur: number; files: string[]}) => {
  if (o < at || o >= at + dur) return null;
  const out = o > at + dur - 160 ? (at + dur - o) / 160 : 1;
  return <>{files.map((f, i) => { const [dx, dy, r] = STK[i % STK.length], k = pop(o, at + i * 130, 14, 230);
    return k <= 0 ? null : <Img key={i} src={staticFile(f)} style={{position: 'absolute', left: BW / 2 + dx - 210, top: BH / 2 + dy - 150, width: 420, height: 305, objectFit: 'contain',
      transform: `rotate(${r}deg) scale(${k * out})`, filter: 'drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 12px 18px rgba(0,0,0,.55))'}} />; })}</>;
};
// v59 (user 2026-12-10): 8 players stuck together as a pyramid (4 / 3 / 1), no white outline, on screen exactly 2 s;
// the bottom row pops first and the top player lands last
const PYR: [number, number][] = [[-375, 0], [-125, 0], [125, 0], [375, 0], [-250, -150], [0, -150], [250, -150], [0, -300]];
const Pyramid = ({o, at, files}: {o: number; at: number; files: string[]}) => {
  const dur = 2000;
  if (o < at || o >= at + dur) return null;
  const out = o > at + dur - 150 ? (at + dur - o) / 150 : 1, W = 300, H = (W * 436) / 600;
  // draw the top rows first so the row below overlaps their shoulders (stacked look)
  const order = files.map((f, i) => ({f, i})).sort((a, b) => PYR[a.i][1] - PYR[b.i][1]);
  return <>{order.map(({f, i}) => { const [dx, dy] = PYR[i], k = pop(o, at + i * 90, 14, 220);
    return k <= 0 ? null : <Img key={i} src={staticFile(f)} style={{position: 'absolute', left: BW / 2 + dx - W / 2, top: BH / 2 + 60 + dy - H / 2, width: W, height: H, objectFit: 'contain',
      transform: `scale(${k * out})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 10px 16px rgba(0,0,0,.6))'}} />; })}</>;
};
// v61 (user 2026-12-11, GoatL/M): the players touch (bigger photos, tighter grid) and SLIDE up into place, then slide back down out
const PYR_T: [number, number][] = [[-345, 0], [-115, 0], [115, 0], [345, 0], [-230, -165], [0, -165], [230, -165], [0, -330]];
// 6 players: 3 / 2 / 1
const PYR_6: [number, number][] = [[-230, 0], [0, 0], [230, 0], [-115, -165], [115, -165], [0, -330]];
const PyramidSlide = ({o, at, files}: {o: number; at: number; files: string[]}) => {
  const dur = 2000;
  if (o < at || o >= at + dur) return null;
  const W = 345, H = (W * 436) / 600, inMs = 300, outMs = 320, PY = files.length === 6 ? PYR_6 : PYR_T, last = files.length - 1;
  const order = files.map((f, i) => ({f, i})).sort((a, b) => PY[a.i][1] - PY[b.i][1]);
  return <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, overflow: 'hidden'}}>{order.map(({f, i}) => {
    const [dx, dy] = PY[i], top = BH / 2 + 90 + dy - H / 2, drop = BH - top + 20;
    const t0 = at + i * 80, t1 = at + dur - outMs - (last - i) * 25;
    if (o < t0) return null;
    const ein = Math.min(1, (o - t0) / inMs), up = 1 - Math.pow(1 - ein, 3);
    const eout = o > t1 ? Math.min(1, (o - t1) / outMs) : 0, down = eout * eout;
    const y = (1 - up) * drop + down * drop;
    return <Img key={i} src={staticFile(f)} style={{position: 'absolute', left: BW / 2 + dx - W / 2, top, width: W, height: H, objectFit: 'contain',
      transform: `translateY(${y}px)`, filter: 'drop-shadow(0 10px 16px rgba(0,0,0,.6))'}} />; })}</div>;
};
// v64 pop-ups (user 2026-12-16: "don't use the same pop ups"): a scrolling reel band, a dealt trading-card fan, flipping orbs
const Strip = ({o, at, files}: {o: number; at: number; files: string[]}) => {
  const dur = 2000, t = o - at;
  if (t < 0 || t >= dur) return null;
  const k = Math.min(1, t / 160) * (t > dur - 180 ? (dur - t) / 180 : 1), W = 380, H = (W * 436) / 600, step = W + 10, speed = ((files.length - 1) * step - BW / 2 + W / 2) / dur;
  const top = BH / 2 + 40 - H / 2 - 14;
  return <div style={{position: 'absolute', left: 0, top, width: BW, height: H + 28, overflow: 'hidden', transform: `scaleY(${k})`,
    background: 'linear-gradient(90deg, rgba(255,230,0,.92), rgba(255,122,0,.92))', boxShadow: '0 12px 30px rgba(0,0,0,.5)', borderTop: '6px solid #000', borderBottom: '6px solid #000'}}>
    {files.map((f, i) => <Img key={i} src={staticFile(f)} style={{position: 'absolute', left: 30 + i * step - speed * t, top: 14, width: W, height: H, objectFit: 'contain', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))'}} />)}
  </div>;
};
const FANC = ['#ff3ea5', '#7a5cff', '#00a8ff', '#00c97a', '#ffaa00', '#ff4b3e'];
// dealt trading cards on a shallow arc, every face visible
const Fan = ({o, at, files}: {o: number; at: number; files: string[]}) => {
  const dur = 2000;
  if (o < at || o >= at + dur) return null;
  const n = files.length, W = 168, H = 236, gap = 6;
  return <>{files.map((f, i) => { const t0 = at + i * 100;
    if (o < t0) return null;
    const c = i - (n - 1) / 2, x = Math.min(1, (o - t0) / 260), e = 1 - Math.pow(1 - x, 3), out = o > at + dur - 260 ? (o - (at + dur - 260)) / 260 : 0;
    const left = BW / 2 + c * (W + gap) - W / 2, top = BH / 2 - H / 2 - 40 + c * c * 9;
    return <div key={i} style={{position: 'absolute', left, top, width: W, height: H, borderRadius: 18, overflow: 'hidden', border: '4px solid #FFD54A',
      background: `linear-gradient(165deg, ${FANC[i % FANC.length]} 0%, #111 95%)`, boxShadow: '0 12px 22px rgba(0,0,0,.55)',
      transform: `translateY(${(1 - e) * 700 + out * out * 800}px) rotate(${c * 4 * e + (1 - e) * 25}deg)`}}>
      <Img src={staticFile(f)} style={{position: 'absolute', left: -40, bottom: 0, width: W + 80, height: H * 0.8, objectFit: 'contain', objectPosition: '50% 100%'}} /></div>; })}</>;
};
const ORB: [number, number][] = [[-300, -150], [0, -150], [300, -150], [-300, 150], [0, 150], [300, 150]];
const Orbs = ({o, at, files}: {o: number; at: number; files: string[]}) => {
  const dur = 2000;
  if (o < at || o >= at + dur) return null;
  const D = 260;
  return <>{files.map((f, i) => { const t0 = at + i * 110;
    if (o < t0) return null;
    const e = Math.min(1, (o - t0) / 280), sc = o > at + dur - 200 ? (at + dur - o) / 200 : 1, [dx, dy] = ORB[i % ORB.length];
    return <div key={i} style={{position: 'absolute', left: BW / 2 + dx - D / 2, top: BH / 2 + 40 + dy - D / 2, width: D, height: D, borderRadius: '50%', padding: 9,
      background: 'conic-gradient(#ff3ea5, #ffb000, #00e08a, #00c2ff, #7a5cff, #ff3ea5)', boxShadow: '0 12px 24px rgba(0,0,0,.55)',
      transform: `perspective(900px) rotateY(${(1 - e) * 90}deg) scale(${sc})`}}>
      <div style={{width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', position: 'relative', background: 'radial-gradient(circle at 50% 35%, #3a3a3a, #050505)'}}>
        <Img src={staticFile(f)} style={{position: 'absolute', left: '-22%', top: '6%', width: '144%', height: 'auto'}} /></div></div>; })}</>;
};
const BigMeme = ({o, at, to, img}: {o: number; at: number; to: number; img: string}) => (o < at || o >= to ? null
  : <div style={{position: 'absolute', left: 90, right: 90, top: 150, bottom: 150, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile(`memes/${img}`)} style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 0 0 #222) drop-shadow(0 10px 24px rgba(0,0,0,.45))'}} /></div>);
// centre between Trevor (M) and the nearest other tracked face, smoothed over ±1 s (user: "show who is talking or fit both")
const pairXOf = (track: unknown, src: number, side?: 'L' | 'R') => {
  const tr = track as {stepMs: number; fromMs: number; L?: number[][]; M?: number[][]; R?: number[][]};
  const at = (seat: 'L' | 'M' | 'R', t: number) => { const a = tr[seat]; if (!a?.length) return undefined; return a[Math.max(0, Math.min(a.length - 1, Math.round((t - tr.fromMs) / tr.stepMs)))]; };
  let n = 0, sx = 0;
  for (let d = -1000; d <= 1000; d += 200) { const t = src + d, M = at('M', t); if (!M) continue;
    const nb = (side ? [side] : ['L', 'R'] as const).map((k) => at(k, t)).filter((f): f is number[] => !!f && f[2] > 20).sort((p, q) => Math.abs(p[0] - M[0]) - Math.abs(q[0] - M[0]))[0];
    sx += nb && Math.abs(nb[0] - M[0]) < 900 ? (M[0] + nb[0]) / 2 : M[0]; n++; }
  return n ? sx / n : 960;
};
// v50: which side of Trevor is talking (L/R), from mouth-motion per phrase; source ms → side, hard cut on change
const sideAt = (key: string | undefined, src: number) => { const ev = key ? (SPK50 as unknown as Record<string, [number, 'L' | 'R'][]>)[key] : undefined;
  return ev?.reduce<'L' | 'R' | undefined>((a, [t, sd]) => (src >= t ? sd : a), undefined); };
const Ed = ({s, v, both, spk}: {s: Spec; v: Var; both?: boolean; spk?: string}) => {
  const frame = useCurrentFrame();
  const o = (frame / FPS) * 1000;
  const m = s.meta!, rv = m.rv, has = (x: Vfx) => v.vfx.includes(x);
  const st = s.shots.reduce((a, [t]) => (o >= t ? t : a), 0);
  const punchOn = (s.punch ?? []).find((t) => o >= t && o < t + 750);
  // the thinking pause = the longest word gap after the cold open (≥ 2 s)
  const pz = (() => { const ws = [...s.words].map((w) => w.at).filter((t) => t >= (s.meta?.tl0 ?? 0)).sort((p, q) => p - q); let b: [number, number] | undefined;
    for (let i = 0; i < ws.length - 1; i++) if (ws[i + 1] - ws[i] > 2000 && (!b || ws[i + 1] - ws[i] > b[1] - b[0])) b = [ws[i] + 450, ws[i + 1] - 80]; return b; })();
  const pzK = pz && o >= pz[0] && o < pz[1] ? (o - pz[0]) / (pz[1] - pz[0]) : undefined;
  const cam: CamCfg = {src: s.src, tl: s.tl, track: s.track, grade: v.grade ?? (v.blk ? 'contrast(1.12) saturate(1.32) brightness(1.02)' : 'contrast(1.06) saturate(1.05)'), box: [BW, BH], baseH: v.cu ? 760 : 640, faceY: 0.42,
    wideX: both ? (src: number) => pairXOf(s.track, src, sideAt(spk, src)) : s.wideXAt ? () => s.wideXAt!(o) : s.wideX,
    who: v.cu ? (src: number) => { const q = v.cu!.reduce<string>((a, [t, w]) => (src >= t ? w : a), 'P'); return (q === 'P' ? 'W' : q) as Seat; } : both ? () => 'W' : () => shotAt(s.shots, o),
    zoom: () => (v.pauseFx === 'zoom' && pzK !== undefined ? 1 + 0.45 * pzK * pzK : 1) * (1 + 0.07 * ease(o, st, 3500, (x) => x)) * (punchOn !== undefined ? (o < punchOn + 550 ? 1.13 : 1 + 0.13 * (1 - (o - punchOn - 550) / 200)) : 1)};
  const cuts = s.shots.filter(([, w], j) => j > 0 && w !== s.shots[j - 1][1]).map(([t]) => t);
  // ---- VFX package ----
  const fl: string[] = [strobe(o, s.strobes)];
  let tf = '';
  if (punchOn !== undefined && has('rgbPunch') && o < punchOn + 260) { const k = 1 - (o - punchOn) / 260; fl.push(`drop-shadow(${14 * k}px 0 0 rgba(255,0,70,.75)) drop-shadow(${-14 * k}px 0 0 rgba(0,240,255,.75))`); }
  if (punchOn !== undefined && has('shakePunch') && o < punchOn + 320) { const k = 1 - (o - punchOn) / 320; tf += ` translate(${Math.sin(o / 11) * 16 * k}px, ${Math.cos(o / 13) * 12 * k}px)`; }
  if (punchOn !== undefined && has('wobble')) tf += ` rotate(${Math.sin((o - punchOn) / 120) * 2.2 * Math.max(0, 1 - (o - punchOn) / 750)}deg)`;
  const whip = cuts.find((t) => o >= t && o < t + 170);
  if (whip !== undefined && has('whip')) { const k = 1 - (o - whip) / 170; tf += ` translateX(${k * 90}px)`; fl.push(`blur(${k * 9}px)`); }
  if (has('bwReveal') && rv !== undefined && o >= rv - 1300 && o < rv) fl.push('grayscale(1) contrast(1.15)');
  // v63: the build-up before the name, instead of the black closing vignette
  const revK = rv !== undefined && v.revFx && o >= rv - m.rise && o < rv ? (o - rv + m.rise) / m.rise : undefined;
  const beat = revK !== undefined ? Math.pow(Math.max(0, Math.sin((o / 1000) * Math.PI * 2 * 1.4)), 6) : 0;
  const gR = revK !== undefined ? ((Math.floor(o / 50) * 9301 + 49297) % 233280) / 233280 : 0;
  if (revK !== undefined && v.revFx === 'heartbeat') tf += ` scale(${1 + 0.04 * beat * (0.4 + revK)})`;
  if (revK !== undefined && v.revFx === 'glitch') { tf += ` translateX(${(gR - 0.5) * 44 * revK}px)`; fl.push(`drop-shadow(${12 * revK}px 0 0 rgba(255,0,70,.7)) drop-shadow(${-12 * revK}px 0 0 rgba(0,240,255,.7))`); if (gR > 0.82) fl.push('brightness(1.45) contrast(1.35)'); }
  const tintNow = s.tints.find(([t]) => o >= t && o < t + 300);
  if (has('bloom') && tintNow) fl.push(`brightness(${1.25 - 0.25 * (o - tintNow[0]) / 300}) saturate(1.3)`);
  if (has('vhs')) fl.push('saturate(1.15) contrast(1.05)');
  // ---- openings ----
  const noIntro = v.open === 'zoom' || v.open === 'glitch' || v.open === 'flash';
  if (v.open === 'zoom' && o < 650) { tf += ` scale(${1.6 - 0.6 * ease(o, 0, 650)})`; fl.push(`blur(${8 * (1 - o / 650)}px)`); }
  if (v.open === 'glitch' && o < 520) { tf += ` translateX(${(frame % 2 ? 1 : -1) * 28 * (1 - o / 520)}px)`; fl.push(`drop-shadow(18px 0 0 rgba(255,0,90,.8)) drop-shadow(-18px 0 0 rgba(0,255,230,.8)) hue-rotate(${frame * 40}deg)`); }
  const castDur = 1700;
  const castOn = v.open === 'cast' && v.cast?.length;
  const om = v.open === 'memeOpen' && v.openMeme ? OPEN_MEME[v.openMeme] : undefined;
  const memes = v.memeAt ? v.memeAt.map(([at, k]) => ({at: at + m.tl0, img: NEW_MEMES[k].img, ms: NEW_MEMES[k].ms})) : m.memes.filter((q) => !om || MEME_KEY_OF_IMG[q.img] !== om.key);
  // people: first mention only, never a photo already shown in the opening collage
  const sorted = [...s.words].sort((p, q) => p.at - q.at);
  const people = (v.people ?? []).flatMap(([re, file]) => { const w = sorted.find((x) => re.test(x.text.replace(/[^A-Za-z']/g, '')) && (!v.mystery || x.at >= m.tl0)); return w && !(v.cast ?? []).includes(file) && !(castOn && w.at < castDur) ? [{at: w.at, files: [file]}] : []; });
  const people2: {at: number; files: string[]; dur?: number}[] = people;
  if (v.collage && v.collageAt !== undefined) people2.push({at: v.collageAt, files: v.collage[1]});
  else if (v.collage) { const [re, files] = v.collage; const w = sorted.find((x) => re.test(x.text.replace(/[^A-Za-z']/g, '')) && x.at >= m.tl0 && !(castOn && x.at < castDur));
    const end = v.until ? sorted.find((x) => v.until!.test(x.text.replace(/[^A-Za-z']/g, '')) && w && x.at > w.at) : undefined;
    if (w) people2.push({at: w.at, files, dur: end ? end.at - 150 - w.at : undefined}); }
  // mystery cold open: bleep the name inside the teaser, pixelate Trevor's mouth, silhouette rises
  const myA = v.mystery ? sorted.find((x) => x.at < m.tl0 && /^Matthew$/i.test(x.text)) : undefined;
  const myB = v.mystery ? sorted.find((x) => x.at < m.tl0 && myA && x.at > myA.at + 300 && !/dova/i.test(x.text)) : undefined;
  const cuts53 = (v.cut ?? []).flatMap(([re, file, tint]) => { const w = sorted.find((x) => re.test(x.text.replace(/[^A-Za-z']/g, '')) && x.at >= m.tl0); return w ? [{at: w.at, file, tint}] : []; });
  const mute: [number, number][] = myA ? [[myA.at - 60, (myB?.at ?? myA.at + 1100) - 30]] : (v.muteOut ?? []);
  const leak = has('leak') ? [...cuts, ...s.tints.map(([t]) => t)].find((t) => o >= t && o < t + 520) : undefined;
  // which memes the v36 planner already put in s.fx: drop the sound of a meme we removed (openMeme duplicate)
  const removed = new Set(v.memeAt ? m.memes.map((q) => q.at) : m.memes.filter((q) => !memes.includes(q)).map((q) => q.at));
  const fx = (s.fx ?? []).filter((q) => !removed.has(q.at) || ['cha-ching', 'ding-2', 'error', 'meme-fahh', 'gasp'].includes(q.file));
  if ((v.trans ?? 'rewind') !== 'rewind') for (let j = fx.length - 1; j >= 0; j--) if (['rev-whoosh', 'record-scratch'].includes(fx[j].file) && Math.abs(fx[j].at - m.tl0) < 1000) fx.splice(j, 1);
  // white style (user 2026-11-30): more meme SFX — every red flash is the FAHH, and a vine boom on up to 3 punch-ins
  // (≥3 s apart, never within 1 s of a meme, a flash or the reveal)
  if (v.white) {
    for (let j = fx.length - 1; j >= 0; j--) if (fx[j].file === 'error' || fx[j].file === 'gasp') fx[j] = sfx('meme-fahh', fx[j].at, 0.38, 1400);
    const busy = [...memes.map((q) => q.at), ...s.tints.map(([t]) => t), ...s.strobes, ...(rv !== undefined ? [rv] : []), ...people.map((p) => p.at)];
    const booms: number[] = [];
    for (const t of s.punch ?? []) if (booms.length < 3 && t > m.tl0 + 400 && busy.every((b) => Math.abs(b - t) > 1000) && booms.every((b) => Math.abs(b - t) > 3000)) booms.push(t);
    booms.forEach((t) => fx.push(sfx('vine-boom', t, 0.3)));
  }
  const songG = Math.pow(10, (BED_LUFS[(v36Music as Record<string, {bed: number}>)[VKEY.get(s) ?? 'pb']?.bed ?? 1] - SONG_LUFS[v.song]) / 20);
  const spd = v.spd ?? 1;
  const songFrom = v.drop !== undefined && rv !== undefined ? Math.max(0, (v.drop * 1000) / spd - rv) : ((v.from ?? 0) * 1000) / spd;
  return <Frame o={o} top={v.title?.[0] ?? s.top} noIntro={noIntro} emoji={v.title?.[1] ?? EMO.get(s)} bg={v.white && !v.blk ? '#fff' : 'black'}
    title={v.blk ? <RefTitle text={v.title?.[0] ?? s.top} emoji={v.title?.[1] ?? '1f480'} look={v.look} /> : v.white ? <WhiteTitle text={v.title?.[0] ?? s.top} emojis={v.emojis ?? ['1f62d']} /> : undefined}
    over={<>
      {v.white && (v.wait || v.cta) && (() => {
        const after = rv === undefined ? o > s.tl.total * 0.6 : o >= rv + 700;
        const line = after ? v.cta : v.wait;
        if (!line || (!after && o < 300)) return null;
        const k = Math.min(1, (o - (after ? (rv ?? s.tl.total * 0.6) + 700 : 300)) / 120);
        return <div style={{position: 'absolute', left: 0, right: 0, top: 1560, display: 'flex', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * k})`}}>
          <WhiteTitle text={line[0]} emojis={[line[1]]} fs={52} /></div>;
      })()}
      {v.blk ? <RefCaps o={o} words={s.words} y={1250} hide={mute} look={v.look} /> : v.cap === 'lilita' ? <LilitaCaps o={o} words={s.words} y={1180} emo={v.capEmoji ?? []} /> : v.cap === 'teen' ? <TeenCaps o={o} words={s.words} y={s.wordY} /> : <OneWord o={o} words={s.words} y={s.wordY} />}
      <SpeechTrack src={s.src} tl={s.tl} mute={mute} pitch={v.pitch} />
      <Music file={`${v.song}${spd !== 1 ? '-su' : ''}.mp3`} songFrom={songFrom} level={(t) => (s.musicLevel ? s.musicLevel(t) : s.music.level) * songG * Math.min(1, (s.tl.total - t) / 400)} />
      <SfxTrack list={[
        ...(noIntro ? [] : [sfx('jorho-ting', 0, 0.55)]),
        ...(v.open === 'zoom' ? [sfx('fast-whoosh', 0, 0.35)] : v.open === 'glitch' ? [sfx('meme-flash', 0, 0.35)] : v.open === 'flash' ? [sfx('camera-shutter', 0, 0.45)] : v.open === 'question' ? [sfx('jorho-pop', 150, 0.4)] : castOn ? [sfx('vine-boom', 0, 0.35)] : []),
        ...(om ? [sfx(om.sfx, 0, 0.4, 1100)] : []),
        ...s.strobes.map((t) => sfx('jorho-flash', t, 0.7)), ...s.swish.map((t) => sfx('jorho-swish', t, 0.45)), ...fx,
        ...people.flatMap((p) => v.center && p.files.length > 1 ? p.files.map((_, i) => sfx(i ? 'jorho-pop' : 'vine-boom', (v.open === 'question' && !v.pyramid ? Math.max(p.at, 1750) : p.at) + i * (v.pop === 'strip' ? 230 : v.pop === 'orbs' ? 110 : v.pop === 'fan' ? 100 : v.pyramid ? 90 : 130), i ? 0.3 : 0.3)) : [sfx('jorho-swish', p.at, 0.4)]),
        ...(v.memeAt ?? []).map(([at, k]) => sfx(NEW_MEMES[k].sfx, at + m.tl0, NEW_MEMES[k].vol, NEW_MEMES[k].ms + 200)),
        ...(v.trans === 'flash' && m.tl0 > 0 ? [sfx('camera-shutter', m.tl0 - 40, 0.5)] : []),
        ...(myA ? [sfx('jorho-beep', mute[0][0], 0.5, mute[0][1] - mute[0][0]), sfx('camera-shutter', m.tl0 - 40, 0.45)] : []),
        ...(v.fxAdd ?? []).map(([at, file, vol, ms]) => sfx(file, at + m.tl0, vol, ms)),
        ...(v.revFx === 'heartbeat' && rv !== undefined ? [sfx('heartbeat-loud', rv - m.rise, 0.5, m.rise)] : []),
        ...(v.revFx === 'glitch' && rv !== undefined ? [sfx('meme-radio', rv - m.rise, 0.3, m.rise)] : []),
        ...cuts53.map((c) => sfx('meme-impact', c.at, 0.35)),
        ...(v.trans === 'earlier' && m.tl0 > 0 ? [sfx('fast-whoosh', m.tl0, 0.4)] : v.trans === 'backup' && m.tl0 > 0 ? [sfx('record-scratch', m.tl0, 0.4)] : []),
        ...(pz && v.pauseFx === 'countdown' ? [0, 1, 2].map((j) => sfx('jorho-ting', pz[0] + (j * (pz[1] - pz[0])) / 3, 0.45)) : []),
        ...(pz && v.pauseFx === 'loading' ? [sfx('jeopardy-think', pz[0], 0.3, pz[1] - pz[0])] : []),
        ...(pz && v.pauseFx === 'zoom' ? [sfx('heartbeat-loud', pz[0], 0.45, pz[1] - pz[0])] : []),
      ]} />
    </>}>
    <AbsoluteFill style={{filter: fl.filter(Boolean).join(' ') || undefined, transform: tf || undefined}}><Cam c={cam} o={o} /></AbsoluteFill>
    {has('grain') && <AbsoluteFill style={{opacity: 0.08, mixBlendMode: 'overlay', backgroundImage: `repeating-radial-gradient(circle at ${(frame * 37) % 100}% ${(frame * 61) % 100}%, #fff 0 1px, #000 1px 3px)`}} />}
    {has('vhs') && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.13) 0 2px, transparent 2px 5px)'}} />}
    {has('vignette') && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 52%, rgba(0,0,0,.5) 100%)'}} />}
    {leak !== undefined && <AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(circle at ${-10 + 120 * ((o - leak) / 520)}% 30%, rgba(255,150,40,${0.7 * (1 - (o - leak) / 520)}), transparent 55%)`}} />}
    {revK !== undefined && v.revFx === 'heartbeat' && <AbsoluteFill style={{background: `radial-gradient(ellipse 72% 62% at 50% 45%, transparent 52%, rgba(255,20,45,${Math.min(0.75, 0.6 * beat * (0.35 + revK))}) 100%)`}} />}
    {revK !== undefined && v.revFx === 'glitch' && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0 2px, transparent 2px 6px)'}}>
      {gR > 0.55 && <div style={{position: 'absolute', left: 0, right: 0, top: `${gR * 85}%`, height: 30 + 60 * revK, background: gR > 0.75 ? 'rgba(0,240,255,.35)' : 'rgba(255,0,90,.35)', mixBlendMode: 'screen'}} />}</AbsoluteFill>}
    {!v.revFx && rv !== undefined && o >= rv - m.rise && o < rv + 120 && <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 60% at 50% 42%, transparent ${45 - 25 * Math.min(1, (o - rv + m.rise) / m.rise)}%, rgba(0,0,0,${0.85 * Math.min(1, (o - rv + m.rise) / m.rise)}) 100%)`}} />}
    {m.tl0 > 0 && (v.trans ?? 'rewind') === 'rewind' && o >= m.tl0 && o < m.tl0 + 550 && (v.open === 'teaseAfter'
      ? <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.12) 0 3px, transparent 3px 9px)'}}>
          <div style={{position: 'absolute', left: 50, top: 50, fontFamily: MONT, fontWeight: 800, fontSize: 80, color: '#fff', textShadow: '3px 0 #f0f, -3px 0 #0ff'}}>◀◀ REWIND</div></AbsoluteFill>
      : <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 2px, transparent 2px 7px)', opacity: 1 - (o - m.tl0) / 1100}}>
          <svg width={260} height={150} style={{position: 'absolute', left: 60, top: 440}}><polygon points="120,10 120,140 10,75" fill="#fff" /><polygon points="245,10 245,140 135,75" fill="#fff" /></svg></AbsoluteFill>)}
    {m.money !== undefined && !v.white && <Rain o={o} at={m.money} to={m.money + 1600} code="1f4b5" n={14} />}
    {memes.map((q, j) => v.blk ? <FullMeme key={j} o={o} at={q.at} to={q.at + q.ms} img={`memes/${q.img}`} /> : v.white ? <BigMeme key={j} o={o} at={q.at} to={q.at + q.ms} img={q.img} /> : <MemeBox key={j} o={o} at={q.at} to={q.at + q.ms} img={q.img} left={j % 2 === 0} style={v.meme} />)}
    {castOn ? <Rise o={o} at={0} dur={castDur} files={v.cast!} side={0} /> : null}
    {people.map((p, j) => v.pop && p.files.length > 1 ? (v.pop === 'strip' ? <Strip key={`p${j}`} o={o} at={p.at} files={p.files} /> : v.pop === 'fan' ? <Fan key={`p${j}`} o={o} at={p.at} files={p.files} /> : <Orbs key={`p${j}`} o={o} at={p.at} files={p.files} />) : v.pyramid && p.files.length > 1 ? (v.pyrSlide ? <PyramidSlide key={`p${j}`} o={o} at={p.at} files={p.files} /> : <Pyramid key={`p${j}`} o={o} at={p.at} files={p.files} />) : v.center && p.files.length > 1 ? <Sticks key={`p${j}`} o={o} at={v.open === 'question' ? Math.max(p.at, 1750) : p.at} dur={(p as {dur?: number}).dur ?? 2600} files={p.files} /> : <Rise key={`p${j}`} o={o} at={p.at} dur={(p as {dur?: number}).dur ?? (p.files.length > 1 ? 2200 : 1900)} files={p.files} side={j + 1} />)}
    {cuts53.map((c, j) => <FullMeme key={`c${j}`} o={o} at={c.at} to={c.at + 1500} img={c.file} tint={c.tint} cutout />)}
    {myA && mute.length > 0 && o >= mute[0][0] && o < m.tl0 && <>
      {o < mute[0][1] && (() => { const r = camRect(cam, o); const tr = s.track as unknown as {stepMs: number; fromMs: number; M: number[][]};
        const M = tr.M[Math.max(0, Math.min(tr.M.length - 1, Math.round((r.src - tr.fromMs) / tr.stepMs)))]; if (!M) return null;
        const cx = (M[0] - r.x0) * r.k, cy = (M[1] + M[2] * 0.42 - r.y0) * r.k, w = M[2] * r.k * 0.75;
        return <div style={{position: 'absolute', left: cx - w / 2, top: cy - w * 0.22, width: w, height: w * 0.6,
          backgroundImage: 'conic-gradient(#fff 25%, #111 0 50%, #fff 0 75%, #111 0)', backgroundSize: `${w / 5}px ${w / 5}px`, border: '4px solid #111'}} />; })()}
      <Rise o={o} at={mute[0][0]} dur={m.tl0 - mute[0][0] - 150} files={['cutouts/mystery_sil.png']} side={1} />
    </>}
    {v.trans === 'earlier' && m.tl0 > 0 && o >= m.tl0 && o < m.tl0 + 1100 && <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Lilita One', fontSize: 96, lineHeight: 1, color: '#FFE135', WebkitTextStroke: '12px #3a1d00', paintOrder: 'stroke fill', textAlign: 'center', transform: `rotate(-4deg) scale(${pop(o, m.tl0, 12, 240)})`, textShadow: '0 8px 0 #3a1d00'}}>5 SECONDS<br />EARLIER…</div></AbsoluteFill>}
    {v.trans === 'backup' && m.tl0 > 0 && o >= m.tl0 && o < m.tl0 + 900 && <AbsoluteFill style={{filter: undefined}}>
      <AbsoluteFill style={{background: '#000', opacity: Math.max(0, 0.55 - (o - m.tl0) / 1600)}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 84, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', transform: `scale(${pop(o, m.tl0, 12, 220)})`}}>HOLD ON… 🛑</div></AbsoluteFill>}
    {v.pauseFx === 'countdown' && pz && pzK !== undefined && (() => { const n = Math.max(1, 3 - Math.floor(pzK * 3)); const t0 = pz[0] + ((3 - n) * (pz[1] - pz[0])) / 3;
      return <><div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 58, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill'}}>GUESS BEFORE HE SAYS IT 👇</div>
        <div style={{position: 'absolute', right: 60, top: 140, width: 190, height: 190, borderRadius: 95, background: '#FF2A2A', border: '8px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: MONT, fontWeight: 900, fontSize: 120, color: '#fff', transform: `scale(${pop(o, t0, 14, 220)})`, boxShadow: '0 10px 24px rgba(0,0,0,.5)'}}>{n}</div></>; })()}
    {v.pauseFx === 'loading' && pz && pzK !== undefined && <div style={{position: 'absolute', left: 140, right: 140, top: 120, padding: 14, background: 'rgba(0,0,0,.72)', borderRadius: 22, border: '4px solid #fff'}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 40, color: '#fff', marginBottom: 10}}>loading nba goat… {Math.min(99, Math.floor(pzK * 112))}%</div>
      <div style={{height: 30, borderRadius: 15, background: '#333', overflow: 'hidden'}}><div style={{width: `${Math.min(99, pzK * 112)}%`, height: '100%', background: '#3DF53D'}} /></div></div>}
    {(v.mystery || v.trans === 'flash') && o >= m.tl0 - 60 && o < m.tl0 + 260 && <AbsoluteFill style={{background: '#fff', opacity: 1 - Math.abs(o - m.tl0 - 40) / 220}} />}
    {om && o < 950 && <AbsoluteFill style={{background: '#000', opacity: o > 800 ? 1 - (o - 800) / 150 : 1}}>
      <Img src={staticFile(`memes/${om.img}`)} style={{width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${0.9 + 0.1 * pop(o, 0)})`}} /></AbsoluteFill>}
    {v.open === 'question' && o < 1700 && <div style={{position: 'absolute', left: 40, right: 40, top: 380, textAlign: 'center', transform: `scale(${pop(o, 150)})`, opacity: o > 1500 ? 1 - (o - 1500) / 200 : 1,
      fontFamily: MONT, fontWeight: 800, fontSize: 92, lineHeight: 1.05, color: v.white ? '#3DF53D' : '#F9FC35', WebkitTextStroke: '9px #111', paintOrder: 'stroke fill', textShadow: '0 6px 14px rgba(0,0,0,.6)'}}>{v.q}</div>}
    {v.open === 'flash' && o < 380 && <AbsoluteFill style={{background: '#fff', opacity: 1 - o / 380}} />}
    <Tints o={o} list={s.tints} />
  </Frame>;
};

// build: same cuts as v41, opening decides whether there is a teaser
const VKEY = new Map<Spec, string>(), EMO = new Map<Spec, string>();
export const V43: [string, Spec, Var][] = V41_CFG.map(([id, k]) => {
  const v = VARS[id];
  const sp = v36(k.base, {...k.c, clean: true, tease: v.open === 'tease' ? 'payoff' : v.open === 'teaseAfter' ? 'after' : undefined, memeSeed: k.seed + 3, memeFirst: k.first});
  const t = TOP42[id];
  const spec: Spec = {...sp, top: t?.[0] ?? sp.top};
  VKEY.set(spec, k.c.key as string); EMO.set(spec, t?.[1] ?? '1f480');
  return [id.replace('V41', 'V43'), spec, v];
});
// ---- v44 example (for approval): Slab ----
const V45_SLAB: Var = {open: 'teaseAfter', vfx: ['shakePunch'], meme: 'plain', song: 'montagem-alquimia', from: 0, cap: 'lilita', white: true,
  title: ['bro kept this card *4 years* just for _this_', '1f62d'], emojis: ['1f62d', '1f940'], memeAt: [[12940, 'spongeshock'], [15420, 'leopoint']],
  capEmoji: [[/^wow$/i, '1f633'], [/^tiger'?s?$/i, '1f525'], [/^awesome$/i, '1f602']]};
const V44_VARS: Record<string, Var> = {
  V41Slab: {open: 'teaseAfter', vfx: ['leak', 'shakePunch'], meme: 'card', song: 'montagem-alquimia', from: 0, cap: 'teen',
    title: ['nah why did he keep this card for 4 years', '1f62d'], memeAt: [[12940, 'spongeshock'], [15420, 'leopoint']]},
};
export const V44: [string, Spec, Var][] = [...V41_CFG.filter(([id]) => V44_VARS[id])].map(([id, k]) => {
  const v = id === 'V45Slab' ? V45_SLAB : V44_VARS[id];
  const sp = v36(k.base, {...k.c, clean: true, tease: v.open === 'tease' ? 'payoff' : v.open === 'teaseAfter' ? 'after' : undefined, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return [id.startsWith('V45') ? id : id.replace('V41', 'V44'), sp, v];
});
export const V44_COMPS: [string, () => JSX.Element, number][] = V44.map(([id, s, v]) => [id, () => <Ed s={s} v={v} />, s.tl.total]);

// ---- v45 batch (user approved the white style 2026-11-30): black + green, 1-2 hand-timed memes (each meme once in the whole batch) ----
const CAP_EMO: [RegExp, string][] = [[/^wow$/i, '1f633'], [/^(insane|nuts|crazy)$/i, '1f62d'], [/^goat$/i, '1f410'], [/^\$/, '1f4b0'], [/^(funny|weird|whacked)$/i, '1f480'], [/^awesome$/i, '1f525'], [/^king$/i, '1f451']];
type W45 = {open: Open; title: string; emojis: string[]; memes: [number, string][]};
const W45: Record<string, W45> = {
  V41Playbook: {open: 'question', title: 'how does he learn *this many* plays _every week_', emojis: ['1f62d', '1f940'], memes: [[5500, 'mathlady']]},
  V41Goat: {open: 'cast', title: "*tlaw's* nba goat pick is _actually crazy_", emojis: ['1f62d', '1f940'], memes: [[5000, 'squidward']]},
  V41Presnap: {open: 'zoom', title: 'even *tlaw* gets _fooled_ before the snap', emojis: ['1f62d'], memes: [[9100, 'nick']]},
  V41Ant: {open: 'tease', title: 'nah whose autograph looks like an _ant_', emojis: ['1f62d', '1f940'], memes: [[4600, 'kermit']]},
  V41Golf: {open: 'cast', title: 'who would *u* put in your _dream_ golf group', emojis: ['1f62d'], memes: [[7300, 'blinking']]},
  V41Fans: {open: 'teaseAfter', title: '*tlaw* reacts to the _traveling trevors_', emojis: ['1f602'], memes: [[11100, 'koala']]},
  V41Coen: {open: 'question', title: 'what *liam coen* did for _tlaw_', emojis: ['1f633'], memes: [[7800, 'jim']]},
  V41Ticket: {open: 'teaseAfter', title: 'who gifts a qb *his own* _autograph_', emojis: ['1f62d', '1f940'], memes: [[12600, 'kombucha']]},
  V41Slab: {open: 'teaseAfter', title: 'bro kept this card *4 years* just for _this_', emojis: ['1f62d', '1f940'], memes: [[12940, 'spongeshock'], [15420, 'leopoint']]},
  V41Josh: {open: 'cast', title: 'pulled *josh allen* or _nah_', emojis: ['1f62d', '1f940'], memes: [[10500, 'mjcry']]},
  V41Neck: {open: 'flash', title: 'bro got roasted for his _neck_ on stream', emojis: ['1f480'], memes: [[13400, 'headout']]},
  V41Lair: {open: 'zoom', title: 'why did they bring up the _colts_', emojis: ['1f62d'], memes: [[16400, 'scottno']]},
  V41Rogers: {open: 'tease', title: 'traveling trevor vs *rogers* _realm_ who wins', emojis: ['1f94a', '1f62d'], memes: [[13000, 'patrick2']]},
  V41Celly: {open: 'flash', title: '*tlaw* finally picked a _celly_', emojis: ['1f602'], memes: [[7100, 'tiredsponge']]},
  V41Packs: {open: 'question', title: 'would u rip a pack of *only* _tlaw_', emojis: ['1f480'], memes: [[13600, 'dwight']]},
  V41Nt: {open: 'teaseAfter', title: 'this card was *$20k* in 2021… _now??_', emojis: ['1f62d', '1f940'], memes: [[14000, 'smudge']]},
  V41Enter: {open: 'tease', title: 'they really bowed when *tlaw* _walked in_', emojis: ['1f451', '1f62d'], memes: [[10500, 'gus']]},
  V41Redeem: {open: 'zoom', title: 'why do fans *hate* waiting on _his_ autograph', emojis: ['1f62d'], memes: [[15000, 'krabs']]},
  V41Peyton: {open: 'cast', title: '*peyton manning* really _texts_ him??', emojis: ['1f633'], memes: [[7600, 'steve']]},
};
const Q45: Record<string, string> = {V41Playbook: 'HOW MANY NEW PLAYS?!', V41Coen: 'LISTEN TO WHAT HE SAID', V41Packs: 'EVERY CARD IS HIM??'};
// user 2026-11-30: never reuse a clip's previous background song (view-jail risk) — every clip gets a song it never had
const SONG45: Record<string, [string, number | undefined, number?]> = {
  V41Goat: ['murder-in-my-mind', 16.85], V41Playbook: ['sahara', 35.4], V41Presnap: ['close-eyes', 20.05], V41Ant: ['rapture', 18.0], V41Golf: ['neon-blade', 24.4],
  V41Fans: ['why-not', 4.9], V41Coen: ['gigachad-theme', 29.9], V41Ticket: ['rave', 15.85], V41Slab: ['scary-garry', undefined, 0], V41Josh: ['lost-soul-down', undefined, 0],
  V41Neck: ['eclipser', 12.666], V41Lair: ['montagem-pegadora', 15.7], V41Rogers: ['funk-abnormal', 43.663], V41Celly: ['tak-tak', undefined, 0], V41Packs: ['acido-iii', 21.073],
  V41Nt: ['funk-do-balkan', 11.9], V41Enter: ['montagem-uranium', 36.983], V41Redeem: ['amor-na-praia', 13.5], V41Peyton: ['vem-pere-reka', 21.1],
};
export const V45: [string, Spec, Var][] = V41_CFG.map(([id, k]) => {
  const w = W45[id], base = VARS[id];
  const v: Var = {...base, open: w.open === 'cast' && !base.cast ? 'tease' : w.open, q: Q45[id], openMeme: undefined, vfx: ['shakePunch'], meme: 'plain', cap: 'lilita', white: true,
    title: [w.title, w.emojis[0]], emojis: w.emojis, memeAt: w.memes, capEmoji: CAP_EMO,
    song: SONG45[id][0], drop: SONG45[id][1], from: SONG45[id][2] ?? 0};
  const sp = v36(k.base, {...k.c, clean: true, tease: v.open === 'tease' ? 'payoff' : v.open === 'teaseAfter' ? 'after' : undefined, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return [id.replace('V41', 'V45'), sp, v];
});
export const V45_COMPS: [string, () => JSX.Element, number][] = V45.map(([id, s, v]) => [id, () => <Ed s={s} v={v} />, s.tl.total]);

// ---- v46: retention pass on the 16 unposted clips (Goat, Playbook, Neck already posted) ----
const CTA46: Record<string, [[string, string], [string, string]]> = {
  V41Presnap: [['wait for _his answer_', '1f62d'], ['could *u* read a _defense_?', '1f447']],
  V41Ant: [['wait for _the end_', '1f480'], ['whose autograph is _worse_?', '1f447']],
  V41Golf: [['his _2nd pick_ though', '1f62d'], ["who's in *your* _foursome_?", '1f447']],
  V41Fans: [['watch his _reaction_', '1f480'], ['would *u* dress up as _tlaw_?', '1f447']],
  V41Coen: [['wait for _his answer_', '1f633'], ['best coach in the nfl _rn_?', '1f447']],
  V41Ticket: [['watch his _face_', '1f62d'], ['keep it or _give it back_?', '1f447']],
  V41Slab: [['wait for _it_', '1f62d'], ['would *u* give this _away_?', '1f447']],
  V41Josh: [['read the _name_', '1f480'], ['which *josh allen* is _better_?', '1f447']],
  V41Lair: [['wait for _the end_', '1f480'], ['*jags* or _colts_?', '1f447']],
  V41Rogers: [['wait for _the plan_', '1f62d'], ['who wins this _fight_?', '1f447']],
  V41Celly: [['wait for _the celly_', '1f602'], ['rate this celly _1-10_', '1f447']],
  V41Packs: [['watch his _face_', '1f480'], ['would *u* rip a _tlaw pack_?', '1f447']],
  V41Nt: [['wait for _the price_', '1f62d'], ["what's it worth _now_?", '1f447']],
  V41Enter: [['watch them _bow_', '1f451'], ['would *u* bow _too_?', '1f447']],
  V41Redeem: [['wait for _the price_', '1f62d'], ['ever waited on a _redemption_?', '1f447']],
  V41Peyton: [['wait for _who it is_', '1f633'], ["who'd *u* want _texting u_?", '1f447']],
};
export const V46: [string, Spec, Var][] = V41_CFG.filter(([id]) => CTA46[id]).map(([id, k]) => {
  const w = W45[id], base = VARS[id];
  const t = tightKeep(k.base, k.c.keep, k.c.reveal);
  const v: Var = {...base, open: w.open === 'cast' && !base.cast ? 'tease' : w.open, q: Q45[id], openMeme: undefined, vfx: ['shakePunch'], meme: 'plain', cap: 'lilita', white: true,
    title: [w.title, w.emojis[0]], emojis: w.emojis, memeAt: w.memes.map(([at, m]) => [t.remap(at), m] as [number, string]), capEmoji: CAP_EMO,
    song: SONG45[id][0], drop: SONG45[id][1], from: SONG45[id][2] ?? 0, wait: CTA46[id][0], cta: CTA46[id][1]};
  const sp = v36(k.base, {...k.c, keep: t.keep, reveal: k.c.reveal !== undefined ? t.remap(k.c.reveal) : undefined, clean: true,
    tease: v.open === 'tease' ? 'payoff' : v.open === 'teaseAfter' ? 'after' : undefined, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return [id.replace('V41', 'V46'), sp, v];
});
export const V46_COMPS: [string, () => JSX.Element, number][] = V46.map(([id, s, v]) => [id, () => <Ed s={s} v={v} />, s.tl.total]);
// V49 (user 2026-12-05): back to the white top/bottom V46 look, but the camera always holds Trevor + whoever he's talking to
// V50 (user 2026-12-05, sent the posted Neck video): that exact look (white top/bottom, title only, no bottom bar) + the
// opening animations, and the camera cuts to whichever side of Trevor is talking (Trevor stays in every shot)
export const V50_COMPS: [string, () => JSX.Element, number][] = V46.map(([id, s, v]) => [id.replace('V46', 'V50'), () => <Ed s={s} v={{...v, wait: undefined, cta: undefined}} both spk={id.replace('V46', '')} />, s.tl.total]);
export const V49_COMPS: [string, () => JSX.Element, number][] = V46.map(([id, s, v]) => [id.replace('V46', 'V49'), () => <Ed s={s} v={v} both />, s.tl.total]);
export const V43_COMPS: [string, () => JSX.Element, number][] = V43.map(([id, s, v]) => [id, () => <Ed s={s} v={v} />, s.tl.total]);
void GREEN; void RED;
export type {Word};

// ==== v47 (user 2026-12-04 reference: full-screen annotated edit) ====================================================
// full-bleed tight framing on the speaker, soft glow grade + dark edges, captions that BUILD word by word in colours,
// stage-direction labels (*WAIT FOR …*, *THINKING* 🤔, ??? 😳), a TREVOR LAWRENCE ▼ name tag, a red circle drawn round
// his face, people collages rising in, red flash on the cold open, end label + fade to dark.
type Ann = ['top' | 'name' | 'think' | 'q' | 'circle' | 'label' | 'end', number, number?, string?, string?];
const A_YEL = '#FFE600', A_RED = '#FF2A2A';
const capCols = ['#FFFFFF', '#3DF53D', '#2BE0FF', '#FFE600'];
const BuildCaps = ({o, words}: {o: number; words: Word[]}) => {
  const ws = [...words].sort((p, q) => p.at - q.at);
  const ch: Word[][] = [];
  ws.forEach((w) => { const c = ch[ch.length - 1]; if (c && c.length < 4 && w.at - c[c.length - 1].at < 700) c.push(w); else ch.push([w]); });
  let i = -1; ch.forEach((c, j) => { if (o >= c[0].at) i = j; });
  if (i < 0) return null;
  const c = ch[i], end = ch[i + 1]?.[0].at ?? c[c.length - 1].at + 1100;
  if (o > end) return null;
  const shown = c.filter((w) => o >= w.at);
  const lines = shown.length > 2 ? [shown.slice(0, Math.ceil(shown.length / 2)), shown.slice(Math.ceil(shown.length / 2))] : [shown];
  const col2 = capCols[1 + (i % 3)];
  return <div style={{position: 'absolute', left: 40, right: 40, top: 1180, textAlign: 'center'}}>
    {lines.map((ln, li) => <div key={li} style={{lineHeight: 1.05}}>{ln.map((w, j) => {
      const k = Math.min(1, (o - w.at) / 90);
      return <span key={j} style={{display: 'inline-block', margin: '0 10px', fontFamily: 'Lilita One', fontSize: 78, color: li === lines.length - 1 && lines.length > 1 ? col2 : li === 0 && lines.length === 1 && j === ln.length - 1 && ln.length > 1 ? col2 : '#fff',
        WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 5px 0 #000', textTransform: 'uppercase', transform: `scale(${0.75 + 0.25 * k})`, letterSpacing: 1}}>{w.text.replace(/[.,!]$/, '')}</span>;
    })}</div>)}
  </div>;
};
const italic = (size: number, color: string): CSSProperties => ({fontFamily: 'Inter', fontWeight: 800, fontStyle: 'italic', fontSize: size, color, letterSpacing: 4, textTransform: 'uppercase',
  WebkitTextStroke: '7px #1a0d00', paintOrder: 'stroke fill', textShadow: '0 4px 0 #1a0d00', whiteSpace: 'nowrap'});
const AnnLayer = ({o, list, total, face}: {o: number; list: Ann[]; total: number; face?: {x: number; y: number; r: number}}) => <>{list.map(([kind, at, to0, text, emoji], i) => {
  const to = to0 ?? at + 1300;
  if (o < at || o >= to) return null;
  const k = Math.min(1, (o - at) / 110), out = Math.min(1, (to - o) / 120);
  const center: CSSProperties = {position: 'absolute', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out};
  const em = (e?: string, sz = 96) => (e ? <Img src={staticFile(`emoji-ios/${e}.png`)} style={{width: sz, height: sz, marginBottom: 6, transform: `scale(${0.6 + 0.4 * k})`}} /> : null);
  switch (kind) {
    case 'top': return <div key={i} style={{...center, top: 250}}><span style={italic(54, A_YEL)}>*{text}*</span></div>;
    case 'name': return <div key={i} style={{...center, top: 230, transform: `translateY(${(1 - k) * -30}px)`}}><span style={italic(64, A_YEL)}>TREVOR LAWRENCE</span>
      <svg width={70} height={44} style={{marginTop: 6}}><polygon points="0,0 70,0 35,40" fill={A_RED} stroke="#5a0000" strokeWidth={3} /></svg></div>;
    case 'think': return <div key={i} style={{...center, top: 190}}>{em('1f914')}<span style={italic(60, A_RED)}>*THINKING*</span></div>;
    case 'q': return <div key={i} style={{...center, top: 190}}>{em(emoji ?? '1f633')}<span style={italic(70, A_RED)}>???</span></div>;
    case 'label': return <div key={i} style={{...center, top: 200}}>{em(emoji)}<span style={italic(58, A_RED)}>*{text}*</span></div>;
    case 'end': return <div key={i} style={{...center, top: 840}}>{em(emoji, 120)}<span style={italic(68, A_RED)}>*{text}*</span></div>;
    case 'circle': {
      const fc = face ?? {x: 540, y: 800, r: 270};
      const len = 2 * Math.PI * fc.r, p = Math.min(1, (o - at) / 350);
      return <svg key={i} width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: out}}>
        <ellipse cx={fc.x} cy={fc.y} rx={fc.r} ry={fc.r * 1.12} fill="none" stroke={A_RED} strokeWidth={12} strokeDasharray={len * 1.1} strokeDashoffset={len * 1.1 * (1 - p)}
          style={{filter: 'drop-shadow(0 0 10px rgba(255,0,0,.6))'}} transform={`rotate(-90 ${fc.x} ${fc.y})`} /></svg>;
    }
    default: return null;
  }
})}{o > total - 500 && <AbsoluteFill style={{background: '#000', opacity: (o - total + 500) / 500 * 0.85}} />}</>;

const R47 = ({s, v, ann, fit}: {s: Spec; v: Var; ann: Ann[]; fit?: boolean}) => {
  const frame = useCurrentFrame();
  const o = (frame / FPS) * 1000;
  const m = s.meta!, rv = m.rv;
  const st = s.shots.reduce((a, [t]) => (o >= t ? t : a), 0);
  const punchOn = (s.punch ?? []).find((t) => o >= t && o < t + 750);
  // fit mode (user 2026-12-05: "not only on tlaw — show who is talking or fit them both"): a 1080x1260 window that
  // always holds Trevor AND the person next to him (centre = midpoint of their tracked faces, smoothed over ±1 s)
  const pairX = (src: number) => pairXOf(s.track, src);
  const tr = s.track as unknown as {stepMs: number; fromMs: number; L?: number[][]; M?: number[][]; R?: number[][]};
  const faceAtSrc = (seat: 'L' | 'M' | 'R', src: number) => { const a = tr[seat]; if (!a?.length) return undefined; return a[Math.max(0, Math.min(a.length - 1, Math.round((src - tr.fromMs) / tr.stepMs)))]; };
  const FB = {x: 0, y: 330, w: 1080, h: 1260};
  const cam: CamCfg = fit ? {src: s.src, tl: s.tl, track: s.track, grade: 'contrast(1.04) saturate(1.12) brightness(1.04)', box: [FB.w, FB.h], baseH: 1080, faceY: 0.42,
    wideX: (src: number) => pairX(src), who: () => 'W',
    zoom: () => 1 + 0.05 * ease(o, st, 3500, (x) => x)}
    : {src: s.src, tl: s.tl, track: s.track, grade: 'contrast(1.04) saturate(1.12) brightness(1.04)', box: [1080, 1920], baseH: 760, faceY: 0.4,
    wideX: s.wideXAt ? () => s.wideXAt!(o) : s.wideX, who: () => shotAt(s.shots, o),
    zoom: () => (1 + 0.06 * ease(o, st, 3500, (x) => x)) * (punchOn !== undefined ? (o < punchOn + 550 ? 1.12 : 1 + 0.12 * (1 - (o - punchOn - 550) / 200)) : 1)};
  const sorted = [...s.words].sort((p, q) => p.at - q.at);
  const people = (v.people ?? []).flatMap(([re, file]) => { const w = sorted.find((x) => re.test(x.text.replace(/[^A-Za-z']/g, ''))); return w && !(v.cast ?? []).includes(file) ? [{at: w.at, file}] : []; });
  const fx = [...(s.fx ?? [])].filter((q) => !m.memes.some((mm) => mm.at === q.at) || ['cha-ching', 'ding-2', 'error', 'meme-fahh', 'gasp'].includes(q.file));
  for (let j = fx.length - 1; j >= 0; j--) if (fx[j].file === 'error' || fx[j].file === 'gasp') fx[j] = sfx('meme-fahh', fx[j].at, 0.38, 1400);
  const annFx = ann.flatMap(([kind, at]) => kind === 'name' ? [sfx('jorho-pop', at, 0.35)] : kind === 'think' ? [sfx('jeopardy-think', at, 0.25, 1300)] : kind === 'q' ? [sfx('vine-boom', at, 0.32)]
    : kind === 'circle' ? [sfx('jorho-swish', at, 0.4)] : kind === 'end' ? [sfx('spongebob-boowomp', at, 0.35)] : []);
  const songG = Math.pow(10, (BED_LUFS[(v36Music as Record<string, {bed: number}>)[VKEY.get(s) ?? 'pb']?.bed ?? 1] - SONG_LUFS[v.song]) / 20);
  const songFrom = v.drop !== undefined && rv !== undefined ? Math.max(0, v.drop * 1000 - rv) : (v.from ?? 0) * 1000;
  const castOn = (v.cast?.length ?? 0) > 0;
  // Trevor's face on screen (for the red circle), from his tracked face and the live crop
  let face: {x: number; y: number; r: number} | undefined;
  if (fit) { const src = s.tl.srcAt(Math.min(o, s.tl.total - 1)), M = faceAtSrc('M', src);
    if (M) { const r = camRect(cam, o); face = {x: FB.x + (M[0] - r.x0) * r.k, y: FB.y + (M[1] - r.y0) * r.k + Math.max(110, M[2] * r.k * 0.75) * 0.4, r: Math.max(110, M[2] * r.k * 0.75)}; } }
  return <AbsoluteFill style={{background: '#000'}}>
    {fit && <AbsoluteFill style={{filter: 'blur(40px) brightness(.5) saturate(1.2)', transform: 'scale(1.15)'}}><Cam c={{...cam, box: [1080, 1920], baseH: 1080, zoom: undefined}} o={o} /></AbsoluteFill>}
    {fit ? <div style={{position: 'absolute', left: FB.x, top: FB.y, width: FB.w, height: FB.h, overflow: 'hidden', borderRadius: 0, filter: strobe(o, s.strobes) || undefined}}><Cam c={cam} o={o} /></div>
      : <AbsoluteFill style={{filter: strobe(o, s.strobes) || undefined}}><Cam c={cam} o={o} /></AbsoluteFill>}
    {/* soft glow + dark edges, like the reference grade */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 42%, rgba(255,240,255,.10), transparent 60%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(10,0,20,.55) 100%)'}} />
    {rv !== undefined && o >= rv - m.rise && o < rv + 120 && <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 45% at 50% 40%, transparent ${40 - 20 * Math.min(1, (o - rv + m.rise) / m.rise)}%, rgba(0,0,0,${0.8 * Math.min(1, (o - rv + m.rise) / m.rise)}) 100%)`}} />}
    {m.tl0 > 0 && o < m.tl0 && <AbsoluteFill style={{background: A_RED, opacity: 0.6, mixBlendMode: 'multiply'}} />}
    {m.tl0 > 0 && o >= m.tl0 && o < m.tl0 + 450 && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.1) 0 3px, transparent 3px 9px)', opacity: 1 - (o - m.tl0) / 450}} />}
    {castOn && <div style={{position: 'absolute', left: 0, top: 1920 - 1077, width: 1080, height: 1077, overflow: 'hidden'}}><Rise o={o} at={(ann.find((a) => a[0] === 'circle')?.[1] ?? 2500) + 900} dur={1800} files={v.cast!} side={0} /></div>}
    {people.map((p, j) => <div key={j} style={{position: 'absolute', left: 0, top: 1920 - 1077, width: 1080, height: 1077, overflow: 'hidden'}}><Rise o={o} at={p.at} dur={1800} files={[p.file]} side={j + 1} /></div>)}
    {o >= m.tl0 && <Tints o={o} list={s.tints} />}
    <AnnLayer o={o} list={ann} total={s.tl.total} face={face} />
    <BuildCaps o={o} words={s.words} />
    <SpeechTrack src={s.src} tl={s.tl} />
    <Music file={`${v.song}.mp3`} songFrom={songFrom} level={(t) => (s.musicLevel ? s.musicLevel(t) : s.music.level) * songG * Math.min(1, (s.tl.total - t) / 400)} />
    <SfxTrack list={[...s.strobes.map((t) => sfx('jorho-flash', t, 0.6)), ...s.swish.map((t) => sfx('jorho-swish', t, 0.4)), ...fx, ...annFx, ...people.map((p) => sfx('jorho-swish', p.at, 0.4))]} />
  </AbsoluteFill>;
};
// annotation scripts (seconds, old timeline: remapped through the dead-air trim and shifted past the cold open)
type A47 = {top: string; end: [string, string]; a: [Ann[0], number, number?, string?, string?][]};
const A47S: Record<string, A47> = {
  V41Presnap: {top: 'WAIT FOR HIS ANSWER', end: ['EVEN TLAW', '1f62d'], a: [['name', 6.5, 8.0], ['think', 8.0, 9.1], ['circle', 9.1, 10.6], ['q', 15.4, 16.6]]},
  V41Ant: {top: 'WAIT FOR THE ROAST', end: ['NO DISRESPECT', '1f480'], a: [['name', 0.2, 1.8], ['circle', 4.0, 5.4], ['label', 13.2, 14.6, 'PEYTON MANNING??', '1f633']]},
  V41Golf: {top: 'HIS DREAM FOURSOME', end: ['THE GOAT', '1f410'], a: [['name', 2.8, 3.5], ['think', 3.5, 5.4], ['label', 6.8, 8.0, 'JESUS??', '1f62d'], ['circle', 11.2, 12.6]]},
  V41Fans: {top: 'WATCH HIS REACTION', end: ['WE NEED MORE JAX FANS', '1f602'], a: [['name', 3.6, 5.2], ['q', 11.1, 12.3], ['circle', 13.5, 14.9]]},
  V41Coen: {top: 'WAIT FOR HIS ANSWER', end: ['LIAM COEN', '1f525'], a: [['think', 8.0, 9.7], ['name', 9.8, 10.5], ['circle', 10.6, 12.0], ['label', 15.9, 17.2, 'DIFFERENT', '1f4af']]},
  V41Ticket: {top: 'WATCH HIS FACE', end: ['HIS OWN TICKET', '1f62d'], a: [['name', 9.4, 10.6], ['circle', 12.6, 13.9], ['q', 14.0, 15.0]]},
  V41Slab: {top: 'WAIT FOR IT', end: ['FOR HIM', '1f62d'], a: [['label', 10.8, 12.0, "TIGER'S SHIRT??", '1f633'], ['circle', 15.4, 16.8], ['q', 12.9, 13.9]]},
  V41Josh: {top: 'READ THE NAME', end: ['WRONG JOSH', '1f62d'], a: [['q', 10.2, 11.4], ['circle', 13.5, 15.0]]},
  V41Lair: {top: 'WAIT FOR THE END', end: ['COLTS??', '1f480'], a: [['name', 1.1, 2.0], ['think', 9.0, 10.5], ['q', 16.3, 17.0], ['circle', 17.1, 17.4]]},
  V41Rogers: {top: 'SUPERFAN BEEF', end: ['WHO WINS', '1f94a'], a: [['name', 3.8, 4.9], ['label', 8.2, 9.3, 'PHILLY??', '1f633'], ['circle', 14.6, 16.0]]},
  V41Celly: {top: 'WAIT FOR THE CELLY', end: ['PSA 10', '1f602'], a: [['name', 1.5, 2.4], ['think', 6.4, 7.6], ['circle', 15.4, 16.6]]},
  V41Packs: {top: 'WATCH HIS FACE', end: ['ONLY TLAW', '1f480'], a: [['name', 12.6, 13.2], ['q', 13.3, 14.5], ['circle', 16.4, 16.8]]},
  V41Nt: {top: 'WAIT FOR THE PRICE', end: ['NOW $200', '1f62d'], a: [['circle', 7.1, 8.4], ['label', 13.0, 14.0, '$20,000', '1f4b0'], ['q', 15.6, 16.8]]},
  V41Enter: {top: 'ALL HAIL THE KING', end: ['THE KING', '1f451'], a: [['name', 7.0, 8.6], ['circle', 9.8, 11.2]]},
  V41Redeem: {top: 'WAIT FOR IT', end: ['MOST EXPENSIVE', '1f62d'], a: [['q', 2.9, 4.0], ['think', 9.6, 11.0], ['circle', 15.0, 16.2]]},
  V41Peyton: {top: 'WHO TEXTS HIM??', end: ['PEYTON MANNING', '1f62d'], a: [['label', 0.7, 2.0, 'PEYTON MANNING', '1f633'], ['name', 2.7, 3.8], ['circle', 9.7, 11.0], ['q', 12.9, 13.9]]},
};
export const V47: [string, Spec, Var, Ann[]][] = V46.map(([id, , v]) => {
  const key = id.replace('V46', 'V41'), k = V41_CFG.find(([x]) => x === key)![1], A = A47S[key];
  const t = tightKeep(k.base, k.c.keep, k.c.reveal);
  const sp = v36(k.base, {...k.c, keep: t.keep, reveal: k.c.reveal !== undefined ? t.remap(k.c.reveal) : undefined, clean: true, tease: 'payoff', memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  const tl0 = sp.meta!.tl0, T = sp.tl.total;
  const ann: Ann[] = [['top', 0, tl0 + 300, A.top], ...A.a.map(([kind, a, b, x, e]) => [kind, t.remap(a * 1000) + tl0, t.remap((b ?? a + 1.3) * 1000) + tl0, x, e] as Ann),
    ['end', T - 1700, T, A.end[0], A.end[1]]];
  return [id.replace('V46', 'V47'), sp, v, ann];
});
export const V47_COMPS: [string, () => JSX.Element, number][] = V47.map(([id, s, v, a]) => [id, () => <R47 s={s} v={v} ann={a} />, s.tl.total]);

// v48 = v47 annotations with the 'fit both' framing (Trevor + whoever sits next to him, both always in frame)
export const V48_COMPS: [string, () => JSX.Element, number][] = V47.map(([id, s, v, a]) => [id.replace('V47', 'V48'), () => <R47 s={s} v={v} ann={a} fit />, s.tl.total]);

// ---- v51 (user 2026-12-05): many different NBA GOAT edits, high virality, no pop-up ever repeated ----
// same clip, so every version changes the hook (opening), title, song, memes, people pop-ups; Neck look + speaker framing
type G51 = {open: Open; q?: string; title: string; emojis: string[]; memes: [number, string][]; song: string; drop: number; cast?: string[]; people?: [RegExp, string][]; collage?: [RegExp, string[]]};
const G51: Record<string, G51> = {
  GoatA: {open: 'tease', title: "rate *tlaw's* nba goat pick _1-10_", emojis: ['1f62d', '1f480'], memes: [[11000, 'disastergirl']], song: 'metamorphosis-interworld', drop: 15.25, collage: [/^goat$/i, ['luka', 'tatum', 'sga', 'edwards']],
    people: [[/dova$/i, 'cutouts/delly1.png']]},
  GoatB: {open: 'question', q: "WHO'S HIS NBA GOAT??", title: 'asked *tlaw* his nba goat… he _wasn\'t joking_', emojis: ['1f480'], memes: [[3300, 'sleepingshaq'], [11200, 'charlie']],
    song: 'automotivo-bibi-fogosa', drop: 14.0, collage: [/^goat$/i, ['embiid', 'harden', 'westbrook', 'butler']]},
  GoatC: {open: 'cast', cast: ['people/durant_espn.png', 'people/giannis_espn.png', 'people/jokic_espn.png', 'people/kawhi_espn.png'], title: 'not *kd*. not *giannis*. not _jokic_.',
    emojis: ['1f62d'], memes: [[11300, 'fry']], song: 'funk-infernal', drop: 16.5},
  GoatD: {open: 'zoom', title: 'the whole table went _silent_ after this', emojis: ['1f480'], memes: [[15200, 'thisisfine']], song: 'montagem-coma', drop: 9.0, collage: [/^goat$/i, ['lebron2', 'wade', 'dirk', 'garnett']]},
  GoatE: {open: 'glitch', title: 'this nba goat take is actually _illegal_', emojis: ['1f62d', '1f940'], memes: [[11300, 'mockingsponge']], song: 'shadow-lady-phonk', drop: 88.25, collage: [/^goat$/i, ['wemby', 'morant', 'booker', 'zion']]},
  GoatF: {open: 'flash', title: 'bro picked a *bench guy* over _mj and bron_', emojis: ['1f62d'], memes: [[11100, 'pawnstars'], [15300, 'wheremonkey']], song: 'sleepwalker-akiaura', drop: 47.75, collage: [/^goat$/i, ['kyrie', 'lillard', 'cp3', 'ad']]},
};
export const V51: [string, Spec, Var][] = Object.entries(G51).map(([id, g]) => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat;
  const t = tightKeep(k.base, k.c.keep, k.c.reveal);
  const v: Var = {...base, open: g.open, q: g.q, cast: g.cast, people: g.people ?? [], openMeme: undefined, vfx: ['shakePunch'], meme: 'plain', cap: 'lilita', white: true,
    title: [g.title, g.emojis[0]], emojis: g.emojis, memeAt: g.memes.map(([at, m]) => [t.remap(at), m] as [number, string]), capEmoji: CAP_EMO, song: g.song, drop: g.drop, from: 0,
    collage: g.collage && [g.collage[0], g.collage[1].map((n) => `people/${n}_espn.png`)]};
  const sp = v36(k.base, {...k.c, keep: t.keep, reveal: k.c.reveal !== undefined ? t.remap(k.c.reveal) : undefined, clean: true,
    tease: g.open === 'tease' ? 'payoff' : undefined, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return [`V52${id}`, sp, v];
});
export const V52_COMPS: [string, () => JSX.Element, number][] = V51.map(([id, s, v]) => [id, () => <Ed s={s} v={v} both spk="Goat" />, s.tl.total]);

// ---- v53 (user 2026-12-05 reference + "copy that and go back to the black top and bottom") ----
const T53: Record<string, [string, string]> = {
  GoatA: ["Rate Tlaw's NBA GOAT pick 1-10", '1f62d'], GoatB: ["Asked Tlaw his NBA GOAT… he wasn't joking", '1f480'], GoatC: ['Not KD. Not Giannis. Not Jokic.', '1f62d'],
  GoatD: ['The whole table went silent after this', '1f480'], GoatE: ['This NBA GOAT take is actually illegal', '1f62d'], GoatF: ['Bro picked a bench guy over MJ and Bron', '1f62d'],
};
// source ms → who is on screen: the question (wig guy), Trevor through the thinking pause and the answer, the wig guy's reaction, then both
// user 2026-12-05: every version must START on a different moment (cold-open hook, then rewind) — offsets from the reveal
const HOOK55: Record<string, [number, number] | undefined> = {
  GoatB: [-1390, 160],   // "…gotta be—" cut right before the name
  GoatC: [900, 3100],    // the table losing it after the answer
  GoatD: [4060, 5300],   // "I could feel the tension"
  GoatE: [-350, 1850],   // the answer itself, then how we got there
  GoatF: [-3240, -1640], // Trevor frozen, thinking in silence
};
const CU_GOAT: [number, 'L' | 'M' | 'R' | 'P'][] = [[0, 'L'], [7300, 'M'], [15200, 'L'], [17700, 'P']];
export const V53: [string, Spec, Var][] = Object.entries(G51).map(([id, g]) => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat;
  // keep ~3.8 s of the thinking pause (the reference keeps all of it): suspense before the answer
  const mystery = id === 'GoatA';
  // B–F (user 2026-12-05: "make bcdef 15 seconds"): keep 0.9 s more of the pause → 15.0 s
  // each cold-open hook adds its own length, so the pause gives it back (every B–F ends at 15.0 s)
  const hk = HOOK55[id], x = mystery ? 6900 : 7800 - (hk ? hk[1] - hk[0] : 0) + (id === 'GoatD' ? 100 : 0);
  const t = tightKeep(k.base, [[0, x], [8300, k.base.tl.total]], k.c.reveal, 4000);
  const v: Var = {...base, open: g.open, q: g.q, cast: g.cast, people: g.people ?? [], openMeme: undefined, vfx: ['shakePunch'], meme: 'plain', cap: 'lilita', white: true, blk: true,
    title: T53[id], emojis: g.emojis, memeAt: g.memes.map(([at, m]) => [t.remap(at), m] as [number, string]), capEmoji: CAP_EMO, song: g.song, drop: g.drop, from: 0,
    collage: g.collage && [/^goat$/i, g.collage[1].map((n) => `people/${n}_espn.png`)], until: /^Matthew$/i, cu: CU_GOAT, mystery,
    fxAdd: [[t.remap(4400), 'clock-tick', 0.3, Math.max(800, x - 4400 + 1100)]]};
  const sp = v36(k.base, {...k.c, keep: t.keep, reveal: k.c.reveal !== undefined ? t.remap(k.c.reveal) : undefined, clean: true,
    tease: mystery ? 'mystery' : g.open === 'tease' ? 'payoff' : undefined, teaseOff: HOOK55[id], memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return [`V53${id}`, sp, v];
});
export const V53_COMPS: [string, () => JSX.Element, number][] = V53.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ---- v54 = v53 + the NT reference (user 2026-12-05): full-frame memes/cutaways, punchier grade, Title Case title with
// green/red words, sped-up (nightcore 1.2x) background music
const T54: Record<string, [string, string]> = {
  GoatA: ["Rate Tlaw's *NBA GOAT* Pick _1-10_", '1f62d'], GoatB: ['Asked Tlaw His *NBA GOAT*… He _Wasn\'t Joking_', '1f480'], GoatC: ['Not *KD*. Not *Giannis*. _Not Jokic._', '1f62d'],
  GoatD: ['The Whole Table Went _Silent_ After *This*', '1f480'], GoatE: ['This *NBA GOAT* Take Is _Actually Illegal_', '1f62d'], GoatF: ['Bro Picked A *Bench Guy* Over _MJ And Bron_', '1f62d'],
};
const CUT54: Record<string, [RegExp, string, string][]> = {GoatA: [[/dova$/i, 'cutouts/delly1.png', '#7a1530']], GoatD: [[/dova$/i, 'people/delly_espn.png', '#3b2a5c']]};
export const V54: [string, Spec, Var][] = V53.map(([id, s, v]) => {
  const k = id.replace('V53', '');
  // A: the Delly cutaway owns the answer, so its meme moves to "I could feel the tension" (no cuts in between: +3.7 s)
  const memeAt = k === 'GoatA' ? v.memeAt!.map(([t, mm]) => [t + 3700, mm] as [number, string]) : v.memeAt;
  return [`V54${k}`, s, {...v, title: T54[k], spd: 1.2, cut: CUT54[k], people: k === 'GoatA' ? [] : v.people, memeAt}];
});
export const V54_COMPS: [string, () => JSX.Element, number][] = V54.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ---- v55 (user 2026-12-07): "players stuck together in the centre like it's human edited" + "it always starts with the
// reverse… be more creative": only A keeps the rewind; the others each get their own structure
type P55 = {hook?: [number, number]; trans?: 'rewind' | 'earlier' | 'backup'; pauseFx?: 'countdown' | 'loading' | 'zoom'};
const P55S: Record<string, P55> = {
  GoatA: {trans: 'rewind'},                              // bleeped cold open → rewind (the reference)
  GoatB: {pauseFx: 'countdown'},                         // straight in on the question, 3-2-1 "guess before he says it"
  GoatC: {hook: [900, 3100], trans: 'earlier'},          // the table losing it → "5 SECONDS EARLIER…"
  GoatD: {pauseFx: 'loading'},                           // straight in, "loading nba goat… 87%" over his silence
  GoatE: {hook: [-350, 1850], trans: 'backup'},          // the answer first → record scratch "HOLD ON…"
  GoatF: {pauseFx: 'zoom'},                              // straight in, slow push into his face + heartbeat, snaps back on the answer
};
export const V55: [string, Spec, Var][] = Object.entries(G51).map(([id, g]) => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat, P = P55S[id];
  const mystery = id === 'GoatA';
  const x = mystery ? 6900 : 7800 - (P.hook ? P.hook[1] - P.hook[0] : 0);
  const t = tightKeep(k.base, [[0, x], [8300, k.base.tl.total]], k.c.reveal, 4000);
  const v: Var = {...base, open: g.open, q: g.q, cast: g.cast, people: [], openMeme: undefined, vfx: ['shakePunch'], meme: 'plain', cap: 'lilita', white: true, blk: true,
    title: T54[id], emojis: g.emojis, capEmoji: CAP_EMO, song: g.song, drop: g.drop, from: 0, spd: 1.2, cut: CUT54[id],
    memeAt: g.memes.map(([at, mm]) => [t.remap(at) + (mystery ? 3700 : 0), mm] as [number, string]),
    collage: g.collage && [/^goat$/i, g.collage[1].map((n) => `people/${n}_espn.png`)], center: true, cu: CU_GOAT, mystery, trans: P.trans, pauseFx: P.pauseFx,
    fxAdd: P.pauseFx ? [] : [[t.remap(4400), 'clock-tick', 0.3, Math.max(800, x - 4400 + 1100)]]};
  const sp = v36(k.base, {...k.c, keep: t.keep, reveal: k.c.reveal !== undefined ? t.remap(k.c.reveal) : undefined, clean: true,
    tease: mystery ? 'mystery' : undefined, teaseOff: P.hook, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return [`V55${id}`, sp, v];
});
export const V55_COMPS: [string, () => JSX.Element, number][] = V55.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v56 (user 2026-12-07): every TLAW clip re-cut from NEW source windows (the moment ±2 s, a different part of the
// talk), black reference style, each with its own structure, title, memes and a never-used sped-up song
type C56 = {key: string; src: string; segs: [number, number][]; rv?: number; hook?: [number, number]; trans?: 'rewind' | 'earlier' | 'backup';
  open: Open; q?: string; title: [string, string]; tints: [RegExp, 'g' | 'r'][]; memes: [RegExp, string][]; song: string; drop?: number; from?: number; vfx: Vfx[]};
const C56S: Record<string, C56> = {
  Presnap: {key: 'presnap', src: 'g/v_presnap.mp4', segs: [[3600, 7900], [8300, 12300], [14850, 23000]], rv: 16600, open: 'question', q: 'DOES TLAW GET FOOLED?',
    title: ['What *Tlaw* Sees Before _Every Snap_', '1f440'], tints: [[/^open$/, 'g'], [/^there$/, 'r']], memes: [[/^there$/, 'panik']], song: 'chase-atlantic-swim', drop: 40, vfx: ['shakePunch']},
  Ant: {key: 'ant', src: 'pod/t1_tiger_auto_pen.mp4', segs: [[1600, 7000], [10500, 20000]], rv: 16100, hook: [14950, 16900], trans: 'backup', open: 'flash',
    title: ['Tlaw Has *Zero Mercy* For _Tiny Autographs_', '1f480'], tints: [[/^sick$/, 'g'], [/^ant$/, 'r']], memes: [[/^respect$/, 'seagull']], song: 'funk-do-bounce', drop: 2, vfx: ['rgbPunch']},
  Golf: {key: 'golf', src: 'pod/t2_dream_golf_four.mp4', segs: [[11200, 13800], [16800, 19500], [45400, 54300], [60400, 62300]], rv: 48000, open: 'zoom',
    title: ['Tlaw Can Pick *Anyone Ever*… He Picked _Him_', '26f3'], tints: [[/^Tiger$/, 'g'], [/^goat$/, 'g']], memes: [[/^anybody$/, 'aliens']], song: 'tokyo-drift-phonk-remix', drop: 14, vfx: ['shakePunch']},
  Fans: {key: 'fans', src: 'pod/t3_traveling_trevors.mp4', segs: [[50700, 52800], [59400, 63000], [64200, 66500], [78000, 83400], [105300, 109200]], rv: 83100, hook: [81400, 83400], trans: 'earlier', open: 'flash',
    title: ['The Guys Who *Dress Like Tlaw* Finally _Met Him_', '1f62d'], tints: [[/^best$/, 'g'], [/^whacked$/, 'r']], memes: [[/^whacked$/, 'catyell']], song: 'montagem-miau', drop: 7.25, vfx: ['rgbPunch']},
  Coen: {key: 'coen', src: 'pod2/u6_coen_duo.mp4', segs: [[6500, 7800], [8800, 17800], [18300, 20400], [27900, 34400]], rv: 18300, open: 'flash',
    title: ['What *Kurt Warner* Said About _Tlaw\'s Coach_', '1f92f'], tints: [[/^definitely$/, 'g']], memes: [[/^Warner$/, 'scientist']], song: 'after-dark-mr-kitty', drop: 31.5, vfx: ['shakePunch']},
  Ticket: {key: 'ticket', src: 'pod/t4_natty_ticket.mp4', segs: [[21500, 29900], [31900, 35800], [72600, 78900]], rv: 31900, hook: [31900, 33300], trans: 'rewind', open: 'flash',
    title: ['The Weirdest *Gift* Tlaw _Ever Got_', '1f62d'], tints: [[/^sweet$/, 'g'], [/^awesome$/, 'g']], memes: [[/^gifts$/, 'bernie']], song: 'montagem-tomada', drop: 10.25, vfx: ['rgbPunch']},
  Slab: {key: 'slab', src: 'pod/s9_tiger_slab.mp4', segs: [[4400, 7200], [8100, 11100], [12000, 17100], [24000, 29100], [29900, 31900]], rv: 26100, hook: [26000, 27300], trans: 'backup', open: 'flash',
    title: ['They Gave Tlaw *Tiger\'s Shirt* In A _Card_', '1f525'], tints: [[/^exquisite$/, 'g'], [/^awesome$/, 'g']], memes: [[/^package$/, 'oprah']], song: 'slide-da-treme-melodia', drop: 20.5, vfx: ['shakePunch']},
  Josh: {key: 'josh', src: 'pod/t5_ex_teammate.mp4', segs: [[5300, 10400], [11500, 16600], [19000, 25600]], rv: 22000, hook: [9250, 10400], trans: 'earlier', open: 'flash',
    title: ['Wait… That\'s *Not* _Josh Allen_?', '1f480'], tints: [[/^glove$/, 'r'], [/^Heinz$/, 'g']], memes: [[/^Heinz$/, 'spiderpoint']], song: 'sigma-boy', drop: 17.5, vfx: ['rgbPunch']},
  Lair: {key: 'lair', src: 'g/v_lair.mp4', segs: [[0, 9000], [11000, 15000], [18000, 20850]], rv: 20400, open: 'zoom',
    title: ['Tlaw Got Invited To *The Lair*… Then _This_', '1f480'], tints: [[/^awesome$/, 'g'], [/^Colts$/, 'r']], memes: [[/^Colts$/, 'reaper']], song: 'kerosene-crystal-castles', drop: 2, vfx: ['shakePunch']},
  Rogers: {key: 'rogers', src: 'g/v_rogers_realm.mp4', segs: [[5700, 9000], [9300, 20300], [21900, 26400]], rv: 14600, hook: [14500, 16700], trans: 'rewind', open: 'flash',
    title: ['Two *Superfans* Want To _Fight_ Over Tlaw', '1f94a'], tints: [[/^Philly$/, 'r'], [/^box$/, 'g']], memes: [[/^Realm$/, 'lookatme']], song: 'ego-phonk', drop: 14.5, vfx: ['rgbPunch']},
  Celly: {key: 'celly', src: 'pod2/u2_psa10_celly.mp4', segs: [[0, 8600], [13000, 15000], [22300, 25400], [25500, 32300]], rv: 27600, open: 'question', q: "WHAT'S HIS CELLY?",
    title: ['Tlaw Approved This *Card Collector* _Celly_', '1f602'], tints: [[/^10$/, 'g'], [/^Yo$/, 'g']], memes: [[/^choreographed$/, 'animehide']], song: 'tuca-donka', drop: 7.5, vfx: ['shakePunch']},
  Packs: {key: 'packs', src: 'pod/s15_backyard_packs.mp4', segs: [[800, 6700], [12900, 14800], [15400, 25000], [27100, 29200]], rv: 20700, hook: [22350, 23100], trans: 'backup', open: 'flash',
    title: ['Bro Pitched *Tlaw Packs* To _Tlaw Himself_', '1f480'], tints: [[/^locked$/, 'g'], [/^weird$/, 'r']], memes: [[/^weird$/, 'megamindpeek']], song: 'brazilian-phonk-mano', drop: 18.5, vfx: ['rgbPunch']},
  Nt: {key: 'nt', src: 'g/v_nt_rip.mp4', segs: [[90700, 95000], [95300, 98000], [119200, 123500], [123800, 132300]], rv: 121800, hook: [128600, 130900], trans: 'backup', open: 'flash',
    title: ['Bro\'s *$20,000* Card Took An _Insane L_', '1f62d'], tints: [[/^\$20/, 'g'], [/^\$200/, 'r']], memes: [[/^\$200/, 'badluck']], song: 'lovely-bastards-phonk', drop: 32.5, vfx: ['shakePunch']},
  Enter: {key: 'enter', src: 'g/u5_trevor_enters.mp4', segs: [[2100, 13700]], rv: 9800, hook: [9600, 10900], trans: 'rewind', open: 'flash',
    title: ['*Tlaw* Walked In And They Did _This_', '1f451'], tints: [[/^king$/, 'g']], memes: [[/^Here$/, 'handshake']], song: 'gangsta-paradise-phonk', drop: 69.75, vfx: ['rgbPunch']},
  Redeem: {key: 'redeem', src: 'pod2/u3_redemptions.mp4', segs: [[6900, 13000], [14400, 16000], [20600, 24000], [24200, 28000], [28900, 33950]], rv: 25900, open: 'zoom',
    title: ['Why Card Collectors *Can\'t Stand* _Redemptions_', '1f62d'], tints: [[/^dislike$/, 'r'], [/^expensive$/, 'g']], memes: [[/^dislike$/, 'changemymind']], song: 'matushka-ultrafunk', drop: 30.25, vfx: ['shakePunch']},
  Peyton: {key: 'peyton', src: 'pod2/u4_peyton.mp4', segs: [[1000, 2200], [11300, 19900], [20400, 29000]], rv: 17600, open: 'flash',
    title: ['Tlaw\'s *Secret Mentor* Is An _NFL Legend_', '1f410'], tints: [[/^Peyton$/, 'g'], [/^great$/, 'g']], memes: [[/^great$/, 'trophy']], song: 'meia-noite-phonk', drop: 8.5, vfx: ['rgbPunch']},
};
const bare56 = (t: string) => t.trim().replace(/^[-]+|[.,!?]+$/g, '');
export const V56: [string, Spec, Var][] = Object.entries(C56S).map(([id, c]) => {
  const d = T56[id], tl = timeline(c.segs);
  const raw = d.w.filter((w) => bare56(w.text) !== '%');
  const words = wordsFrom(raw, tl);
  // key words (first match inside the windows) → green / red flash
  const firstAt = (re: RegExp) => raw.find((w) => re.test(bare56(w.text)) && c.segs.some(([a, b]) => w.startMs >= a && w.startMs < b));
  const tints: [number, string][] = c.tints.flatMap(([re, col]) => { const w = firstAt(re); return w ? [[tl.out(w.startMs), col === 'g' ? GREEN : RED] as [number, string]] : []; });
  const base: Spec = {tl, src: c.src, track: d.s as Track, top: c.title[0], words, wordY: 1170, wideX: 960, shots: [[0, 'W']], strobes: [], tints, swish: [],
    music: {file: 'refbg1.wav', from: 0, level: 0.12}};
  const rvB = c.rv !== undefined ? tl.out(c.rv) : undefined;
  const t = tightKeep(base, undefined, rvB, 650);
  const rvN = rvB !== undefined ? t.remap(rvB) : undefined;
  const teaseOff: [number, number] | undefined = c.hook && rvN !== undefined ? [t.remap(tl.out(c.hook[0])) - rvN, t.remap(tl.out(c.hook[1] - 20)) + 20 - rvN] : undefined;
  const sp = v36(base, {key: c.key as never, top: c.title[0], keep: t.keep, reveal: rvN, clean: true, teaseOff});
  VKEY.set(sp, c.key);
  const tl0 = sp.meta!.tl0;
  const memeAt = c.memes.flatMap(([re, mm]) => { const w = sp.words.filter((x) => x.at >= tl0 && re.test(x.text)).sort((p, q) => p.at - q.at)[0]; return w ? [[w.at - tl0, mm] as [number, string]] : []; });
  const v: Var = {open: c.open, q: c.q, vfx: c.vfx, meme: 'plain', song: c.song, drop: c.drop, from: c.from ?? 0, people: [], cap: 'lilita', white: true, blk: true,
    title: c.title, emojis: [c.title[1]], memeAt, spd: 1.2, center: true, trans: c.trans, cu: (CU56 as unknown as Record<string, [number, 'L' | 'M' | 'R' | 'P'][]>)[id]};
  return [`V56${id}`, sp, v];
});
export const V56_COMPS: [string, () => JSX.Element, number][] = V56.map(([id, s, v]) => [id, () => <Ed s={s} v={v} both />, s.tl.total]);

// v57 (user 2026-12-08): GoatE again with a faster song (montagem-bateu, ~155 BPM sped up) and pitched-up voices
export const V57: [string, Spec, Var][] = V55.filter(([id]) => id === 'V55GoatE').map(([, s, v]) => ['V57GoatE', s, {...v, song: 'montagem-bateu', drop: 16.25, pitch: 1.25}]);
// GoatG (user 2026-12-08: "a new edit with the same style, fast music, pitched voices"): opens on "I could feel the tension",
// then a rewind to the question; new players, meme, song and title
const G57 = (() => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat, hook: [number, number] = [4300, 5900];
  const x = 7800 - (hook[1] - hook[0]) + 700;
  const t = tightKeep(k.base, [[0, x], [8300, k.base.tl.total]], k.c.reveal, 4000);
  const v: Var = {...base, open: 'flash', people: [], openMeme: undefined, vfx: ['rgbPunch'], meme: 'plain', cap: 'lilita', white: true, blk: true,
    title: ["Tlaw's *NBA GOAT* Pick Made It _Awkward_", '1f62d'], emojis: ['1f62d'], capEmoji: CAP_EMO, song: 'pump-it-up-phonk', drop: 119.25, from: 0, spd: 1.2,
    memeAt: [[t.remap(11200), 'alwayshasbeen']], collage: [/^goat$/i, ['klay', 'draymond', 'trae', 'haliburton'].map((n) => `people/${n}_espn.png`)], center: true, cu: CU_GOAT,
    trans: 'rewind', pitch: 1.25, fxAdd: [[t.remap(4400), 'clock-tick', 0.3, Math.max(800, x - 4400 + 1100)]]};
  const sp = v36(k.base, {...k.c, keep: t.keep, reveal: k.c.reveal !== undefined ? t.remap(k.c.reveal) : undefined, clean: true, teaseOff: hook, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp, k.c.key as string);
  return ['V57GoatG', sp, v] as [string, Spec, Var];
})();
V57.push(G57);
export const V57_COMPS: [string, () => JSX.Element, number][] = V57.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v58 (user 2026-12-10): two Goat edits that change the ORDER of the clip, not the style (same bars, title, captions,
// fast song, pitched voices). Windows are in the base Goat timeline (question 0–3.9 s, pause, answer 9.5 s, laughs, "tension" 14.7 s).
// seq in the base Goat timeline; rv / meme / collageAt / tick / punch in OUTPUT ms
type Q58 = {seq: [number, number][]; rv: number; title: [string, string]; song: string; drop: number; players: string[]; meme: [number, string];
  collageAt?: number; tick: [number, number]; punch?: number[]; tl0?: number; muteOut?: [number, number][]; trans?: Var['trans']};
const Q58S: Record<string, Q58> = {
  // user 2026-12-10: "I could feel the tension" → FAHHH → "who's your NBA goat" → the pause → the answer → the laughs
  GoatH: {seq: [[14600, 16030], [0, 3950], [4480, 14600]], rv: 10400, title: ['Tlaw Said *This* With A _Straight Face_', '1f480'], song: 'montagem-rugada', drop: 7.25,
    players: ['nash', 'pierce', 'brunson', 'pg'], meme: [13300, 'pigeon'], tick: [5500, 3500]},
  // user 2026-12-10: "who's your NBA goat… gotta be" → muted on the name → camera flash → the whole thing plays: question, answer, laughs
  GoatI: {seq: [[0, 1500], [9450, 11000], [0, 3950], [6100, 14600]], rv: 11440, tl0: 3050, muteOut: [[2530, 3050]],
    title: ['Nobody Was Ready For *Tlaw\'s* _NBA GOAT_', '1f62d'], song: 'slay-phonk-eternxlkz', drop: 3.5, players: ['brown', 'banchero', 'lavine', 'cade'],
    meme: [7300, 'skeleton'], tick: [7100, 3000], trans: 'flash'},
};
export const V58: [string, Spec, Var][] = Object.entries(Q58S).map(([id, q]) => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat;
  const sp0 = v36(k.base, {...k.c, keep: q.seq, reveal: q.rv, clean: true, memeSeed: k.seed, memeFirst: k.first});
  // the muted teaser gives nothing away: no flash, strobe or ding inside it
  const T0 = q.tl0 ?? 0, keepT = (t: number) => t >= T0;
  const sp: Spec = {...sp0, punch: [...(sp0.punch ?? []).filter(keepT), ...(q.punch ?? [])], meta: {...sp0.meta!, tl0: T0},
    tints: sp0.tints.filter(([t]) => keepT(t)), strobes: sp0.strobes.filter(keepT),
    fx: (sp0.fx ?? []).filter((x) => keepT(x.at) || !['cha-ching', 'ding-2', 'error', 'meme-fahh', 'gasp', 'cinematic-suspense-riser'].includes(x.file))};
  VKEY.set(sp, k.c.key as string);
  const v: Var = {...base, open: 'flash', people: [], openMeme: undefined, vfx: ['rgbPunch'], meme: 'plain', cap: 'lilita', white: true, blk: true,
    title: q.title, emojis: [q.title[1]], capEmoji: CAP_EMO, song: q.song, drop: q.drop, from: 0, spd: 1.2, pitch: 1.25, center: true, cu: CU_GOAT,
    memeAt: [[q.meme[0] - (q.tl0 ?? 0), q.meme[1]]], collage: [/^goat$/i, q.players.map((n) => `people/${n}_espn.png`)], collageAt: q.collageAt,
    fxAdd: [[q.tick[0] - (q.tl0 ?? 0), 'clock-tick', 0.3, q.tick[1]]], muteOut: q.muteOut, trans: q.trans};
  return [`V58${id}`, sp, v];
});
export const V58_COMPS: [string, () => JSX.Element, number][] = V58.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// GoatJ (user 2026-12-10 "one last NBA goat edit, nice"): straight story, the 8-player pyramid on "goat" for 2 s, a short clock-tick
// pause, the answer with a camera-flash punch, the laughs, "I could feel the tension"
const J59: Q58 = {seq: [[0, 3950], [4480, 16030]], rv: 0, title: ['Tlaw\'s *NBA GOAT* Pick Broke _The Whole Table_', '1f480'], song: 'funk-de-beleza-phonk', drop: 45.75,
  players: ['bam', 'fox', 'lamelo', 'siakam', 'towns', 'maxey', 'murray', 'mitchell'], meme: [0, 'yallgot'], tick: [0, 0]};
export const V59: [string, Spec, Var][] = [J59].map((q) => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat;
  const sp0 = v36(k.base, {...k.c, keep: q.seq, reveal: q.rv || undefined, clean: true, memeSeed: k.seed, memeFirst: k.first});
  VKEY.set(sp0, k.c.key as string);
  const ws = sp0.words, at = (re: RegExp) => ws.find((w) => re.test(w.text))?.at ?? 0;
  const player = at(/^player$/), gotta = at(/^Gotta$/), man = at(/^man$/);
  const v: Var = {...base, open: 'flash', people: [], openMeme: undefined, vfx: ['rgbPunch'], meme: 'plain', cap: 'lilita', white: true, blk: true,
    title: q.title, emojis: [q.title[1]], capEmoji: CAP_EMO, song: q.song, drop: q.drop, from: 0, spd: 1.2, pitch: 1.25, center: true, pyramid: true, cu: CU_GOAT,
    memeAt: [[man + 700, 'yallgot']], collage: [/^goat$/i, q.players.map((n) => `people/${n}_espn.png`)],
    fxAdd: [[player + 500, 'clock-tick', 0.3, Math.max(600, gotta - player - 600)], [at(/^Matthew$/) - 40, 'camera-shutter', 0.4]]};
  return ['V59GoatJ', sp0, v] as [string, Spec, Var];
});
export const V59_COMPS: [string, () => JSX.Element, number][] = V59.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v60 (user 2026-12-11): three more Goat edits, same style (bars, fonts, pyramid of 8, fast song, pitched voices), each a
// different CUT, and the title never names him (Bro / This Guy / This Dude). seq in the base Goat timeline.
type Q60 = {seq: [number, number][]; tl0?: number; title: [string, string]; song: string; drop: number; players: string[]; meme: string;
  memeOn: (at: (re: RegExp) => number) => number; stutter?: boolean; extra?: Partial<Var>; rvOn?: (at: (re: RegExp) => number) => number;
  rt?: RT[]; meme2?: [string, (at: (re: RegExp) => number) => number]};
const Q60S: Record<string, Q60> = {
  // the table crying laughing as a cold open → camera flash → question, pause, answer, laughs, "I could feel the tension"
  GoatK: {seq: [[12000, 13700], [0, 3950], [5700, 16030]], tl0: 1700, title: ['Bro\'s *NBA GOAT* Answer Had Everyone _Crying_', '1f62d'], song: 'montagem-miau', drop: 7.25,
    players: ['melo', 'dwight', 'pau', 'love', 'derozan', 'lowry', 'horford', 'middleton'], meme: 'disappointed', memeOn: (at) => at(/^man$/) + 500},
  // straight in, the name stutters "Matthew… Matthew… Matthew Dellavedova" with a punch-in on each
  GoatL: {seq: [[0, 3950], [5170, 10880], [10540, 10880], [10540, 16030]], title: ['This Guy Picked The *Most Random* _NBA GOAT_ Ever', '1f480'], song: 'tokyo-drift-phonk-remix', drop: 14,
    players: ['bridges', 'anunoby', 'randle', 'mpj', 'agordon', 'porzingis', 'dwhite', 'sabonis'], meme: 'unsettledtom', memeOn: (at) => at(/^man$/) + 600, stutter: true},
  // loop cut: opens on the name, the laughs and "tension", then the question and the long stare run into "gotta be…" and the loop restarts on the name
  GoatM: {seq: [[10540, 16030], [0, 3950], [4470, 10540]], title: ['This Dude\'s *NBA GOAT* Pick Is _Not Real_', '1f923'], song: 'matushka-ultrafunk', drop: 30.25,
    players: ['beal', 'ingram', 'garland', 'herro', 'sengun', 'jgreen', 'fwagner', 'poole'], meme: 'undertaker', memeOn: (at) => at(/^player$/) + 1900},
};
// v66 (user 2026-12-18): speed + pitch by what is being said — [srcFrom, srcTo, rate, tone]: fast + high (rate > 1, tone > 1)
// or slow + deep (rate < 1, tone < 1). The spec's timeline is split at those source points and every output time is re-mapped.
type RT = [number, number, number, number];
const retime = (sp: Spec, rts: RT[]): Spec => {
  const old = sp.tl, pieces: {seg: Seg; par: number}[] = [];
  old.segs.forEach((sg, i) => { const [a, b, hold] = sg as number[];
    const pts = [a, b, ...rts.flatMap(([p, q]) => [p, q]).filter((x) => x > a && x < b)].sort((x, y) => x - y).filter((x, j, arr) => j === 0 || x !== arr[j - 1]);
    for (let j = 0; j < pts.length - 1; j++) { const pa = pts[j], pb = pts[j + 1], m = (pa + pb) / 2, r = rts.find(([p, q]) => m >= p && m < q);
      pieces.push({seg: [pa, pb, j === pts.length - 2 ? hold ?? 0 : 0, r ? r[2] : 1, r ? r[3] : 1], par: i}); } });
  const ntl = timeline(pieces.map((p) => p.seg));
  const map = (o: number) => {
    let i = old.segs.length - 1; while (i > 0 && o < old.segOut[i]) i--;
    const [a, b] = old.segs[i], d = o - old.segOut[i], kids = pieces.map((p, k) => ({...p, k})).filter((p) => p.par === i);
    if (d >= b - a) { const L = kids[kids.length - 1]; return ntl.segOut[L.k] + (L.seg[1] - L.seg[0]) / segRate(L.seg) + (d - (b - a)); }
    const src = a + Math.max(0, d), kd = kids.find((p) => src >= p.seg[0] && src < p.seg[1]) ?? kids[0];
    return ntl.segOut[kd.k] + (src - kd.seg[0]) / segRate(kd.seg) + Math.min(0, d);
  };
  const m = sp.meta;
  return {...sp, tl: ntl, words: sp.words.map((w) => ({...w, at: map(w.at)})), shots: sp.shots.map(([t, w]) => [map(t), w] as typeof sp.shots[number]),
    strobes: sp.strobes.map(map), beeps: sp.beeps?.map(map), tints: sp.tints.map(([t, c]) => [map(t), c] as [number, string]), swish: sp.swish.map(map),
    fx: sp.fx?.map((x) => ({...x, at: map(x.at)})), punch: sp.punch?.map(map), capsOff: sp.capsOff?.map(([p, q]) => [map(p), map(q)] as [number, number]),
    meta: m ? {...m, memes: m.memes.map((x) => ({...x, at: map(x.at)})), tl0: m.tl0 ? map(m.tl0) : 0, rv: m.rv !== undefined ? map(m.rv) : undefined, money: m.money !== undefined ? map(m.money) : undefined} : m};
};
const mk60 = (id: string, q: Q60, pre = 'V60'): [string, Spec, Var] => {
  const k = V41_CFG.find(([x]) => x === 'V41Goat')![1], base = VARS.V41Goat, T0 = q.tl0 ?? 0;
  const sp00 = v36(k.base, {...k.c, keep: q.seq, reveal: undefined, clean: true, memeSeed: k.seed, memeFirst: k.first});
  const sp0 = q.rt ? retime(sp00, q.rt) : sp00;
  const keepT = (t: number) => t >= T0;
  const ws = sp0.words.filter((w) => w.at >= T0), at = (re: RegExp) => ws.find((w) => re.test(w.text))?.at ?? T0;
  const matt = ws.filter((w) => /^Matthew$/.test(w.text)).map((w) => w.at);
  const sp: Spec = {...sp0, meta: {...sp0.meta!, tl0: T0}, tints: sp0.tints.filter(([t]) => keepT(t)), strobes: sp0.strobes.filter(keepT),
    punch: q.stutter ? matt : (sp0.punch ?? []).filter(keepT),
    fx: (sp0.fx ?? []).filter((x) => keepT(x.at) || !['cha-ching', 'ding-2', 'error', 'meme-fahh', 'gasp', 'cinematic-suspense-riser'].includes(x.file))};
  VKEY.set(sp, k.c.key as string);
  const player = at(/^player$/), gotta = ws.filter((w) => /^Gotta$/.test(w.text)).map((w) => w.at).find((t) => t > player) ?? player + 3000;
  const v: Var = {...base, open: 'flash', people: [], openMeme: undefined, vfx: ['rgbPunch'], meme: 'plain', cap: 'lilita', white: true, blk: true,
    title: q.title, emojis: [q.title[1]], capEmoji: CAP_EMO, song: q.song, drop: q.drop, from: 0, spd: 1.2, pitch: 1.25, center: true, pyramid: true, cu: CU_GOAT,
    memeAt: [[q.memeOn(at) - T0, q.meme], ...(q.meme2 ? [[q.meme2[1](at) - T0, q.meme2[0]] as [number, string]] : [])], collage: [/^goat$/i, q.players.map((n) => `people/${n}_espn.png`)],
    trans: T0 > 0 ? 'flash' : undefined,
    fxAdd: [[player + 500 - T0, 'clock-tick', 0.3, Math.max(600, gotta - player - 600)], ...(q.stutter ? matt.slice(0, -1) : matt.slice(0, 1)).filter((t) => t > T0 + 300).map((t) => [t - 40 - T0, 'camera-shutter', 0.4] as [number, string, number])]};
  if (q.rvOn) sp.meta = {...sp.meta!, rv: q.rvOn(at)};
  return [`${pre}${id}`, sp, {...v, ...(q.extra ?? {})}];
};
export const V60: [string, Spec, Var][] = Object.entries(Q60S).map(([id, q]) => mk60(id, q));
export const V60_COMPS: [string, () => JSX.Element, number][] = V60.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// v61 (user 2026-12-11): GoatL and GoatM again, the pyramid players touching and sliding up / sliding back down
export const V61: [string, Spec, Var][] = V60.filter(([id]) => id !== 'V60GoatK').map(([id, s, v]) => [id.replace('V60', 'V61'), s, {...v, pyrSlide: true}]);
export const V61_COMPS: [string, () => JSX.Element, number][] = V61.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// v62 (user 2026-12-11): from GoatM on, the title never says "NBA GOAT" (nor Tlaw); GoatM again with the new title
export const V62: [string, Spec, Var][] = V61.filter(([id]) => id === 'V61GoatM').map(([, s, v]) => ['V62GoatM', s, {...v, title: ['This Dude Really Picked *Him* Over _Everyone_', '1f923'], emojis: ['1f923']}]);
export const V62_COMPS: [string, () => JSX.Element, number][] = V62.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v63 (user 2026-12-12): two more, new cuts and different video effects; the build-up before the name is no longer the
// black closing vignette (GoatN: red heartbeat pulse, GoatO: glitch). Titles never say NBA GOAT or Tlaw.
const Q63S: Record<string, Q60> = {
  // question → the pause → "gotta be…" → cut to the table already dying → THEN the name → laughs → "tension"
  GoatN: {seq: [[0, 3950], [5310, 10540], [12300, 13300], [10540, 16030]], title: ['Bro Really Said *His Name* With _Confidence_', '1f62d'], song: 'montagem-tomada', drop: 10.25,
    players: ['barrett', 'brogdon', 'cwhite', 'dinwiddie', 'giddey', 'hield', 'jjohnson', 'kcp'], meme: 'spongeimagine', memeOn: (at) => at(/^man$/) + 450, rvOn: (at) => at(/^Matthew$/) - 150,
    extra: {revFx: 'heartbeat', vfx: ['wobble'], pyrSlide: true}},
  // question → the pause → "I could feel the tension" dropped INTO the pause → the answer → the laughs
  GoatO: {seq: [[0, 3950], [4080, 7030], [14600, 15600], [7000, 14600]], title: ['Nobody At The Table Saw *This Answer* _Coming_', '1f480'], song: 'brazilian-phonk-mano', drop: 18.5,
    players: ['kmurray', 'oubre', 'portis', 'quickley', 'reaves', 'tharris', 'valanciunas', 'mccollum'], meme: 'grandma', memeOn: (at) => at(/^man$/) + 500, rvOn: (at) => at(/^Matthew$/) - 150,
    extra: {revFx: 'glitch', vfx: ['shakePunch'], pyrSlide: true}},
};
export const V63: [string, Spec, Var][] = Object.entries(Q63S).map(([id, q]) => mk60(id, q, 'V63'));
export const V63_COMPS: [string, () => JSX.Element, number][] = V63.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v64 (user 2026-12-16): three more Goat edits — the cuts can repeat (K / L / M), but new title + caption font and colours,
// new player pop-ups (reel band, card fan, flipping orbs), new players, songs and memes; black bars and SFX stay
const Q64S: Record<string, Q60> = {
  GoatP: {...Q60S.GoatK, title: ['The Table Lost It Over *This* _One Name_', '1f62d'], song: 'sigma-boy', drop: 17.5,
    players: ['bane', 'blopez', 'caruso', 'cjohnson', 'clarkson', 'dbrooks', 'dmurray', 'gobert'], meme: 'thinking', memeOn: (at) => at(/^player$/) + 1700,
    extra: {look: 'bangers', pop: 'strip', vfx: ['shakePunch']}},
  GoatQ: {...Q60S.GoatL, title: ['This Guy Had *Every Legend*… And Chose _Him_', '1f480'], song: 'tuca-donka', drop: 7.5,
    players: ['hachimura', 'hart', 'hartenstein', 'jcollins', 'kuzma', 'markkanen'], meme: 'gravedance', memeOn: (at) => at(/^man$/) + 600,
    extra: {look: 'anton', pop: 'fan', vfx: ['wobble']}},
  GoatR: {...Q60S.GoatM, title: ['Bro Thought About It And _Still_ Said *This*', '1f923'], song: 'ego-phonk', drop: 14.5,
    players: ['smart', 'suggs', 'turner', 'wiggins', 'avdija', 'jallen'], meme: 'cmon', memeOn: (at) => at(/^player$/) + 1900,
    extra: {look: 'bungee', pop: 'orbs', vfx: ['rgbPunch']}},
};
export const V64: [string, Spec, Var][] = Object.entries(Q64S).map(([id, q]) => mk60(id, q, 'V64'));
export const V64_COMPS: [string, () => JSX.Element, number][] = V64.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// v65 (user 2026-12-17): GoatQ converted back to the original style — Montserrat white title with green / red words, small
// lowercase captions, the touching slide-up pyramid (3 / 2 / 1 for its 6 players), rgb punch-ins; same cut, title, song, meme
export const V65: [string, Spec, Var][] = V64.filter(([id]) => id === 'V64GoatQ').map(([, s, v]) => ['V65GoatQ', s, {...v, look: undefined, pop: undefined, pyramid: true, pyrSlide: true, vfx: ['rgbPunch']}]);
export const V65_COMPS: [string, () => JSX.Element, number][] = V65.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v66 (user 2026-12-18): Goat edits where the voices change with what is said — fast + high-pitched or slow + deep —
// and famous meme pop-ups (Drake, Doge, Distracted Boyfriend, One Does Not Simply, Two Buttons, Buff Doge). Original style.
// source phrases: question 2150–7230, pause → 12700, "gotta be" 12780–13800, "Matthew Dellavedova man" 13820–15250,
// laughs 15250–17900, "I could feel the tension" 17950–18810
const HI = (a: number, b: number): RT => [a, b, 1.35, 1.3], LO = (a: number, b: number): RT => [a, b, 0.7, 0.56];
const Q66S: Record<string, Q60> = {
  // straight story: the question hyper-fast and squeaky, the name slow and deep, the laughs squeaky, the tension line deep
  GoatS: {seq: [[0, 3950], [4030, 16030]], title: ['Bro Answered With *Zero* _Hesitation_', '1f480'], song: 'slide-da-treme-melodia', drop: 20.5,
    players: ['cousins', 'rondo', 'griffin', 'kemba', 'ithomas', 'jcrawford'], meme: 'drake', memeOn: (at) => at(/^player$/) + 1500,
    meme2: ['doge', (at) => at(/^man$/) + 900], rt: [HI(2150, 7230), LO(13820, 15250), HI(15250, 16900), LO(17900, 18810)]},
  // "tension" dropped into the pause: the question slow and deep, the tension line squeaky, the name squeaky, the laughs deep
  GoatT: {seq: [[0, 3950], [5626, 7030], [14600, 15600], [7800, 14600]], title: ['Nobody Expected *That* Name To _Come Out_', '1f62d'], song: 'funk-do-bounce', drop: 2,
    players: ['lball', 'simmons', 'ayton', 'drummond', 'hayward', 'louwill'], meme: 'boyfriend', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['boromir', (at) => at(/^man$/) + 500], rt: [LO(2150, 7230), HI(17900, 18810), HI(13820, 15250), LO(15250, 17900)]},
  // laugh insert before the name: "gotta be" slow and deep, the name squeaky, the tension line deep
  GoatU: {seq: [[0, 3950], [5775, 10540], [12300, 13300], [10540, 16030]], title: ['The Most *Unhinged* Pick You Will _Ever Hear_', '1f923'], song: 'meia-noite-phonk', drop: 8.5,
    players: ['bogdanovic', 'huerter', 'nurkic', 'vucevic', 'schroder', 'rozier'], meme: 'twobuttons', memeOn: (at) => at(/^player$/) + 1500,
    meme2: ['buffdoge', (at) => at(/^man$/) + 500], rt: [LO(12780, 13820), HI(13820, 15250), LO(17900, 18810)], rvOn: (at) => at(/^Matthew$/) - 150},
};
export const V66: [string, Spec, Var][] = Object.entries(Q66S).map(([id, q]) => { const [i, s, v] = mk60(id, q, 'V66'); return [i, s, {...v, pyrSlide: true, vfx: ['rgbPunch']}]; });
export const V66_COMPS: [string, () => JSX.Element, number][] = V66.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// v67 (user 2026-12-18): GoatT with the deep slow voice on "NBA goat"; GoatU with "Matthew Dellavedova" deep and no repeated clip
const Q67S: Record<string, Q60> = {
  GoatT: {...Q66S.GoatT, seq: [[0, 3950], [4600, 7030], [14600, 15600], [7800, 14600]], rt: [LO(2780, 3650), LO(4460, 5150), HI(17900, 18810), HI(13820, 15250), LO(15250, 17900)]},
  GoatU: {...Q66S.GoatU, seq: [[0, 3950], [4870, 16030]], rt: [LO(13820, 15250), HI(17900, 18810)]},
};
export const V67: [string, Spec, Var][] = Object.entries(Q67S).map(([id, q]) => { const [i, s, v] = mk60(id, q, 'V67'); return [i, s, {...v, pyrSlide: true, vfx: ['rgbPunch']}]; });
export const V67_COMPS: [string, () => JSX.Element, number][] = V67.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// v68 (user 2026-12-19): the slow parts only 0.8x (not 0.7x); GoatT also not as deep
const LO8 = (a: number, b: number, tone = 0.56): RT => [a, b, 0.8, tone];
const Q68S: Record<string, Q60> = {
  GoatT: {...Q67S.GoatT, seq: [[0, 3950], [3960, 7030], [14600, 15600], [7670, 14600]], rt: [LO8(2780, 3650, 0.7), LO8(4460, 5150, 0.7), HI(17900, 18810), HI(13820, 15250), LO8(15250, 17900, 0.7)]},
  GoatU: {...Q67S.GoatU, seq: [[0, 3950], [4600, 16030]], rt: [LO8(13820, 15250, 0.7), HI(17900, 18810)]},
};
export const V68: [string, Spec, Var][] = Object.entries(Q68S).map(([id, q]) => { const [i, s, v] = mk60(id, q, 'V68'); return [i, s, {...v, pyrSlide: true, vfx: ['rgbPunch']}]; });
export const V68_COMPS: [string, () => JSX.Element, number][] = V68.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v69 (user 2026-12-20): the rest of the Goat edits, GoatV–GoatZ, with everything the user asked for so far: 15 s, original
// black-bar style, slide-up pyramid, no "NBA GOAT" / Tlaw in titles, no clip shown twice, new players / songs / famous memes,
// voices fast + high or 0.8x + slightly deep by phrase, a different cut each
const Q69S: Record<string, Q60> = {
  // straight: "greatest of all time NBA player" slow, the name squeaky, the tension line slow
  GoatV: {seq: [[0, 3950], [4770, 16030]], title: ['He Was Asked The *Greatest* Player Of _All Time_', '1f62d'], song: 'after-dark-mr-kitty', drop: 31.5,
    players: ['bosh', 'drose', 'rayallen', 'manu', 'tparker', 'iguodala'], meme: 'interesting', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['hannibal', (at) => at(/^man$/) + 500], rt: [LO8(5550, 7230, 0.7), HI(13820, 15250), LO8(17900, 18810, 0.7)]},
  // "I could feel the tension" first (squeaky) → the question ("who is your NBA goat" slow) → pause → squeaky name → laughs
  GoatW: {seq: [[14600, 16030], [0, 3950], [4250, 14600]], title: ['Who Is The *Greatest* Of All Time? _Not Him_', '1f480'], song: 'funk-estranho', drop: 9.75,
    players: ['billups', 'dwill', 'wall', 'jlin', 'odom', 'lamarcus'], meme: 'gettingpaid', memeOn: (at) => at(/^man$/) + 500,
    rt: [HI(17900, 18810), LO8(2150, 3650, 0.7), HI(13820, 15250)]},
  // loop: opens on the slow name, squeaky laughs, slow tension → question → pause → squeaky "gotta be…" → loops to the name
  GoatX: {seq: [[10540, 16030], [0, 3950], [4100, 10540]], title: ['His Pick For The *Greatest* Of All Time Is _Crazy_', '1f923'], song: 'gangsta-paradise-phonk', drop: 69.75,
    players: ['noah', 'deng', 'millsap', 'mgasol', 'zbo', 'korver'], meme: 'buzz', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['successkid', (at) => at(/^man$/) + 700], rt: [LO8(13820, 15250, 0.7), HI(15250, 17900), LO8(17900, 18810, 0.7), HI(12780, 13820)]},
  // "tension" (slow) dropped into the pause; squeaky question, slow name, squeaky laughs
  GoatY: {seq: [[0, 3950], [4090, 7030], [14600, 16030], [7030, 14600]], title: ['Bro Named The *Greatest* Player Ever With A _Straight Face_', '1f480'], song: 'kerosene-crystal-castles', drop: 2,
    players: ['batum', 'dragic', 'dgreen', 'egordon', 'jrsmith', 'monta'], meme: 'theydontknow', memeOn: (at) => at(/^tension$/) + 700,
    rt: [HI(2150, 5150), LO8(17900, 18810, 0.7), LO8(13820, 15250, 0.7), HI(15250, 16750)]},
  // opens on his silent stare → the question ("who is your NBA goat" slow) → squeaky "gotta be" → slow name → squeaky laughs
  GoatZ: {seq: [[4235, 9450], [0, 3950], [9450, 16030]], title: ['5 Seconds To Name The *Greatest* Of _All Time_', '1f62d'], song: 'lovely-bastards-phonk', drop: 32.5,
    players: ['scola', 'tprince', 'kanter', 'npowell', 'pjwash', 'tthompson'], meme: 'bus', memeOn: (at) => at(/^man$/) + 500,
    rt: [LO8(2150, 3650, 0.7), HI(12730, 13820), LO8(13820, 15250, 0.7), HI(15250, 17900)]},
};
export const V69: [string, Spec, Var][] = Object.entries(Q69S).map(([id, q]) => { const [i, s, v] = mk60(id, q, 'V69'); return [i, s, {...v, pyrSlide: true, vfx: ['rgbPunch']}]; });
export const V69_COMPS: [string, () => JSX.Element, number][] = V69.map(([id, s, v]) => [id, () => <Ed s={s} v={v} spk="Goat" />, s.tl.total]);

// ==== v70 (user 2026-12-20): GoatV–Z again, each opening on a hook clip from the Backyard Breaks hooks folder ("That's the
// GOAT… greatest player of all time", "greatest player to ever touch a basketball", …). The hook plays full-screen with its own
// voice (framed from the top so its burned caption is off-screen), then the edit's own flash open cuts in. The long stare is
// shortened by the hook's length so every video stays 15 s.
type HK = [string, number, number, number?, number?];
const H70: Record<string, [HK, [number, number][]]> = {
  GoatV: [['thats_the_goat', 0, 3100, 1.4], [[0, 3950], [7870, 16030]]],
  GoatW: [['the_greatest_player', 0, 3300, 1.8], [[14600, 16030], [0, 3950], [7550, 14600]]],
  GoatX: [['cmon_best_player', 1500, 5050, 1.4], [[10540, 16030], [0, 3950], [7650, 10540]]],
  GoatY: [['trip_mind_boggling', 850, 3400, 1.3], [[0, 3950], [5340, 7030], [14600, 16030], [8330, 14600]]],
  GoatZ: [['holy_scream', 4650, 6370, 3.2], [[8550, 9450], [0, 3950], [4100, 6700], [9450, 16030]]],
};
const HookClip = ({h}: {h: HK}) => {
  const f = useCurrentFrame(), k = Math.min(1, f / 4);
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <OffthreadVideo src={staticFile(`hooks/${h[0]}.mp4`)} trimBefore={Math.round((h[1] / 1000) * FPS)} volume={h[3] ?? 1}
      style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1.6 + 0.05 * (1 - k)})`, transformOrigin: '50% 0%'}} />
  </AbsoluteFill>;
};
export const V70: [string, Spec, Var, HK][] = Object.entries(Q69S).map(([id, q]) => {
  const [hk, seq] = H70[id]; const [i, s, v] = mk60(id, {...q, seq}, 'V70');
  return [i, s, {...v, pyrSlide: true, vfx: ['rgbPunch']}, hk];
});
const hookF = (h: HK) => Math.round(((h[2] - h[1]) / 1000) * FPS);
export const V70_COMPS: [string, () => JSX.Element, number][] = V70.map(([id, s, v, h]) => [id, () => <AbsoluteFill>
  <Sequence durationInFrames={hookF(h)}><HookClip h={h} /></Sequence>
  <Sequence from={hookF(h)}><Ed s={s} v={v} spk="Goat" /></Sequence>
</AbsoluteFill>, s.tl.total + (h[2] - h[1])]);

// ==== v71 (user 2026-12-20): GoatW–Z — the hook now plays INSIDE the black-bar frame with the title caption on top (same
// RefTitle as the edit), the hook clip filling the video box from its top so its burned caption stays below the box.
const HookBar = ({h, v}: {h: HK; v: Var}) => {
  const f = useCurrentFrame(), k = Math.min(1, f / 4);
  return <Frame o={9999} top={v.title![0]} noIntro emoji={v.title![1]} bg="black" title={<RefTitle text={v.title![0]} emoji={v.title![1]} look={v.look} />}>
    <OffthreadVideo src={staticFile(`hooks/${h[0]}.mp4`)} trimBefore={Math.round((h[1] / 1000) * FPS)} volume={h[3] ?? 1}
      style={{position: 'absolute', left: 0, top: h[4] ?? -60, width: 1080, height: 1920, filter: v.grade, transform: `scale(${1 + 0.04 * (1 - k)})`, transformOrigin: '50% 30%'}} />
  </Frame>;
};
// where the hook goes (user: "the hook can't always start in the beginning"): W opens on it, X cuts to it right after the
// question, Y right after the name, Z closes on it. A white flash + shutter on each cut in and out.
const HookPos: Record<string, (s: Spec) => number> = {
  GoatW: () => 0,
  GoatX: (s) => (s.words.find((w) => /^player$/.test(w.text))?.at ?? 0) + 650,
  GoatY: (s) => (s.words.find((w) => /^man$/.test(w.text))?.at ?? 0) + 450,
  GoatZ: (s) => s.tl.total,
};
const Flash = ({n}: {n: number}) => { const f = useCurrentFrame(); const a = f < 4 ? 1 - f / 4 : f > n - 3 ? (f - (n - 3)) / 3 : 0;
  return a > 0 ? <AbsoluteFill style={{background: '#fff', opacity: a}} /> : null; };
export const V71_COMPS: [string, () => JSX.Element, number][] = V70.filter(([id]) => id !== 'V70GoatV').map(([id, s, v, h]) => {
  const key = id.replace('V70', ''), t = Math.round((HookPos[key](s) / 1000) * FPS), hf = hookF(h), mid = t > 0 && t < Math.round((s.tl.total / 1000) * FPS);
  return [id.replace('V70', 'V71'), () => <AbsoluteFill style={{background: '#000'}}>
    {t > 0 && <Sequence durationInFrames={t}><Ed s={s} v={v} spk="Goat" /></Sequence>}
    <Sequence from={t} durationInFrames={hf}><HookBar h={h} v={v} />{t > 0 && <><Flash n={hf} /><SfxTrack list={[sfx('camera-shutter', 0, 0.5), ...(mid ? [sfx('jorho-flash', ((hf - 3) / FPS) * 1000, 0.4)] : [])]} /></>}</Sequence>
    {(t === 0 || mid) && <Sequence from={t + hf}><Sequence from={-t}><Ed s={s} v={v} spk="Goat" /></Sequence></Sequence>}
  </AbsoluteFill>, s.tl.total + (h[2] - h[1])];
});

// ==== v72 (user 2026-12-21): one last Goat edit, GoatAA. Everything from before: 15 s, black bars + title, slide-up pyramid
// (new players), new song + memes, voices by phrase, no clip twice. The hook ("That's the GOAT! That's the greatest player of
// all time!") drops in the MIDDLE of his long stare, inside the black bars, then back to the stare and "gotta be…".
const QAA: Q60 = {seq: [[0, 3950], [7280, 16030]], title: ['He Took Forever To Pick The *Greatest* Of _All Time_', '1f62d'], song: 'close-eyes', drop: 20.1,
  players: ['jrue', 'sbarnes', 'mobley', 'jjj', 'jalenw', 'duren'], meme: 'batmanslap', memeOn: (at) => at(/^man$/) + 500,
  meme2: ['bikefall', (at) => at(/^[Gg]otta$/) + 250], rt: [HI(2150, 3650), LO8(5550, 7230, 0.7), LO8(13820, 15250, 0.7), HI(15250, 17900)]};
const HAA: HK = ['thats_the_goat', 0, 3100, 1.4];
const [AAid, AAs, AAv0] = mk60('GoatAA', QAA, 'V72'), AAv: Var = {...AAv0, pyrSlide: true, vfx: ['rgbPunch']};
export const V72_COMPS: [string, () => JSX.Element, number][] = [[AAid, () => {
  const t = Math.round((((AAs.words.find((w) => /^player$/.test(w.text))?.at ?? 0) + 900) / 1000) * FPS), hf = hookF(HAA);
  return <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={t}><Ed s={AAs} v={AAv} spk="Goat" /></Sequence>
    <Sequence from={t} durationInFrames={hf}><HookBar h={HAA} v={AAv} /><Flash n={hf} /><SfxTrack list={[sfx('camera-shutter', 0, 0.5), sfx('jorho-flash', ((hf - 3) / FPS) * 1000, 0.4)]} /></Sequence>
    <Sequence from={t + hf}><Sequence from={-t}><Ed s={AAs} v={AAv} spk="Goat" /></Sequence></Sequence>
  </AbsoluteFill>;
}, AAs.tl.total + (HAA[2] - HAA[1])]];

// v73 fix (user): back to the ORIGINAL style (Montserrat white title with green / red words, normal colours, no grade)
// ==== v73 (user 2026-12-22): three more, and each must NOT share a thumbnail with the others ("per batch … the same
// thumbnails"). So each gets its own first frame, its own colour grade over the whole video (hook included), its own title
// font + colours, its own hook at its own spot, new song, memes and players. Black bars, slide pyramid, SFX stay.
const P73 = {AB: 6170, AC: 7070, AD: 7330};
const mkHook = (id: string, q: Q60, h: HK, pos: (s: Spec) => number, extra: Partial<Var>, pre = 'V73'): [string, () => JSX.Element, number] => {
  const [i, s, v0] = mk60(id, q, pre), v: Var = {...v0, pyrSlide: true, vfx: ['rgbPunch'], ...extra};
  return [i, () => { const t = Math.round((pos(s) / 1000) * FPS), hf = hookF(h), end = Math.round((s.tl.total / 1000) * FPS), mid = t > 0 && t < end;
    return <AbsoluteFill style={{background: '#000'}}>
      {t > 0 && <Sequence durationInFrames={t}><Ed s={s} v={v} spk="Goat" /></Sequence>}
      <Sequence from={t} durationInFrames={hf}><HookBar h={h} v={v} />{t > 0 && <><Flash n={hf} /><SfxTrack list={[sfx('camera-shutter', 0, 0.5), ...(mid ? [sfx('jorho-flash', ((hf - 3) / FPS) * 1000, 0.4)] : [])]} /></>}</Sequence>
      {(t === 0 || mid) && <Sequence from={t + hf}><Sequence from={-t}><Ed s={s} v={v} spk="Goat" /></Sequence></Sequence>}
    </AbsoluteFill>; }, s.tl.total + (h[2] - h[1])];
};
const wAt = (s: Spec, re: RegExp) => s.words.find((w) => re.test(w.text))?.at ?? 0;
export const V73_COMPS: [string, () => JSX.Element, number][] = [
  // AB — warm gold, Permanent Marker title; opens on the hook "No way he did it!" (a screaming guy = its own thumbnail)
  mkHook('GoatAB', {seq: [[0, 3950], [P73.AB, 16030]], title: ['No Way He Picked *Him* As The _Greatest_', '1f62d'], song: 'murder-in-my-mind', drop: 16.8,
    players: ['ddaniels', 'tmurphy', 'hjones', 'bmiller', 'jaquez', 'kuminga'], meme: 'yoda', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['surprisedpikachu', (at) => at(/^man$/) + 500], rt: [HI(5550, 7230), LO8(13820, 15250, 0.7), HI(17900, 18810)]},
    ['no_way_he_did_it', 0, 2000, 1.3], () => 0, {}),
  // AC — cool teal, Unbounded caps; zoom cold open on the name, ends on "gotta be…" then "Boom! Boom! Boom!" and loops to the name
  mkHook('GoatAC', {seq: [[10540, 16030], [0, 3950], [P73.AC, 10540]], title: ['The *Greatest* Of All Time Is _This Guy_?', '1f480'], song: 'neon-blade', drop: 10.2,
    players: ['podz', 'moody', 'dort', 'cwallace', 'nreid', 'conley'], meme: 'monkeypuppet', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['rollsafe', (at) => at(/^[Gg]otta$/) + 200], rt: [LO8(13820, 15250, 0.7), HI(15250, 17900), HI(2150, 3650), LO8(5550, 7230, 0.7)]},
    ['costco_guys_boom', 0, 2900, 1.2], (s) => s.tl.total, {open: 'zoom'}),
  // AD — black & white, Archivo Black; opens on the table laughing, then the hook, then the question, stare, the name last
  mkHook('GoatAD', {seq: [[12000, 16030], [0, 3950], [P73.AD, 12000]], title: ['Everyone Laughed At His *Greatest* _Of All Time_', '1f923'], song: 'gigachad-theme', drop: 30.1,
    players: ['mcdaniels', 'divincenzo', 'gallen', 'pritchard', 'kessler', 'eason'], meme: 'rocklook', memeOn: (at) => at(/^player$/) + 1300,
    meme2: ['poohfancy', (at) => at(/^man$/) + 400], rt: [HI(15250, 17900), LO8(17900, 18810, 0.7), LO8(2150, 3650, 0.7), HI(13820, 15250)]},
    ['the_greatest_player', 0, 3300, 1.8], (s) => wAt(s, /^tension$/) + 900, {open: 'glitch'}),
];

// ==== v74 (user 2026-12-23): three more Goat edits, original style (white Montserrat title, green / red words, black bars,
// normal colours). Thumbnails differ by the first frame: AE opens on a new hook (scream in the green room), AF on his stare
// with a glitch, AG on the wide table ("tension") with the zoom-in. New hooks, songs, memes and players.
const plainGoat = (id: string, q: Q60, extra: Partial<Var>, pre: string): [string, () => JSX.Element, number] => {
  const [i, sp, v0] = mk60(id, q, pre), v: Var = {...v0, pyrSlide: true, vfx: ['rgbPunch'], ...extra};
  return [i, () => <Ed s={sp} v={v} spk="Goat" />, sp.tl.total];
};
const P74 = {AE: 4800, AF: 8450, AG: 4730};
export const V74_COMPS: [string, () => JSX.Element, number][] = [
  mkHook('GoatAE', {seq: [[0, 3950], [P74.AE, 16030]], title: ['He Really Said *This* For The Greatest _Of All Time_', '1f480'], song: 'sahara', drop: 35.5,
    players: ['jjohnson2', 'edey', 'amen', 'ausar', 'jabari', 'keyonte'], meme: 'harold', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['leocheers', (at) => at(/^man$/) + 500], rt: [HI(2150, 3650), LO8(13820, 15250, 0.7), HI(15250, 17900)]},
    ['banggg', 0, 1050, 1.3], () => 0, {}, 'V74'),
  plainGoat('GoatAF', {seq: [[P74.AF, 9450], [0, 3950], [4100, 7580], [9450, 16030]], title: ['Asked For The *Greatest* Ever And _Said This_', '1f62d'], song: 'why-not', drop: 5.1,
    players: ['sexton', 'monk', 'kpj', 'mathurin', 'nembhard', 'nesmith'], meme: 'pablo', memeOn: (at) => at(/^player$/) + 1500,
    meme2: ['hamster', (at) => at(/^[Gg]otta$/) + 200], rt: [LO8(5550, 7230, 0.7), HI(12730, 13820), LO8(13820, 15250, 0.7)]},
    {open: 'glitch'}, 'V74'),  // no hook (user: "make it smooth, don't insert the hook")
  mkHook('GoatAG', {seq: [[14600, 16030], [0, 3950], [P74.AG, 14600]], title: ['The *Greatest* Of All Time Answer Nobody _Expected_', '1f923'], song: 'scary-garry', drop: 6.4,
    players: ['toppin', 'djj', 'zubac', 'braun', 'pwatson', 'jovic'], meme: 'shockfahh', memeOn: (at) => at(/^player$/) + 1400,
    meme2: ['cryingcat', (at) => at(/^man$/) + 500], rt: [HI(17900, 18810), LO8(2150, 3650, 0.7), HI(13820, 15250), HI(15250, 17900)]},
    ['funny_scream', 1900, 3080, 1.2], (s) => s.tl.total, {open: 'zoom'}, 'V74'),
];
