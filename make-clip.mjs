#!/usr/bin/env node
/**
 * make-clip.mjs — turn the live demo into deck assets.
 *
 * Produces two things from the same source of truth (index.html):
 *   dist/stills/*.png   full-resolution frames, one per pipeline step
 *   dist/<scenario>.mp4 a silent 1920x1080 clip that autoplays on a slide
 *
 * No npm dependencies. It shells out to the Chrome you already have and to
 * ffmpeg. index.html is self-contained (fonts are data URIs), so it loads
 * over file:// and no server is needed.
 *
 *   node make-clip.mjs                 # S1, all 8 steps, 2.5s per step
 *   node make-clip.mjs --scenario S4   # the provenance scenario
 *   node make-clip.mjs --hold 2000     # faster
 *   node make-clip.mjs --light          # cream/navy instead of dark
 *   node make-clip.mjs --stills-only
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC  = join(HERE, 'index.html');
const DIST = join(HERE, 'dist');

/* ---------- args ---------- */
const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i === -1 ? fallback : (process.argv[i + 1] ?? true);
};
const flag = name => process.argv.includes('--' + name);

const SCENARIO   = String(arg('scenario', 'S1')).toUpperCase();
const HOLD_MS    = Number(arg('hold', 2500));
const LIGHT      = flag('light');   // dark is the demo's default
const STILLS_ONLY= flag('stills-only');
const WIDTH      = Number(arg('width', 1920));
const HEIGHT     = Math.round(WIDTH * 9 / 16);
const FPS        = 25;

const STEP_NAMES = ['query','retrieve','jurisdiction','temporal','provenance','validate','respond','baselines'];

/* ---------- locate Chrome ---------- */
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);

const CHROME = CHROME_CANDIDATES.find(p => existsSync(p));
if (!CHROME) {
  console.error('No Chrome or Edge found. Set CHROME_PATH to the executable and retry.');
  process.exit(1);
}

/* ---------- capture ---------- */
const stillsDir = join(DIST, 'stills');
rmSync(stillsDir, { recursive: true, force: true });
mkdirSync(stillsDir, { recursive: true });

const base = pathToFileURL(SRC).href;
const shots = [];

console.log(`Chrome  : ${CHROME}`);
console.log(`Source  : ${SRC}`);
console.log(`Capture : ${SCENARIO}, ${STEP_NAMES.length} steps at ${WIDTH}x${HEIGHT}\n`);

for (let step = 0; step < STEP_NAMES.length; step++) {
  const name = `${String(step + 1).padStart(2, '0')}-${SCENARIO.toLowerCase()}-${STEP_NAMES[step]}.png`;
  const out  = join(stillsDir, name);
  const url  = `${base}?s=${SCENARIO}&step=${step}${LIGHT ? '&dark=0' : ''}`;

  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${WIDTH},${HEIGHT}`,
    // step 2 animates the graph traversal; give it time to settle so the
    // still shows the finished retrieval rather than a half-drawn frame
    `--virtual-time-budget=${step === 1 ? 4000 : 2500}`,
    `--screenshot=${out}`,
    url,
  ], { stdio: 'ignore' });

  shots.push(out);
  console.log(`  ${name}`);
}

console.log(`\n${shots.length} stills → ${stillsDir}`);
if (STILLS_ONLY) process.exit(0);

/* ---------- assemble ---------- */
const holdSec = HOLD_MS / 1000;
const listPath = join(DIST, 'frames.txt');
// concat demuxer: every entry needs a duration, and the last file is repeated
// without one so ffmpeg does not drop it.
writeFileSync(listPath,
  shots.map(f => `file '${f.replace(/\\/g, '/')}'\nduration ${holdSec}`).join('\n') +
  `\nfile '${shots.at(-1).replace(/\\/g, '/')}'\n`);

const mp4 = join(DIST, `${SCENARIO.toLowerCase()}-pipeline${LIGHT ? '-light' : ''}.mp4`);

execFileSync('ffmpeg', [
  '-y', '-f', 'concat', '-safe', '0', '-i', listPath,
  '-vf', `fps=${FPS},format=yuv420p,scale=${WIDTH}:${HEIGHT}`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
  // yuv420p + faststart so PowerPoint and QuickTime both play it without fuss
  '-movflags', '+faststart',
  mp4,
], { stdio: ['ignore', 'ignore', 'inherit'] });

rmSync(listPath, { force: true });

// the repeated trailing entry holds the final frame for one extra beat
const total = (holdSec * (shots.length + 1)).toFixed(1);
console.log(`\nClip    → ${mp4}`);
console.log(`Runtime : ~${total}s (${shots.length} steps x ${holdSec}s, final frame held)`);
console.log(`\nDrop it on the slide, set it to play automatically, and let it run while you speak.`);
